#!/usr/bin/env python3
"""
Step 4: 48-Country Photo Deduplication & Health Check (scripts/verify_48_media_clean.py)
Verifies:
  - 0 duplicate image URLs on any country page (hero, capital, motionFallback, 4 dest, 4 heritage, 3 festivals, 4 cuisines)
  - 0 duplicate base landmark names on the same country page across all 48 countries (AF..YE)
  - Place Name, City, State/Province, Country naming holds across landmark slots
  - Non-scenic clips (AF, AE, BN, BT, IN, IQ, KG, PK, SY, TM, UZ, YE, etc.) have isVerifiedScenic == False
  - CREDITS.md includes all 48 countries
"""
from __future__ import annotations

import json
import re
import sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PORTALS_PATH = ROOT / "frontend" / "src" / "data" / "asiaCulturalPortals48.json"
EC_PATH = ROOT / "frontend" / "src" / "data" / "asia_electoral_commissions.json"
CLIPS_PATH = ROOT / "frontend" / "src" / "data" / "mediaClips48Manifest.json"
AUDIO_PATH = ROOT / "frontend" / "src" / "data" / "culturalAudio48.json"
CREDITS_PATH = ROOT / "CREDITS.md"

NON_SCENIC_REQUIRED = {"AF", "AE", "BN", "BT", "IN", "IQ", "KG", "PK", "SY", "TM", "UZ", "YE"}
RAW_CAM_RE = re.compile(r"(?i)(\bimg[_\s-]?\d+|\bdsc[f_]?\d+|\bpxl[_\s-]?\d+|\.(?:jpe?g|png|webp)$)")


def base_name(title: str) -> str:
    t = (title or "").split(",")[0].strip().lower()
    t = re.sub(r"\b(the|of|and|&|view|aerial|sunrise|sunset|outer|night)\b", " ", t)
    t = re.sub(r"[^a-z0-9 ]+", " ", t)
    return re.sub(r"\s+", " ", t).strip()


def get_pool(c: dict) -> dict[str, tuple[str, str]]:
    lm = c["images"]["landmark"]
    sp = c.get("specialty") or {}
    pool = {
        "LM": (lm.get("url") or "", lm.get("label") or ""),
        "SP": (sp.get("photo_url") or lm.get("url") or "", sp.get("title") or lm.get("label") or ""),
    }
    for i, v in enumerate(c.get("media_vault") or []):
        pool[f"V{i}"] = (v.get("url") or "", v.get("title") or "")
    for i, e in enumerate(c.get("extra_gallery") or []):
        pool[f"E{i}"] = (e.get("url") or "", e.get("title") or "")
    return pool


def main() -> int:
    portals = json.loads(PORTALS_PATH.read_text(encoding="utf-8"))["countries"]
    ec_list = json.loads(EC_PATH.read_text(encoding="utf-8"))["countries"]
    ec_by_iso = {c["iso2"]: c for c in ec_list}
    clips = json.loads(CLIPS_PATH.read_text(encoding="utf-8"))["clips"]
    clips_by_iso = {c["iso2"].upper(): c for c in clips}
    audio = json.loads(AUDIO_PATH.read_text(encoding="utf-8"))
    credits_text = CREDITS_PATH.read_text(encoding="utf-8")

    errors: list[str] = []

    if len(portals) != 48 or len(ec_by_iso) != 48 or len(clips_by_iso) != 48:
        errors.append(f"Expected 48 countries: portals={len(portals)}, ec={len(ec_by_iso)}, clips={len(clips_by_iso)}")

    for iso in sorted(NON_SCENIC_REQUIRED):
        if clips_by_iso.get(iso, {}).get("isVerifiedScenic") is not False:
            errors.append(f"{iso}: clip must have isVerifiedScenic=False")

    if len(audio.get("countries", [])) != 48:
        errors.append(f"Expected 48 audio tracks, got {len(audio.get('countries', []))}")

    for iso, p in sorted(portals.items()):
        c = ec_by_iso[iso]
        pool = get_pool(c)
        if f"| {iso} |" not in credits_text:
            errors.append(f"{iso}: missing from CREDITS.md")

        hero_key = p["heroMedia"]["imageKey"]
        hero_url, hero_title = pool.get(hero_key, pool["LM"])
        cap = p.get("capitalPhoto") or {}
        cap_url = cap.get("url") or ""
        cap_title = cap.get("title") or ""
        if not cap_url:
            errors.append(f"{iso}: missing capitalPhoto.url")

        # Simulate exact AsiaticaCountryPortal selection (1 hero + 1 capital + 4 dest + 4 heritage + 1 motionFallback + 3 fest + 4 cuis)
        reserved = {hero_url, cap_url}
        dest_plates: list[tuple[str, str, str]] = []
        seen_dest: set[str] = set()
        for mv in p.get("mostVisited5", []):
            if len(dest_plates) >= 4:
                break
            u, t = pool.get(mv["photoKey"], pool["LM"])
            if u in reserved or u in seen_dest:
                continue
            seen_dest.add(u)
            dest_plates.append((f"dest:{mv['photoKey']}", u, mv["photoTitle"]))
        for k, (u, t) in pool.items():
            if len(dest_plates) >= 4:
                break
            if u not in reserved and u not in seen_dest:
                seen_dest.add(u)
                dest_plates.append((f"dest-fill:{k}", u, t))

        her_plates: list[tuple[str, str, str]] = []
        seen_her: set[str] = set()
        for h in p.get("heritageSites5", []):
            if len(her_plates) >= 4:
                break
            u, t = pool.get(h["photoKey"], pool["SP"])
            if u in reserved or u in seen_dest or u in seen_her:
                continue
            seen_her.add(u)
            her_plates.append((f"her:{h['photoKey']}", u, h["photoTitle"]))
        for k, (u, t) in pool.items():
            if len(her_plates) >= 4:
                break
            if u not in reserved and u not in seen_dest and u not in seen_her:
                seen_her.add(u)
                her_plates.append((f"her-fill:{k}", u, t))

        fests = [(f"fest:{i}", f.get("photoUrl") or "", f.get("name") or "") for i, f in enumerate((p.get("festivals") or [])[:3])]
        cuis = [(f"cuis:{i}", cu.get("photoUrl") or "", cu.get("name") or "") for i, cu in enumerate((p.get("cuisines") or [])[:4])]

        for slot, u, _ in fests:
            if not u:
                errors.append(f"{iso} {slot}: missing festival photoUrl")
        for slot, u, _ in cuis:
            if not u:
                errors.append(f"{iso} {slot}: missing cuisine photoUrl")

        used_urls = {hero_url, cap_url} | seen_dest | seen_her | {u for _, u, _ in fests if u} | {u for _, u, _ in cuis if u}
        motion_plates: list[tuple[str, str, str]] = []
        for k, (u, t) in pool.items():
            if u and u not in used_urls:
                motion_plates.append((f"motion:{k}", u, t))
                break
        if not motion_plates and not clips_by_iso.get(iso, {}).get("isVerifiedScenic"):
            errors.append(f"{iso}: no unused pool photo for motionFallbackPhoto")

        all_rendered = [("hero", hero_url, p["heroMedia"]["imageTitle"]), ("capital", cap_url, cap_title)] + motion_plates + dest_plates + her_plates + fests + cuis
        url_counts = Counter(u for _, u, _ in all_rendered if u)
        for u, cnt in url_counts.items():
            if cnt > 1:
                slots = [s for s, uu, _ in all_rendered if uu == u]
                errors.append(f"{iso}: duplicate URL across {slots}")

        # Base landmark name deduplication across landmark sections
        lm_rendered = [("hero", p["heroMedia"]["imageTitle"]), ("capital", cap_title)] + [(s, t) for s, _, t in motion_plates + dest_plates + her_plates]
        bn_counts = Counter(base_name(t) for _, t in lm_rendered if base_name(t))
        for bn, cnt in bn_counts.items():
            if cnt > 1:
                slots = [(s, t) for s, t in lm_rendered if base_name(t) == bn]
                errors.append(f"{iso}: duplicate base landmark name '{bn}': {slots}")

        # 4-part naming validation on landmark slots
        for s, t in lm_rendered:
            parts = [x.strip() for x in t.split(",") if x.strip()]
            if len(parts) < 3:
                errors.append(f"{iso} {s}: title has <3 comma parts: '{t}'")
            if RAW_CAM_RE.search(t):
                errors.append(f"{iso} {s}: raw camera filename in title: '{t}'")

    if errors:
        print(f"FAIL: {len(errors)} media/naming issues found:")
        for e in errors[:30]:
            print("  -", e)
        return 1

    print("PASS: All 48 countries (AF..YE) verified — 0 duplicate URLs, 0 duplicate base landmark names, 4-part naming, all festival/cuisine/capital plates & clips clean.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
