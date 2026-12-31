#!/usr/bin/env python3
"""
Stage 4B Curated Ambient Architectural & Landscape Video Clips
(scripts/curate_stage_4b_video_clips.py)

Downloads 12-16 lightweight, web-ready open-licensed video clips (.webm / .mp4, <= 12 MB each)
from Wikimedia Commons covering all 5 UN Asian sub-regions (South, East, Southeast, Central, West).

Outputs (strictly inside F:\\FIXPROJECT\\electiq-main):
  - frontend/public/media/clips/[ISO2]-[Place-Name]-[City]-[State]-[Country].webm (or .mp4)
  - frontend/src/data/mediaClipsManifest.json
"""
from __future__ import annotations

import json
import re
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path
from typing import Any

ROOT = Path(r"F:\FIXPROJECT\electiq-main")
CLIPS_DIR = ROOT / "frontend" / "public" / "media" / "clips"
MANIFEST_OUT = ROOT / "frontend" / "src" / "data" / "mediaClipsManifest.json"
UA = "ElectIQ-Atlas/4.0 (https://github.com/Bunny276-luffy/electiq; cultural-education)"
MAX_BYTES = 12 * 1024 * 1024
MIN_BYTES = 60 * 1024

ALLOWED_LIC_RE = re.compile(r"(?i)(cc0|public domain|pd-|cc[- ]by(?!.*nc)(?!.*nd))")
BAD_VIDEO_RE = re.compile(r"(?i)(interview|speech|press|news|president|minister|rally|protest|war|attack|bomb|explosion|traffic|crash|animation|cartoon|logo|intro|tutorial|lecture|webinar|wiki|conference|unboxing|song|karaoke|concert|dance)")

# 16 diverse landmark/landscape ambient clip targets across all 5 sub-regions (3-4 per sub-region)
CLIP_TARGETS: list[dict[str, str]] = [
    # South Asia
    {"iso2": "IN", "country": "India", "subregion": "South Asia", "place": "Taj Mahal", "city": "Agra", "state": "Uttar Pradesh", "query": "Taj Mahal sunrise timelapse OR view"},
    {"iso2": "NP", "country": "Nepal", "subregion": "South Asia", "place": "Himalaya Mountains", "city": "Pokhara", "state": "Gandaki Province", "query": "Nepal Himalaya mountain aerial OR landscape"},
    {"iso2": "LK", "country": "Sri Lanka", "subregion": "South Asia", "place": "Sigiriya Landscape", "city": "Dambulla", "state": "Central Province", "query": "Sri Lanka temple OR landscape aerial"},
    {"iso2": "PK", "country": "Pakistan", "subregion": "South Asia", "place": "Hunza Valley", "city": "Karimabad", "state": "Gilgit-Baltistan", "query": "Hunza OR Karakoram Pakistan mountain"},
    # East Asia
    {"iso2": "JP", "country": "Japan", "subregion": "East Asia", "place": "Mount Fuji", "city": "Fujinomiya", "state": "Shizuoka Prefecture", "query": "Mount Fuji timelapse OR clouds"},
    {"iso2": "CN", "country": "China", "subregion": "East Asia", "place": "Great Wall", "city": "Huairou", "state": "Beijing Municipality", "query": "Great Wall China aerial OR view"},
    {"iso2": "KR", "country": "South Korea", "subregion": "East Asia", "place": "Gyeongbokgung Palace", "city": "Seoul", "state": "Seoul Metropolitan", "query": "Seoul palace OR Jeju Korea landscape"},
    {"iso2": "MN", "country": "Mongolia", "subregion": "East Asia", "place": "Mongolian Steppe", "city": "Kharkhorin", "state": "Ovorkhangai Province", "query": "Mongolia steppe OR desert landscape"},
    # Southeast Asia
    {"iso2": "ID", "country": "Indonesia", "subregion": "Southeast Asia", "place": "Borobudur Temple", "city": "Magelang", "state": "Central Java", "query": "Borobudur sunrise OR Bali temple"},
    {"iso2": "VN", "country": "Vietnam", "subregion": "Southeast Asia", "place": "Ha Long Bay", "city": "Ha Long", "state": "Quang Ninh Province", "query": "Ha Long Bay Vietnam boat OR aerial"},
    {"iso2": "TH", "country": "Thailand", "subregion": "Southeast Asia", "place": "Ayutthaya Ruins", "city": "Ayutthaya", "state": "Phra Nakhon Si Ayutthaya", "query": "Thailand temple OR Phang Nga Bay"},
    {"iso2": "KH", "country": "Cambodia", "subregion": "Southeast Asia", "place": "Angkor Wat", "city": "Siem Reap", "state": "Siem Reap Province", "query": "Angkor Wat Cambodia sunrise OR temple"},
    # Central Asia
    {"iso2": "KZ", "country": "Kazakhstan", "subregion": "Central Asia", "place": "Charyn Canyon", "city": "Sharyn", "state": "Almaty Region", "query": "Kazakhstan mountain OR canyon OR Almaty"},
    {"iso2": "UZ", "country": "Uzbekistan", "subregion": "Central Asia", "place": "Registan Square", "city": "Samarkand", "state": "Samarkand Region", "query": "Samarkand OR Bukhara Uzbekistan architecture"},
    {"iso2": "KG", "country": "Kyrgyzstan", "subregion": "Central Asia", "place": "Tian Shan Mountains", "city": "Karakol", "state": "Issyk-Kul Region", "query": "Kyrgyzstan Issyk-Kul OR mountain landscape"},
    # West Asia
    {"iso2": "JO", "country": "Jordan", "subregion": "West Asia", "place": "Wadi Rum Desert", "city": "Aqaba", "state": "Aqaba Governorate", "query": "Wadi Rum OR Petra Jordan"},
    {"iso2": "TR", "country": "Turkey", "subregion": "West Asia", "place": "Cappadocia Valleys", "city": "Goreme", "state": "Nevsehir Province", "query": "Cappadocia balloon OR landscape Turkey"},
    {"iso2": "AE", "country": "United Arab Emirates", "subregion": "West Asia", "place": "Dubai Skyline", "city": "Dubai", "state": "Dubai Emirate", "query": "Dubai skyline timelapse OR Abu Dhabi mosque"},
    {"iso2": "AM", "country": "Armenia", "subregion": "West Asia", "place": "Mount Ararat", "city": "Yerevan", "state": "Ararat Province", "query": "Armenia monastery OR Ararat landscape"},
    {"iso2": "GE", "country": "Georgia", "subregion": "West Asia", "place": "Caucasus Mountains", "city": "Stepantsminda", "state": "Mtskheta-Mtianeti", "query": "Georgia Caucasus Kazbegi OR Tbilisi"},
    {"iso2": "IR", "country": "Iran", "subregion": "South Asia", "place": "Isfahan Heritage", "city": "Isfahan", "state": "Isfahan Province", "query": "Iran Isfahan OR Persepolis OR Yazd"},
    {"iso2": "AZ", "country": "Azerbaijan", "subregion": "West Asia", "place": "Baku Skyline", "city": "Baku", "state": "Baku City", "query": "Baku Azerbaijan"},
    {"iso2": "MY", "country": "Malaysia", "subregion": "Southeast Asia", "place": "Kuala Lumpur Skyline", "city": "Kuala Lumpur", "state": "Federal Territory", "query": "Kuala Lumpur Malaysia OR Petronas"},
    {"iso2": "SG", "country": "Singapore", "subregion": "Southeast Asia", "place": "Marina Bay", "city": "Singapore", "state": "Central Region", "query": "Singapore Marina Bay OR Gardens by the Bay"},
    {"iso2": "PH", "country": "Philippines", "subregion": "Southeast Asia", "place": "Mayon Landscape", "city": "Legazpi", "state": "Albay", "query": "Philippines volcano OR island OR Manila"},
    {"iso2": "IL", "country": "Israel", "subregion": "West Asia", "place": "Dead Sea Coast", "city": "Ein Bokek", "state": "Southern District", "query": "Jerusalem OR Dead Sea OR Galilee"},
    {"iso2": "QA", "country": "Qatar", "subregion": "West Asia", "place": "Doha Waterfront", "city": "Doha", "state": "Doha Municipality", "query": "Doha Qatar"},
    {"iso2": "OM", "country": "Oman", "subregion": "West Asia", "place": "Muscat Coast", "city": "Muscat", "state": "Muscat Governorate", "query": "Oman Muscat OR desert"},
    {"iso2": "TJ", "country": "Tajikistan", "subregion": "Central Asia", "place": "Pamir Mountains", "city": "Khorog", "state": "Gorno-Badakhshan", "query": "Tajikistan Pamir OR Dushanbe"},
    {"iso2": "TM", "country": "Turkmenistan", "subregion": "Central Asia", "place": "Darvaza Crater", "city": "Derweze", "state": "Ahal Region", "query": "Turkmenistan Darvaza OR Ashgabat"},
    {"iso2": "SA", "country": "Saudi Arabia", "subregion": "West Asia", "place": "AlUla Desert", "city": "AlUla", "state": "Medina Province", "query": "Saudi Arabia desert OR Jeddah OR Riyadh"},
    {"iso2": "LB", "country": "Lebanon", "subregion": "West Asia", "place": "Beirut Coast", "city": "Beirut", "state": "Beirut Governorate", "query": "Lebanon Beirut OR Baalbek"},
]


def slugify(s: str) -> str:
    s = re.sub(r"[^A-Za-z0-9]+", "-", s.strip())
    return s.strip("-")


def strip_html(s: str) -> str:
    return re.sub(r"<[^>]+>", "", s or "").replace("\n", " ").strip()


def api_get(params: dict[str, str]) -> dict[str, Any]:
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode({**params, "format": "json"})
    for attempt in range(4):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=25) as r:
                return json.loads(r.read().decode("utf-8"))
        except urllib.error.HTTPError as e:
            if e.code in (429, 502, 503, 504):
                time.sleep(2.5 * (attempt + 1))
                continue
            return {}
        except Exception:
            time.sleep(1.5 * (attempt + 1))
    return {}


def get_best_download_url(info: dict[str, Any]) -> tuple[str, str, int, int, int] | None:
    """Return (download_url, ext, size_bytes, width, height) preferring <= 12 MB derivatives."""
    orig_url = info.get("url") or ""
    orig_size = int(info.get("size") or 0)
    orig_w = int(info.get("width") or 0)
    orig_h = int(info.get("height") or 0)
    mime = (info.get("mime") or "").lower()
    ext = ".mp4" if "mp4" in mime or orig_url.lower().endswith(".mp4") else ".webm"

    if orig_url and MIN_BYTES <= orig_size <= MAX_BYTES and ext in (".webm", ".mp4"):
        return (orig_url, ext, orig_size, orig_w, orig_h)

    # Check Wikimedia transcoded derivatives (480p / 360p / 720p webm)
    dervs = info.get("derivatives") or []
    best = None
    for d in dervs:
        src = d.get("src") or ""
        t = (d.get("type") or "").lower()
        dw = int(d.get("width") or 0)
        dh = int(d.get("height") or 0)
        if not src or ("webm" not in t and "mp4" not in t):
            continue
        if dw < 320:
            continue
        # Prefer 720p/480p vp9/vp8/mp4, fallback to 360p
        score = (1 if "vp9" in t or "av1" in t or "mp4" in t else 0, 1 if 480 <= dw <= 1280 else 0, dw)
        if best is None or score > best[0]:
            best = (score, src, ".mp4" if "mp4" in t else ".webm", dw, dh)
    if best:
        return (best[1], best[2], 0, best[3], best[4])
    return None


def download_file(url: str, dest: Path) -> int:
    for attempt in range(3):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=45) as r:
                if r.status != 200:
                    return 0
                cl = int(r.headers.get("Content-Length") or 0)
                if cl > MAX_BYTES:
                    return -1
                chunks = []
                total = 0
                while True:
                    chunk = r.read(128 * 1024)
                    if not chunk:
                        break
                    total += len(chunk)
                    if total > MAX_BYTES:
                        return -1
                    chunks.append(chunk)
                if total < MIN_BYTES:
                    return 0
                dest.parent.mkdir(parents=True, exist_ok=True)
                dest.write_bytes(b"".join(chunks))
                return total
        except urllib.error.HTTPError as e:
            if e.code in (429, 502, 503):
                time.sleep(3 * (attempt + 1))
                continue
            return 0
        except Exception:
            time.sleep(2 * (attempt + 1))
    return 0


def find_and_download_clip(target: dict[str, str], seen_pages: set[str]) -> dict[str, Any] | None:
    iso = target["iso2"]
    queries = [f"{target['query']} filetype:video", f"{target['place']} filetype:video", f"{target['country']} filetype:video"]
    for q in queries:
        data = api_get({
            "action": "query",
            "generator": "search",
            "gsrnamespace": "6",
            "gsrsearch": q,
            "gsrlimit": "15",
            "prop": "videoinfo",
            "viprop": "url|size|mime|dimensions|extmetadata|derivatives",
            "viextmetadatafilter": "Artist|LicenseShortName|ImageDescription|Credit",
        })
        pages = list((data.get("query") or {}).get("pages", {}).values())
        # Prefer landscape, moderate duration/size
        for pg in pages:
            title = pg.get("title") or ""
            if not title.startswith("File:") or BAD_VIDEO_RE.search(title):
                continue
            vinfo = (pg.get("videoinfo") or [{}])[0]
            cpage = vinfo.get("descriptionurl") or f"https://commons.wikimedia.org/wiki/{urllib.parse.quote(title.replace(' ', '_'))}"
            if cpage in seen_pages:
                continue
            extmeta = vinfo.get("extmetadata") or {}
            lic = strip_html((extmeta.get("LicenseShortName") or {}).get("value", ""))
            if not ALLOWED_LIC_RE.search(lic):
                continue
            desc = strip_html((extmeta.get("ImageDescription") or {}).get("value", ""))
            if BAD_VIDEO_RE.search(desc[:180]):
                continue
            dl = get_best_download_url(vinfo)
            if not dl:
                continue
            dl_url, ext, _est_size, w, h = dl
            if w > 0 and h > 0 and w < h:
                continue  # Prefer landscape clips
            author = strip_html((extmeta.get("Artist") or extmeta.get("Credit") or {}).get("value", "Wikimedia Commons")) or "Wikimedia Commons"
            fname = f"{iso}-{slugify(target['place'])}-{slugify(target['city'])}-{slugify(target['state'])}-{slugify(target['country'])}{ext}"
            dest = CLIPS_DIR / fname
            nbytes = download_file(dl_url, dest)
            if nbytes >= MIN_BYTES:
                seen_pages.add(cpage)
                dur = round(float(vinfo.get("duration") or 0), 1)
                return {
                    "iso2": iso,
                    "country": target["country"],
                    "subregion": target["subregion"],
                    "title": f"{target['place']}, {target['city']}, {target['state']}, {target['country']}",
                    "fileName": fname,
                    "fileUrl": f"/media/clips/{fname}",
                    "width": w,
                    "height": h,
                    "durationSec": dur,
                    "sizeBytes": nbytes,
                    "commonsPage": cpage,
                    "author": author[:120],
                    "license": lic[:60],
                    "sourceFileTitle": title,
                }
        time.sleep(0.8)
    return None


def main() -> None:
    CLIPS_DIR.mkdir(parents=True, exist_ok=True)
    clips: list[dict[str, Any]] = []
    seen_pages: set[str] = set()
    existing_isos: set[str] = set()
    if MANIFEST_OUT.exists():
        old = json.loads(MANIFEST_OUT.read_text(encoding="utf-8"))
        for c in old.get("clips") or []:
            if (CLIPS_DIR / c["fileName"]).exists() and (CLIPS_DIR / c["fileName"]).stat().st_size >= MIN_BYTES:
                clips.append(c)
                seen_pages.add(c["commonsPage"])
                existing_isos.add(c["iso2"])
    print(f"Resuming with {len(clips)} existing verified clips: {sorted(existing_isos)}")

    # Keep up to 16 crisp clips across all 5 sub-regions (at least 12!)
    for target in CLIP_TARGETS:
        if len(clips) >= 16:
            break
        if target["iso2"] in existing_isos:
            continue
        print(f"Searching video clip for {target['iso2']} ({target['place']})...")
        res = find_and_download_clip(target, seen_pages)
        if res:
            clips.append(res)
            existing_isos.add(res["iso2"])
            print(f"  OK: {res['fileName']} ({res['sizeBytes']//1024} KB, {res['width']}x{res['height']}, {res['durationSec']}s, {res['license']})")
        else:
            print(f"  SKIP: no <=12MB clean clip found for {target['iso2']}")
        time.sleep(1.5)

    MANIFEST_OUT.parent.mkdir(parents=True, exist_ok=True)
    MANIFEST_OUT.write_text(
        json.dumps(
            {
                "stage": "4B",
                "generated_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
                "total_clips": len(clips),
                "total_size_mb": round(sum(c["sizeBytes"] for c in clips) / (1024 * 1024), 2),
                "clips": clips,
            },
            indent=2,
            ensure_ascii=False,
        )
        + "\n",
        encoding="utf-8",
    )
    print(f"\nSaved {len(clips)} video clips ({round(sum(c['sizeBytes'] for c in clips)/(1024*1024),2)} MB) -> {MANIFEST_OUT.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
