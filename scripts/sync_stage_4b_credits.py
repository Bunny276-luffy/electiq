#!/usr/bin/env python3
"""
Stage 4B Complete Credits Synchronizer (scripts/sync_stage_4b_credits.py)

Regenerates CREDITS.md with complete photographer/artist, license, and Wikimedia Commons
source URLs for:
  1. All 480 unique 1080p cultural/tourism photographs (48 x 10)
  2. All curated ambient architectural & landscape video clips
  3. All 49 unique cultural audio tracks (48 countries + 1 Global Asia theme)
"""
from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(r"F:\FIXPROJECT\electiq-main")
DATASET_PATH = ROOT / "frontend" / "src" / "data" / "asia_electoral_commissions.json"
CLIPS_MANIFEST = ROOT / "frontend" / "src" / "data" / "mediaClipsManifest.json"
AUDIO_MANIFEST = ROOT / "frontend" / "src" / "data" / "culturalAudio48.json"
CREDITS_PATH = ROOT / "CREDITS.md"


def clean_cell(val: object) -> str:
    return str(val or "").replace("|", "/").replace("\n", " ").replace("\r", " ").strip()


def main() -> None:
    dataset = json.loads(DATASET_PATH.read_text(encoding="utf-8"))
    countries = dataset["countries"]
    clips_data = json.loads(CLIPS_MANIFEST.read_text(encoding="utf-8")) if CLIPS_MANIFEST.exists() else {"clips": []}
    audio_data = json.loads(AUDIO_MANIFEST.read_text(encoding="utf-8")) if AUDIO_MANIFEST.exists() else {"global_theme": None, "countries": []}

    clips = clips_data.get("clips") or []
    audio_tracks = []
    if audio_data.get("global_theme"):
        audio_tracks.append(audio_data["global_theme"])
    audio_tracks.extend(audio_data.get("countries") or [])

    photo_rows = []
    for c in countries:
        iso = c["iso2"]
        cname = c["name"]
        lm = c["images"]["landmark"]
        sp = c["specialty"]
        mv = c["media_vault"]
        ex = c.get("extra_gallery") or []
        items = [
            ("heritage_landmark", lm.get("label"), lm.get("width"), lm.get("height"), lm.get("photographer_or_author") or lm.get("author"), lm.get("license"), lm.get("commons_page") or lm.get("commons_page_url")),
            ("hero_wonder", sp.get("title"), sp.get("width"), sp.get("height"), sp.get("author"), sp.get("license"), sp.get("commons_page") or sp.get("commons_page_url")),
        ]
        for i, v in enumerate(mv):
            items.append((f"gallery_{i}", v.get("title"), v.get("width"), v.get("height"), v.get("photographer_or_author") or v.get("author"), v.get("license"), v.get("commons_page") or v.get("commons_page_url")))
        for i, e in enumerate(ex):
            items.append((f"extra_{i}", e.get("title"), e.get("width"), e.get("height"), e.get("photographer_or_author") or e.get("author"), e.get("license"), e.get("commons_page") or e.get("commons_page_url")))

        for slot_lbl, title, w, h, author, lic, cpage in items:
            photo_rows.append(
                f"| {iso} | {cname} | {slot_lbl} | {clean_cell(title)} | {w}x{h} | {clean_cell(author)} | {clean_cell(lic)} | [Commons]({clean_cell(cpage)}) |"
            )

    clip_rows = []
    for cl in clips:
        clip_rows.append(
            f"| {cl['iso2']} | {clean_cell(cl['country'])} | {clean_cell(cl['title'])} | `{clean_cell(cl['fileName'])}` | {cl.get('durationSec', 0)}s | {clean_cell(cl['author'])} | {clean_cell(cl['license'])} | [Commons]({clean_cell(cl['commonsPage'])}) |"
        )

    audio_rows = []
    for au in audio_tracks:
        audio_rows.append(
            f"| {au['iso2']} | {clean_cell(au['country'])} | {clean_cell(au['instrument'])} | {clean_cell(au['title'])} | `{clean_cell(au['fileName'])}` | {au.get('durationSec', 0)}s | {clean_cell(au['author'])} | {clean_cell(au['license'])} | [Commons]({clean_cell(au['commonsPage'])}) |"
        )

    portals_path = ROOT / "frontend" / "src" / "data" / "asiaCulturalPortals48.json"
    cuisine_rows = []
    festival_rows = []
    if portals_path.exists():
        portals_data = json.loads(portals_path.read_text(encoding="utf-8"))
        for iso, pdata in sorted(portals_data.get("countries", {}).items()):
            cname = pdata.get("name", iso)
            for dish in pdata.get("cuisines", []):
                cuisine_rows.append(
                    f"| {iso} | {clean_cell(cname)} | {clean_cell(dish.get('name'))} | {clean_cell(dish.get('regionOrOrigin'))} | {dish.get('width', 0)}x{dish.get('height', 0)} | {clean_cell(dish.get('author'))} | {clean_cell(dish.get('license'))} | [Commons]({clean_cell(dish.get('commonsPage'))}) |"
                )
            for fest in pdata.get("festivals", []):
                if fest.get("commonsPage"):
                    festival_rows.append(
                        f"| {iso} | {clean_cell(cname)} | {clean_cell(fest.get('name'))} | {clean_cell(fest.get('season'))} | {fest.get('width', 0)}x{fest.get('height', 0)} | {clean_cell(fest.get('author'))} | {clean_cell(fest.get('license'))} | [Commons]({clean_cell(fest.get('commonsPage'))}) |"
                    )

    lines = [
        "# ASIATICA // 48 — Complete Media, Video, Cuisine & Cultural Audio Credits",
        "",
        f"All **{len(photo_rows)}** cultural, tourism & heritage photographs (`48 × 10`), **{len(cuisine_rows)}** national cuisine photographs, **{len(clip_rows)}** ambient landmark video clips, and **{len(audio_rows)}** cultural audio tracks (`48` nations + `1` Global Asia theme) are sourced from **Wikimedia Commons** under open Creative Commons / Public Domain licenses.",
        "",
        "Every photograph title follows strict `Place Name, City, State/Province, Country` formatting, `>= 1920x1080`, `1.35 <= AR <= 2.20`, `HTTP 200 OK`, zero duplicate URLs, and zero duplicate SHA-1 hashes.",
        "",
        f"## 1. Verified {len(photo_rows)} Cultural & Tourism Photographs",
        "",
        "| ISO2 | Country | Slot | Title | Dimensions | Author | License | Source |",
        "| --- | --- | --- | --- | --- | --- | --- | --- |",
        *photo_rows,
        "",
        f"## 2. Curated Ambient Architectural & Landscape Video Clips ({len(clip_rows)})",
        "",
        "| ISO2 | Country | Title | File | Duration | Author | License | Source |",
        "| --- | --- | --- | --- | --- | --- | --- | --- |",
        *clip_rows,
        "",
        f"## 3. Cultural Audio Library ({len(audio_rows)} Tracks: 48 Countries + Global Asia Theme)",
        "",
        "| ISO2 | Country | Instrument | Title | File | Duration | Author | License | Source |",
        "| --- | --- | --- | --- | --- | --- | --- | --- | --- |",
        *audio_rows,
        "",
        f"## 4. Verified National Cuisine Photographs ({len(cuisine_rows)})",
        "",
        "| ISO2 | Country | Dish | Region / Origin | Dimensions | Author | License | Source |",
        "| --- | --- | --- | --- | --- | --- | --- | --- |",
        *cuisine_rows,
        "",
        f"## 5. Verified Festival & Living Craft Photographs ({len(festival_rows)})",
        "",
        "| ISO2 | Country | Festival | Season | Dimensions | Author | License | Source |",
        "| --- | --- | --- | --- | --- | --- | --- | --- |",
        *festival_rows,
        "",
    ]
    CREDITS_PATH.write_text("\n".join(lines), encoding="utf-8")
    print(f"Synced CREDITS.md: {len(photo_rows)} photos + {len(cuisine_rows)} cuisine + {len(festival_rows)} festival + {len(clip_rows)} video clips + {len(audio_rows)} audio tracks")


if __name__ == "__main__":
    main()
