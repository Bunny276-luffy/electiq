#!/usr/bin/env python3
"""Compact probe: clip sizes + portal URL/name duplicates. Prints summary only."""
from __future__ import annotations

import json
import re
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CLIPS = ROOT / "frontend" / "public" / "media" / "clips"
PORTALS = ROOT / "frontend" / "src" / "data" / "asiaCulturalPortals48.json"
EC = ROOT / "frontend" / "src" / "data" / "asia_electoral_commissions.json"
MAN = ROOT / "frontend" / "src" / "data" / "mediaClips48Manifest.json"

def base_name(title: str) -> str:
    t = (title or "").split(",")[0].strip().lower()
    t = re.sub(r"\b(the|of|and|&|walled city|reflection|view|aerial|sunrise|sunset)\b", " ", t)
    t = re.sub(r"[^a-z0-9 ]+", " ", t)
    t = re.sub(r"\s+", " ", t).strip()
    # collapse trailing generic words
    t = re.sub(r"\b(palace|temple|mosque|fort|dzong|bridge|square|stupa|monastery|citadel|tomb|garden|lake|valley|beach|bay|island)\b$", "", t).strip()
    return t

def pool_for(c: dict) -> dict[str, dict]:
    lm = c["images"]["landmark"]
    sp = c.get("specialty") or {}
    pool = {
        "LM": {"url": lm.get("url") or "", "title": lm.get("label") or ""},
        "SP": {"url": sp.get("photo_url") or lm.get("url") or "", "title": sp.get("title") or lm.get("label") or ""},
    }
    for i, v in enumerate(c.get("media_vault") or []):
        pool[f"V{i}"] = {"url": v.get("url") or "", "title": v.get("title") or ""}
    for i, e in enumerate(c.get("extra_gallery") or []):
        pool[f"E{i}"] = {"url": e.get("url") or "", "title": e.get("title") or ""}
    return pool

def main() -> None:
    clips = sorted(CLIPS.glob("*-living-horizon.webm"))
    sizes = []
    small = []
    for p in clips:
        sz = p.stat().st_size
        sizes.append(sz)
        if sz < 1_500_000 or sz > 14_000_000:
            small.append((p.name[:2], round(sz / 1e6, 2)))
    print(f"CLIPS {len(clips)} sizeMB min={min(sizes)/1e6:.2f} max={max(sizes)/1e6:.2f} outside_1.5_14={len(small)}")
    print("OUTSIDE", small)

    if MAN.exists():
        man = json.loads(MAN.read_text(encoding="utf-8"))
        print("MANIFEST", man.get("count"), "clips", len(man.get("clips") or []))
        widths = [(c["iso2"], c.get("width"), c.get("height"), c.get("durationSec"), round((c.get("sizeBytes") or 0)/1e6, 2)) for c in man.get("clips") or []]
        badw = [w for w in widths if (w[1] or 0) < 854]
        print("WIDTH<854", badw)
        print("SAMPLE", widths[:3], "...", widths[-2:])

    portals = json.loads(PORTALS.read_text(encoding="utf-8"))["countries"]
    countries = json.loads(EC.read_text(encoding="utf-8"))["countries"]
    by = {c["iso2"]: c for c in countries}

    dup_url_countries = []
    dup_name_countries = []
    hampi = []
    az_hits = []
    missing_cap = []
    for iso, p in sorted(portals.items()):
        pool = pool_for(by[iso])
        slots = []  # (slot, url, title)
        hk = (p.get("heroMedia") or {}).get("imageKey") or "SP"
        hero = pool.get(hk) or pool["SP"]
        slots.append(("hero", hero["url"], (p.get("heroMedia") or {}).get("imageTitle") or hero["title"]))
        cap = p.get("capitalPhoto") or {}
        if cap.get("url"):
            slots.append(("capital", cap["url"], cap.get("title") or ""))
        else:
            missing_cap.append(iso)
        for i, mv in enumerate(p.get("mostVisited5") or []):
            ph = pool.get(mv.get("photoKey") or "", pool["LM"])
            slots.append((f"dest{i}:{mv.get('photoKey')}", ph["url"], mv.get("placeName") or mv.get("photoTitle") or ph["title"]))
        for i, h in enumerate(p.get("heritageSites5") or []):
            ph = pool.get(h.get("photoKey") or "", pool["SP"])
            slots.append((f"her{i}:{h.get('photoKey')}", ph["url"], h.get("siteName") or h.get("photoTitle") or ph["title"]))
        for i, f in enumerate(p.get("festivals") or []):
            if f.get("photoUrl"):
                slots.append((f"fest{i}", f["photoUrl"], f.get("name") or ""))
        for i, cu in enumerate(p.get("cuisines") or []):
            if cu.get("photoUrl"):
                slots.append((f"cui{i}", cu["photoUrl"], cu.get("name") or ""))
        if p.get("destTajPhoto", {}).get("url"):
            slots.append(("destTaj", p["destTajPhoto"]["url"], p["destTajPhoto"].get("title") or ""))

        urls = [s[1] for s in slots if s[1]]
        if len(urls) != len(set(urls)):
            seen = defaultdict(list)
            for slot, url, title in slots:
                if url:
                    seen[url].append(f"{slot}|{title[:40]}")
            dups = {u[-40:]: v for u, v in seen.items() if len(v) > 1}
            dup_url_countries.append((iso, len(dups), dups))

        # landmark names only hero/capital/dest/her
        names = []
        for slot, url, title in slots:
            if slot.startswith(("hero", "capital", "dest", "her")):
                bn = base_name(title)
                if len(bn) >= 6:
                    names.append((bn, slot, title[:70]))
        seen_n = defaultdict(list)
        for bn, slot, title in names:
            seen_n[bn].append(f"{slot}:{title}")
        nd = {k: v for k, v in seen_n.items() if len(v) > 1}
        if nd:
            dup_name_countries.append((iso, nd))

        blob = json.dumps(p, ensure_ascii=False).lower()
        if iso == "IN" and ("hampi" in blob or "elephant" in blob):
            hampi.append("portal mentions hampi/elephant")
        if iso == "AZ" and "shirvanshah" in blob:
            # collect titles containing shirvan
            for slot, url, title in slots:
                if "shirvan" in title.lower():
                    az_hits.append(f"{slot}:{title[:80]}")

    print("MISSING_CAPITAL_PHOTO", missing_cap)
    print(f"DUP_URL_COUNTRIES {len(dup_url_countries)}")
    for iso, n, dups in dup_url_countries:
        print(" URL", iso, n)
        for k, v in list(dups.items())[:4]:
            print("   ", k, "=>", v)
    print(f"DUP_NAME_COUNTRIES {len(dup_name_countries)}")
    for iso, nd in dup_name_countries:
        print(" NAME", iso)
        for k, v in list(nd.items())[:6]:
            print("   ", k, "=>", v)
    print("AZ_SHIRVAN", az_hits)
    print("HAMPI", hampi)

    # IN gallery titles
    inn = by["IN"]
    print("IN_LM", inn["images"]["landmark"].get("label"))
    print("IN_SP", inn["specialty"].get("title"))
    for i, v in enumerate(inn.get("media_vault") or []):
        print(f"IN_V{i}", v.get("title"), (v.get("url") or "")[-60:])
    for i, e in enumerate(inn.get("extra_gallery") or []):
        print(f"IN_E{i}", e.get("title"), (e.get("url") or "")[-60:])
    pin = portals["IN"]
    print("IN_HERO_KEY", pin["heroMedia"].get("imageKey"), pin["heroMedia"].get("imageTitle", "")[:80])
    print("IN_CAP", (pin.get("capitalPhoto") or {}).get("title", "")[:80])
    for mv in pin.get("mostVisited5") or []:
        print("IN_MV", mv.get("photoKey"), mv.get("placeName"), "|", (mv.get("photoTitle") or "")[:70])
    for h in pin.get("heritageSites5") or []:
        print("IN_H", h.get("photoKey"), h.get("siteName"), "|", (h.get("photoTitle") or "")[:70])

    paz = portals["AZ"]
    print("--- AZ ---")
    print("AZ_HERO", paz["heroMedia"].get("imageKey"), paz["heroMedia"].get("imageTitle", "")[:90])
    print("AZ_CAP", (paz.get("capitalPhoto") or {}).get("title", "")[:90])
    for mv in paz.get("mostVisited5") or []:
        print("AZ_MV", mv.get("photoKey"), mv.get("placeName"), "|", (mv.get("photoTitle") or "")[:80])
    for h in paz.get("heritageSites5") or []:
        print("AZ_H", h.get("photoKey"), h.get("siteName"), "|", (h.get("photoTitle") or "")[:80])

if __name__ == "__main__":
    main()
