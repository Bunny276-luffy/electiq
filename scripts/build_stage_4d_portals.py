#!/usr/bin/env python3
"""
Stage 4D Deterministic Compiler:
Builds `frontend/src/data/asiaCulturalPortals48.json` combining:
  - Official-portal-grounded 5-section editorial prose for ALL 48 sovereign Asian nations (AF -> YE)
  - 1-to-1 binding of each country's 10 verified Stage 4B 1080p photos (`LM`, `SP`, `V0..V2`, `E0..E4`)
    to HERO-IMAGE-01, VISITED-01..05, and HERITAGE-01..05 (0 duplicates within any section!)
  - Exact Stage 4B clip labels from `mediaClipsManifest.json` (`HERO-VIDEO-01`)
  - Exact `culturalAudio48.json` track titles in `Instrument — Tradition, Country` format (`AUDIO-01` & `GLOBAL-AUDIO-00`)
  - Zero `wikipedia.org`, `wikimedia.org`, or `wikidata.org` URLs or text references!
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))

from stage_4d_data.central_asia import CENTRAL_ASIA
from stage_4d_data.east_asia import EAST_ASIA
from stage_4d_data.south_asia import SOUTH_ASIA
from stage_4d_data.southeast_asia import SOUTHEAST_ASIA
from stage_4d_data.west_asia_a import WEST_ASIA_A
from stage_4d_data.west_asia_b import WEST_ASIA_B

DATASET_PATH = ROOT / "frontend" / "src" / "data" / "asia_electoral_commissions.json"
CLIPS_PATH = ROOT / "frontend" / "src" / "data" / "mediaClipsManifest.json"
AUDIO_PATH = ROOT / "frontend" / "src" / "data" / "culturalAudio48.json"
OUT_PATH = ROOT / "frontend" / "src" / "data" / "asiaCulturalPortals48.json"

ALL_KEYS = {"LM", "SP", "V0", "V1", "V2", "E0", "E1", "E2", "E3", "E4"}
ROMANS = ["I", "II", "III", "IV", "V"]
FORBIDDEN_SRC_RE = re.compile(r"(wikipedia\.org|wikimedia\.org|wikidata\.org)", re.I)


def build_photo_pool(c: dict) -> dict[str, dict]:
    pool: dict[str, dict] = {
        "LM": {"title": c["images"]["landmark"]["label"].strip(), "url": c["images"]["landmark"]["url"]},
        "SP": {"title": c["specialty"]["title"].strip(), "url": c["specialty"]["photo_url"]},
    }
    for i, m in enumerate(c.get("media_vault") or []):
        pool[f"V{i}"] = {"title": m["title"].strip(), "url": m["url"]}
    for i, e in enumerate(c.get("extra_gallery") or []):
        pool[f"E{i}"] = {"title": e["title"].strip(), "url": e["url"]}
    assert set(pool.keys()) == ALL_KEYS, f"{c['iso2']}: expected 10 photo keys, got {sorted(pool.keys())}"
    return pool


def format_audio_label(instrument: str, title: str, country_name: str) -> str:
    """Format strictly as `Instrument — Tradition, Country`."""
    inst = instrument.strip()
    ttl = title.strip()
    # If title already starts with "<Instrument> ", strip redundant prefix for crispness
    if ttl.lower().startswith(inst.lower() + " "):
        tradition = ttl[len(inst):].strip()
    else:
        tradition = ttl
    # Avoid duplicating ", Country" if tradition already ends with "of <Country>"
    suffix = f"of {country_name}"
    if tradition.lower().endswith(suffix.lower()):
        tradition = tradition[: -len(suffix)].strip()
    if not tradition:
        tradition = "Tradition"
    return f"{inst} — {tradition}, {country_name}"


def main() -> int:
    merged: dict[str, dict] = {}
    for group in (SOUTH_ASIA, EAST_ASIA, SOUTHEAST_ASIA, CENTRAL_ASIA, WEST_ASIA_A, WEST_ASIA_B):
        overlap = set(merged) & set(group)
        assert not overlap, f"Duplicate ISO2 across region dicts: {overlap}"
        merged.update(group)

    ds = json.loads(DATASET_PATH.read_text(encoding="utf-8"))
    ds_by_iso = {c["iso2"].upper(): c for c in ds["countries"]}
    assert set(merged.keys()) == set(ds_by_iso.keys()), (
        f"ISO mismatch: missing={set(ds_by_iso)-set(merged)} extra={set(merged)-set(ds_by_iso)}"
    )

    clips_data = json.loads(CLIPS_PATH.read_text(encoding="utf-8"))
    clip_by_iso: dict[str, dict] = {}
    for cl in clips_data["clips"]:
        clip_by_iso[cl["iso2"].upper()] = cl

    audio_data = json.loads(AUDIO_PATH.read_text(encoding="utf-8"))
    gt = audio_data["global_theme"]
    global_audio_label = f"{gt['instrument'].strip()} — {gt['title'].strip()}, Asia"
    audio_by_iso = {a["iso2"].upper(): a for a in audio_data["countries"]}

    portals: dict[str, dict] = {}
    for iso in sorted(merged.keys()):
        raw = merged[iso]
        c = ds_by_iso[iso]
        pool = build_photo_pool(c)

        v_keys = raw["visitedOrder"]
        h_keys = raw["heritageOrder"]
        assert len(v_keys) == 5 and len(h_keys) == 5, f"{iso}: need 5 visited + 5 heritage"
        assert set(v_keys) | set(h_keys) == ALL_KEYS, f"{iso}: visited+heritage must cover all 10 unique photos"
        assert not (set(v_keys) & set(h_keys)), f"{iso}: visited & heritage overlap!"
        assert raw["heroKey"] in ALL_KEYS, f"{iso}: invalid heroKey {raw['heroKey']}"

        # Official sources purity check
        sources = raw["officialSources"]
        assert len(sources) >= 2, f"{iso}: fewer than 2 officialSources"
        for s in sources:
            assert s["url"].startswith("https://"), f"{iso}: non-HTTPS official source {s['url']}"
            assert not FORBIDDEN_SRC_RE.search(s["url"]), f"{iso}: FORBIDDEN source URL {s['url']}"

        # Audio binding
        aud = audio_by_iso[iso]
        audio_label = format_audio_label(aud["instrument"], aud["title"], c["name"])

        # Video binding (exact Stage 4B clip title if country has one of the 16 local clips)
        clip = clip_by_iso.get(iso)
        if clip:
            video_label = clip["title"].strip()
            video_meta = f"Stage 4B clip · {clip.get('subregion', c['subregion'])} · Loop plate"
            has_local_clip = True
            clip_file = clip["fileName"]
        else:
            video_label = raw["videoLabel"].strip()
            video_meta = f"Regional ambient scenic plate · {c['subregion']} · {raw['bestSeason']}"
            has_local_clip = False
            clip_file = None

        # Validate hero photo 4-part format
        hero_title = pool[raw["heroKey"]]["title"]
        assert len([p.strip() for p in hero_title.split(",") if p.strip()]) == 4, f"{iso}: hero not 4-part: {hero_title}"

        most_visited = []
        seen_v_titles = set()
        for i, k in enumerate(v_keys):
            p_title = pool[k]["title"]
            assert len([p.strip() for p in p_title.split(",") if p.strip()]) == 4, f"{iso}: visited not 4-part: {p_title}"
            assert p_title.lower() not in seen_v_titles, f"{iso}: duplicate visited title {p_title}"
            seen_v_titles.add(p_title.lower())
            note = raw["visitedNotes"][i]
            most_visited.append({
                "rank": f"#0{i + 1}",
                "slotId": f"{iso}-VISITED-0{i + 1}",
                "photoKey": k,
                "photoTitle": p_title,
                "placeName": p_title.split(",")[0].strip(),
                "regionBadge": note["regionBadge"],
                "bestSeason": note["season"],
                "insight": note["insight"],
            })

        heritage_sites = []
        seen_h_titles = set()
        for i, k in enumerate(h_keys):
            p_title = pool[k]["title"]
            assert len([p.strip() for p in p_title.split(",") if p.strip()]) == 4, f"{iso}: heritage not 4-part: {p_title}"
            assert p_title.lower() not in seen_h_titles, f"{iso}: duplicate heritage title {p_title}"
            seen_h_titles.add(p_title.lower())
            note = raw["heritageNotes"][i]
            # Strictly enforce isUnesco=False when country has 0 UNESCO sites
            is_unesco = bool(note["isUnesco"]) and raw["unescoCount"] > 0
            heritage_sites.append({
                "roman": ROMANS[i],
                "index": f"0{i + 1}",
                "slotId": f"{iso}-HERITAGE-0{i + 1}",
                "photoKey": k,
                "photoTitle": p_title,
                "siteName": p_title.split(",")[0].strip(),
                "era": note["era"],
                "significance": note["significance"],
                "isUnesco": is_unesco,
            })

        # Ensure zero wikipedia/wikimedia/wikidata inside prose
        blob = json.dumps(raw, ensure_ascii=False)
        assert not FORBIDDEN_SRC_RE.search(blob), f"{iso}: FORBIDDEN wiki term inside prose!"

        portals[iso] = {
            "iso2": iso,
            "name": c["name"],
            "nativeName": c["native_name"],
            "capital": c["capital"],
            "subregion": c["subregion"],
            "languagesLabel": raw["languagesLabel"],
            "scripts": raw["scripts"],
            "bestSeason": raw["bestSeason"],
            "unescoCount": raw["unescoCount"],
            "officialSources": sources,
            "tagline": raw["tagline"],
            "overview": raw["overview"],
            "capitalStory": raw["capitalStory"],
            "rootCultures": raw["rootCultures"],
            "livingCrafts": raw["livingCrafts"],
            "literaryVoice": raw["literaryVoice"],
            "festivals": raw["festivals"],
            "mostVisited5": most_visited,
            "heritageSites5": heritage_sites,
            "conclusion": raw["conclusion"],
            "heroMedia": {
                "imageSlotId": f"{iso}-HERO-IMAGE-01",
                "imageKey": raw["heroKey"],
                "imageTitle": hero_title,
                "videoSlotId": f"{iso}-HERO-VIDEO-01",
                "videoTitle": video_label,
                "videoMeta": video_meta,
                "hasLocalClip": has_local_clip,
                "clipFileName": clip_file,
                "audioSlotId": f"{iso}-AUDIO-01",
                "audioTitle": audio_label,
                "audioInstrument": aud["instrument"],
                "audioDurationSec": round(aud["durationSec"]),
            },
        }

    out = {
        "schemaVersion": "4D.1",
        "generatedAt": "2026-12-31T13:00:00Z",
        "sourcePolicy": "Official National Tourism Boards, Ministries of Culture/Information, Government Portals & UNESCO WHC only (zero Wikipedia/Wikimedia/Wikidata for text).",
        "totalCountries": 48,
        "totalSlots": 1 + 48 * 13,
        "globalAudio": {
            "slotId": "GLOBAL-AUDIO-00",
            "title": global_audio_label,
            "instrument": gt["instrument"],
            "durationSec": round(gt["durationSec"]),
        },
        "countries": portals,
    }

    OUT_PATH.write_text(json.dumps(out, ensure_ascii=False, indent=2), encoding="utf-8")
    size_kb = OUT_PATH.stat().st_size / 1024
    print(f"OK: Wrote {OUT_PATH.relative_to(ROOT)} ({size_kb:.1f} KB, 48 countries, {out['totalSlots']} slots)")
    print(f"Global audio: {global_audio_label}")
    print(f"Local .webm clip matches: {sum(1 for v in portals.values() if v['heroMedia']['hasLocalClip'])}/16")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
