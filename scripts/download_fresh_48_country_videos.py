#!/usr/bin/env python3
"""
ASIATICA // 48 — Fresh 48-Country Scenic & Cultural Video Curator
Downloads 1 verified, OpenCV-audited, open-licensed .webm clip per country (AF -> YE)
using Wikimedia Commons transcoded WebM derivatives (viprop=derivatives).

Outputs:
  - frontend/public/media/clips/{ISO2}-living-horizon.webm (48 distinct files)
  - frontend/src/data/mediaClips48Manifest.json
  - frontend/src/data/mediaClipsManifest.json (synced backward-compatible copy)
  - Updates Section 2 of CREDITS.md
  - Saves compact audit JSON at .cache_tmp/video_audit_report.json
"""
from __future__ import annotations

import argparse
import html
import json
import os
import re
import shutil
import sys
import time
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

import cv2
import numpy as np
import requests

REPO = Path(__file__).resolve().parent.parent
CLIPS_DIR = REPO / "frontend" / "public" / "media" / "clips"
CACHE_TMP = REPO / ".cache_tmp"
TMP_DL = CACHE_TMP / "video_tmp"
AUDIT_DIR = CACHE_TMP / "video_audit"
COMMISSIONS_JSON = REPO / "frontend" / "src" / "data" / "asia_electoral_commissions.json"
MANIFEST_48_PATH = REPO / "frontend" / "src" / "data" / "mediaClips48Manifest.json"
MANIFEST_COMPAT_PATH = REPO / "frontend" / "src" / "data" / "mediaClipsManifest.json"
CREDITS_PATH = REPO / "CREDITS.md"
REPORT_PATH = CACHE_TMP / "video_audit_report.json"

API = "https://commons.wikimedia.org/w/api.php"
HEADERS = {
    "User-Agent": "Asiatica48CulturalAtlas/2.0 (https://commons.wikimedia.org; educational atlas curation)",
}

# Strictly reject non-scenic, speech, political, news, war, cartoon, slideshow, or test videos
REJECT_RE = re.compile(
    r"(?i)("
    r"\b(interview|speech|press|conference|briefing|parliament|election|vote|voting|ballot|"
    r"rally|protest|demonstration|riot|strike|war|bomb|missile|military|army|tank|soldier|combat|"
    r"explosion|attack|police|arrest|news|report|broadcast|lecture|talk|webinar|tutorial|seminar|"
    r"pronunciation|spoken|alphabet|diagram|chart|graph|animation|animated|map|simulation|"
    r"logo|intro|outro|podcast|debate|hearing|minister|president|prime\s+minister|ambassador|"
    r"ceremony|summit|treaty|signing|anthem|lyrics|karaoke|trailer|promo|commercial|ad|"
    r"webcam|cctv|dashcam|cockpit|cooking|recipe|unboxing|review|vlog|selfie|wiki|wikimedia|"
    r"earthquake|tsunami|flood|flooding|disaster|crash|accident|funeral|hospital|virus|covid|vaccine|"
    r"boxing|football|soccer|basketball|tennis|olympic|marathon|swimming|cricket|match|game|"
    r"rail\s+cab|cab\s+view|subway\s+announcement|elevator|traffic|test\s+video|black\s+screen|"
    r"sign\s+language|arsl|asl|bsl|isl|iom|migration|refugee|unhcr|unicef|who\s+video|"
    r"cira|goes|himawari|cyclone|hurricane|typhoon|storm|radar|satellite\s+imagery|dvidshub|dod\b|"
    r"reinforcing|free\s+league|horan|flag\s+of|waving\s+flag|darussalam\s+flag|national\s+flag|"
    r"monkey|baboon|insect|dragonfly|diplacodes|beetle|spider|mosquito|frog|snake|lizard|fish\s+tank|"
    r"labels|annotated|time\s+series|brief)\b"
    r")"
)

ALLOW_LICENSE_RE = re.compile(r"(?i)(cc0|public\s*domain|pdm|cc[\s-]by(?:\s*sa)?|creative\s+commons)")
HTML_TAG_RE = re.compile(r"<[^>]+>")

# Targeted scenic/architectural fallback queries per country (clean aerial/landscape/landmark videos)
CURATED_QUERIES: dict[str, list[str]] = {
    "AE": ["Dubai skyline timelapse", "Burj Khalifa Dubai", "Dubai fountain night", "Dubai creek boat", "Abu Dhabi mosque", "Dubai marina"],
    "AF": ["Kabul city Afghanistan", "Bamiyan Afghanistan", "Herat Afghanistan", "Band-e Amir lake", "Mazar Sharif Afghanistan", "Panjshir Afghanistan", "Badakhshan Afghanistan"],
    "AM": ["Armenia aerial drone", "Yerevan Armenia timelapse", "Lake Sevan Armenia", "Garni Armenia", "Tatev monastery Armenia"],
    "AZ": ["Baku Azerbaijan timelapse", "Baku skyline aerial", "Caspian sea Azerbaijan", "Gobustan Azerbaijan", "Sheki Azerbaijan"],
    "BD": ["Bangladesh river aerial", "Coxs Bazar beach Bangladesh", "Sundarbans Bangladesh", "Dhaka skyline timelapse", "Tea garden Sylhet Bangladesh", "Padma River Bangladesh", "Srimangal Bangladesh"],
    "BH": ["Bhutan mountains aerial", "Thimphu Bhutan", "Paro Bhutan", "Taktshang Bhutan", "Himalaya Bhutan"],
    "BN": ["Bandar Seri Begawan", "Brunei river boat", "Omar Ali Saifuddien mosque", "Kampong Ayer", "Temburong Brunei", "Brunei skyline"],
    "BT": ["Paro valley Bhutan", "Thimphu Bhutan city", "Punakha Bhutan", "Bhutan mountains valley", "Taktsang Bhutan", "Himalaya Bhutan", "Bhutan landscape"],
    "CN": ["Great Wall China aerial", "Guilin Li River China", "Zhangjiajie China", "Shanghai Pudong timelapse", "West Lake Hangzhou China", "Yangshuo China timelapse"],
    "CY": ["Cyprus coast sea", "Paphos Cyprus aerial", "Kyrenia Cyprus", "Troodos mountains Cyprus", "Nicosia Cyprus"],
    "GE": ["Tbilisi Georgia timelapse", "Kazbegi Georgia mountains", "Batumi Georgia sea", "Svaneti Georgia aerial", "Georgia Caucasus"],
    "ID": ["Bali temple aerial", "Borobudur Indonesia", "Mount Bromo Indonesia", "Raja Ampat Indonesia", "Indonesia volcano timelapse"],
    "IL": ["Jerusalem old city aerial", "Tel Aviv beach timelapse", "Dead Sea landscape", "Galilee Sea landscape", "Negev desert"],
    "IN": ["Taj Mahal Agra", "Varanasi Ganges sunrise", "Jaipur palace India", "Kerala backwaters", "Himalayas Ladakh India", "Hampi India"],
    "IQ": ["Baghdad Iraq city", "Erbil Iraq", "Mosul Iraq", "Basra Iraq", "Iraq river Tigris", "Kurdistan Iraq mountains", "Babylon Iraq"],
    "IR": ["Isfahan Iran mosque", "Persepolis Iran", "Tehran skyline timelapse", "Shiraz Iran", "Yazd Iran desert"],
    "JO": ["Petra Jordan", "Wadi Rum Jordan desert", "Dead Sea Jordan", "Amman Jordan", "Jerash Jordan"],
    "JP": ["Mount Fuji timelapse", "Kyoto temple Japan", "Tokyo skyline timelapse", "Cherry blossom Japan", "Fushimi Inari Japan"],
    "KG": ["Issyk-Kul lake", "Bishkek Kyrgyzstan", "Kyrgyzstan mountains", "Ala-Archa canyon", "Song-Kul Kyrgyzstan", "Tian Shan mountains", "Karakol Kyrgyzstan"],
    "KH": ["Angkor Wat Cambodia", "Siem Reap Cambodia", "Phnom Penh river Cambodia", "Tonle Sap Cambodia", "Cambodia waterfall"],
    "KP": ["Pyongyang timelapse", "Mount Paektu Korea", "Diamond Mountain Korea", "Pyongyang river", "North Korea landscape"],
    "KR": ["Seoul timelapse Korea", "Gyeongbokgung Seoul", "Jeju Island Korea", "Busan coastline Korea", "Han River Seoul"],
    "KW": ["Kuwait Towers", "Kuwait City skyline", "Kuwait bay sea", "Kuwait desert"],
    "KZ": ["Charyn Canyon Kazakhstan", "Almaty mountains Kazakhstan", "Astana skyline Kazakhstan", "Kolsai Lake Kazakhstan", "Kazakhstan steppe"],
    "LA": ["Luang Prabang Laos", "Mekong river Laos", "Kuang Si waterfall Laos", "Vang Vieng Laos", "Laos mountains"],
    "LB": ["Beirut Lebanon sea", "Byblos Lebanon", "Baalbek Lebanon", "Cedars of God Lebanon", "Lebanon mountains"],
    "LK": ["Sigiriya Sri Lanka", "Ella train Sri Lanka", "Kandy Sri Lanka", "Galle Fort Sri Lanka", "Sri Lanka beach ocean", "Sri Lanka tea hills", "Colombo Sri Lanka"],
    "MM": ["Bagan Myanmar sunrise", "Inle Lake Myanmar", "Shwedagon Pagoda Myanmar", "Mandalay Myanmar", "Myanmar river"],
    "MN": ["Mongolia steppe landscape", "Gobi desert Mongolia", "Terelj Mongolia", "Khuvsgul lake Mongolia", "Altai Mongolia"],
    "MV": ["Maldives island ocean", "Maldives lagoon beach", "Maldives aerial", "Maldives reef", "Indian Ocean beach island", "Male city Maldives", "coral atoll waves"],
    "MY": ["Kuala Lumpur Petronas timelapse", "Langkawi Malaysia", "Penang Malaysia", "Borneo rainforest Malaysia", "Batu Caves Malaysia", "Sabah Malaysia landscape", "Kinabalu Malaysia"],
    "NP": ["Mount Everest Nepal aerial", "Himalaya Nepal timelapse", "Kathmandu Nepal temple", "Pokhara lake Nepal", "Annapurna Nepal", "Everest Base Camp Nepal"],
    "OM": ["Oman desert dunes", "Muscat Oman coast", "Wadi Shab Oman", "Salalah Oman", "Jebel Akhdar Oman"],
    "PH": ["El Nido Palawan Philippines", "Chocolate Hills Bohol", "Boracay beach Philippines", "Banaue rice terraces", "Manila bay sunset", "Philippines island aerial", "Siargao Philippines", "Coron Palawan"],
    "PK": ["Hunza valley Pakistan", "Lahore Pakistan", "Islamabad Pakistan", "Skardu Pakistan", "Karakoram mountains", "Swat valley Pakistan", "Pakistan mountains"],
    "PS": ["Jerusalem Dome of the Rock", "Bethlehem landscape", "West Bank olive hills", "Dead Sea coast", "Jericho Palestine"],
    "QA": ["Doha Qatar skyline", "Doha Corniche Qatar", "Qatar desert dunes", "Souq Waqif Doha", "Katara Doha"],
    "SA": ["AlUla Saudi Arabia", "Hegra Saudi Arabia", "Riyadh skyline Saudi Arabia", "Red Sea Saudi Arabia", "Saudi desert dunes"],
    "SG": ["Singapore Marina Bay timelapse", "Gardens by the Bay Singapore", "Singapore skyline aerial", "Singapore river night"],
    "SY": ["Damascus Syria", "Palmyra Syria", "Aleppo Syria", "Latakia Syria sea", "Krak des Chevaliers", "Syria desert", "Umayyad Mosque"],
    "TH": ["Bangkok skyline timelapse", "Phi Phi Island Thailand", "Chiang Mai temple Thailand", "Phuket beach Thailand", "Ayutthaya Thailand"],
    "TJ": ["Pamir mountains Tajikistan", "Iskanderkul Tajikistan", "Dushanbe Tajikistan", "Fann Mountains Tajikistan", "Tajikistan river", "Pamir highway Tajikistan", "Wakhan valley"],
    "TL": ["Timor-Leste coast", "Dili Timor-Leste", "Atauro Island Timor", "East Timor mountains", "East Timor beach"],
    "TM": ["Ashgabat Turkmenistan", "Darvaza crater", "Turkmenistan desert", "Karakum desert", "Caspian Sea coast", "Merv Turkmenistan"],
    "TR": ["Cappadocia balloons Turkey", "Istanbul Bosphorus timelapse", "Pamukkale Turkey", "Hagia Sophia Istanbul", "Antalya coast Turkey"],
    "UZ": ["Samarkand Registan Uzbekistan", "Bukhara Uzbekistan", "Khiva Uzbekistan", "Tashkent Uzbekistan", "Uzbekistan architecture", "Uzbekistan desert aerial", "Shahrisabz Uzbekistan"],
    "VN": ["Ha Long Bay Vietnam", "Hanoi Hoan Kiem Vietnam", "Hoi An lanterns Vietnam", "Da Nang Vietnam coast", "Sapa rice terraces Vietnam", "Ninh Binh Vietnam", "Vietnam aerial drone"],
    "YE": ["Socotra island Yemen", "Sanaa Yemen", "Yemen mountains", "Shibam Yemen", "Aden coast Yemen", "Arabian Sea Yemen"],
}

# Clean 4-part location template overrides / fallbacks
SUBREGION_FALLBACK = {
    "East Asia": "East Asia",
    "South Asia": "South Asia",
    "Southeast Asia": "Southeast Asia",
    "Central Asia": "Central Asia",
    "West Asia": "West Asia",
}


def strip_html(text: str) -> str:
    if not text:
        return ""
    return re.sub(r"\s+", " ", html.unescape(HTML_TAG_RE.sub(" ", text))).strip()


def clean_place_title(raw_title: str, capital: str, subregion: str, country_name: str) -> tuple[str, str]:
    base = re.sub(r"^File:", "", raw_title)
    base = re.sub(r"\.(webm|ogv|mp4|mov|mkv|avi)$", "", base, flags=re.I)
    base = base.replace("_", " ").replace("-", " ")
    base = re.sub(r"\b(1080p|720p|480p|4k|uhd|hd|webm|ogv|h264|vp9|vp8|av1|fps)\b", "", base, flags=re.I)
    base = re.sub(r"\(\d{4,}\)|\b\d{6,}\b", "", base)
    base = re.sub(r"\s+", " ", base).strip(" ,.;:-")
    if len(base) > 58:
        base = base[:58].rsplit(" ", 1)[0].strip(" ,.;:-")
    if len(base) < 4:
        base = f"{country_name} Scenic Horizon"
    place_clean = re.sub(r"\s+", " ", base.replace(",", " ")).strip()
    region_clean = subregion.replace(",", " ") if subregion else country_name
    # Honest 4-part location: if capital appears in filename use capital, else country subregion label
    cap_clean = capital.split("(")[0].strip().replace(",", " ") or country_name
    city_part = cap_clean if cap_clean.lower() in place_clean.lower() else country_name
    if city_part.lower() == region_clean.lower():
        region_clean = f"{region_clean} Region"
    title_4 = f"{place_clean}, {city_part}, {region_clean}, {country_name}"
    location = f"{city_part}, {region_clean}, {country_name}"
    return title_4, location


def _safe_json_get(session: requests.Session, params: dict[str, str]) -> dict[str, Any]:
    for attempt in range(4):
        try:
            r = session.get(API, params=params, headers=HEADERS, timeout=22)
            if r.status_code in (429, 502, 503, 504):
                time.sleep(2.2 * (attempt + 1))
                continue
            if r.status_code != 200:
                time.sleep(1.5 * (attempt + 1))
                continue
            txt = r.text.strip()
            if not txt.startswith("{"):
                time.sleep(2.5 * (attempt + 1))
                continue
            return json.loads(txt)
        except Exception:
            time.sleep(1.8 * (attempt + 1))
    return {}


def wiki_search_videos(session: requests.Session, query: str, limit: int = 20) -> list[dict[str, Any]]:
    # Primary: filetype:video per spec; fallback: query + webm for broader recall
    pages_out: list[dict[str, Any]] = []
    seen_t: set[str] = set()
    for gsr in (f"filetype:video {query}", f"{query} webm"):
        data = _safe_json_get(session, {
            "action": "query",
            "format": "json",
            "generator": "search",
            "gsrnamespace": "6",
            "gsrlimit": str(limit),
            "gsrsearch": gsr,
            "prop": "videoinfo",
            "viprop": "url|size|mime|derivatives|extmetadata",
        })
        pages = list((data.get("query", {}).get("pages") or {}).values())
        pages.sort(key=lambda p: p.get("index", 999))
        for pg in pages:
            t = str(pg.get("title") or "")
            if t not in seen_t:
                seen_t.add(t)
                pages_out.append(pg)
        if len(pages_out) >= limit:
            break
    return pages_out


def wiki_search_category_videos(session: requests.Session, country_name: str, limit: int = 20) -> list[dict[str, Any]]:
    out: list[dict[str, Any]] = []
    for cat in (f"Category:Videos of {country_name}", f"Category:Videos from {country_name}"):
        data = _safe_json_get(session, {
            "action": "query",
            "format": "json",
            "generator": "categorymembers",
            "gcmtitle": cat,
            "gcmtype": "file",
            "gcmlimit": str(limit),
            "prop": "videoinfo",
            "viprop": "url|size|mime|derivatives|extmetadata",
        })
        pages = list((data.get("query", {}).get("pages") or {}).values())
        out.extend(pages)
        time.sleep(0.35)
        if len(out) >= 12:
            break
    return out


def pick_webm_derivative(vi: dict[str, Any]) -> list[tuple[str, int, int, int]]:
    """Return ranked transcoded video/webm derivatives (strictly width >= 854, prefer 720p/1080p)."""
    derivs = vi.get("derivatives") or []
    candidates: list[tuple[int, str, int, int, int]] = []
    seen_urls: set[str] = set()

    for d in derivs:
        mime = str(d.get("type") or "").lower()
        src = str(d.get("src") or "")
        if "webm" not in mime or not src.startswith("http") or src in seen_urls:
            continue
        w = int(d.get("width") or 0)
        h = int(d.get("height") or 0)
        if w < 854 or h < 480:
            continue
        ar = w / max(1, h)
        if ar < 1.25 or ar > 2.35:
            continue
        score = 0
        if 1200 <= w <= 1920:
            score += 60
        elif w >= 854:
            score += 35
        if "vp9" in src.lower() or "vp9" in mime:
            score += 10
        if "720p" in src.lower():
            score += 18
        elif "1080p" in src.lower():
            score += 12
        elif "480p" in src.lower():
            score += 6
        seen_urls.add(src)
        candidates.append((score, src, w, h, 0))

    orig_mime = str(vi.get("mime") or "").lower()
    orig_url = str(vi.get("url") or "")
    orig_size = int(vi.get("size") or 0)
    orig_w = int(vi.get("width") or 0)
    orig_h = int(vi.get("height") or 0)
    if "webm" in orig_mime and orig_url.startswith("http") and orig_url not in seen_urls and orig_w >= 854 and orig_h >= 480:
        ar = orig_w / max(1, orig_h)
        if 1.25 <= ar <= 2.35 and 1_500_000 <= orig_size <= 14_000_000:
            candidates.append((50 if orig_w >= 1200 else 30, orig_url, orig_w, orig_h, orig_size))

    candidates.sort(key=lambda x: x[0], reverse=True)
    return [(src, w, h, sz) for _, src, w, h, sz in candidates]


def score_candidate(page: dict[str, Any], country_name: str, capital: str) -> tuple[int, dict[str, Any]] | None:
    title = str(page.get("title") or "")
    vis = page.get("videoinfo") or []
    if not vis:
        return None
    vi = vis[0]
    dur = float(vi.get("duration") or 0.0)
    if dur < 5.0 or dur > 360.0:
        return None
    ext = vi.get("extmetadata") or {}
    lic = strip_html(str(ext.get("LicenseShortName", {}).get("value") or ""))
    if not lic or not ALLOW_LICENSE_RE.search(lic):
        return None
    desc = strip_html(str(ext.get("ImageDescription", {}).get("value") or ""))
    combined = f"{title} {desc}"
    if REJECT_RE.search(combined):
        return None
    picked_list = pick_webm_derivative(vi)
    if not picked_list:
        return None
    src, w, h, est_size = picked_list[0]

    score = 0
    low = combined.lower()
    for good in ("aerial", "drone", "timelapse", "time-lapse", "panorama", "skyline", "sunset", "sunrise", "landscape", "coast", "mountain", "temple", "palace", "waterfall", "desert", "lake", "river", "sea", "beach", "island", "canyon", "forest", "garden", "old city", "citadel", "mosque", "cathedral", "monastery"):
        if good in low:
            score += 8
    if country_name.lower() in low:
        score += 12
    if capital.split("(")[0].strip().lower() in low:
        score += 10
    if 8.0 <= dur <= 75.0:
        score += 12
    elif 5.0 <= dur < 8.0:
        score += 5
    if w >= 1280:
        score += 8
    author = strip_html(str(ext.get("Artist", {}).get("value") or "")) or "Wikimedia Commons"
    if len(author) > 70:
        author = author[:68].rsplit(" ", 1)[0]
    commons_page = str(vi.get("descriptionurl") or f"https://commons.wikimedia.org/wiki/{title.replace(' ', '_')}")

    return score, {
        "raw_title": title,
        "url": src,
        "alt_urls": picked_list,
        "width": w,
        "height": h,
        "est_size": est_size,
        "duration": round(dur, 2),
        "author": author,
        "license": lic,
        "commons_page": commons_page,
        "desc": desc[:140],
    }


def download_stream(session: requests.Session, url: str, dest: Path, min_bytes: int = 1_500_000, max_bytes: int = 14_000_000) -> int | None:
    """Stream download enforcing strict 1.5 MB - 14 MB window so every clip is crisp and lean."""
    for attempt in range(2):
        try:
            with session.get(url, headers=HEADERS, stream=True, timeout=(15, 45)) as r:
                if r.status_code == 429:
                    time.sleep(3.0)
                    continue
                if r.status_code != 200:
                    return None
                cl = r.headers.get("Content-Length")
                if cl and (int(cl) > max_bytes or int(cl) < min_bytes):
                    return None
                total = 0
                with open(dest, "wb") as f:
                    for chunk in r.iter_content(chunk_size=65536):
                        if not chunk:
                            continue
                        total += len(chunk)
                        if total > max_bytes:
                            f.close()
                            dest.unlink(missing_ok=True)
                            return None
                        f.write(chunk)
                if total < min_bytes:
                    dest.unlink(missing_ok=True)
                    return None
                return total
        except Exception:
            dest.unlink(missing_ok=True)
            time.sleep(1.2)
    return None


def opencv_verify_video(path: Path, iso2: str) -> tuple[bool, str, dict[str, Any]]:
    """OpenCV strict frame audit at 15%, 50%, 85%: real motion, crisp size, zero black/white/slides."""
    cap = cv2.VideoCapture(str(path))
    if not cap.isOpened():
        return False, "cv2 failed to open", {}

    width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH) or 0)
    height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT) or 0)
    fps = float(cap.get(cv2.CAP_PROP_FPS) or 0.0)
    frame_count = int(cap.get(cv2.CAP_PROP_FRAME_COUNT) or 0)

    if width < 854 or height < 480:
        cap.release()
        return False, f"low resolution {width}x{height}", {}

    # Sample frames reliably (some WebM streams report 0 frame_count until decoded)
    frames: list[np.ndarray] = []
    if frame_count >= 60:
        targets = [int(frame_count * 0.15), int(frame_count * 0.50), int(frame_count * 0.85)]
        for t in targets:
            cap.set(cv2.CAP_PROP_POS_FRAMES, max(0, min(frame_count - 1, t)))
            ok, frm = cap.read()
            if ok and frm is not None:
                frames.append(frm)
    else:
        # Sequential fallback read up to 240 frames
        buf: list[np.ndarray] = []
        while len(buf) < 240:
            ok, frm = cap.read()
            if not ok or frm is None:
                break
            buf.append(frm)
        frame_count = len(buf)
        if frame_count >= 60:
            frames = [buf[int(frame_count * 0.15)], buf[int(frame_count * 0.50)], buf[int(frame_count * 0.85)]]

    cap.release()

    if frame_count < 60:
        return False, f"too few frames ({frame_count})", {}
    if fps > 0 and (frame_count / fps) < 5.0:
        return False, f"duration too short ({frame_count/fps:.1f}s)", {}
    if len(frames) < 3:
        return False, f"could not decode 3 audit frames ({len(frames)})", {}

    # Check luminance, contrast, and inter-frame motion
    smalls = [cv2.resize(f, (320, 180)) for f in frames]
    grays = [cv2.cvtColor(s, cv2.COLOR_BGR2GRAY).astype(np.float32) for s in smalls]
    means = [float(np.mean(g)) for g in grays]
    stds = [float(np.std(g)) for g in grays]

    if min(means) < 12.0 or max(means) > 240.0:
        return False, f"extreme exposure means={[round(m,1) for m in means]}", {}
    if min(stds) < 14.0:
        return False, f"flat/blank frame stds={[round(s,1) for s in stds]}", {}

    diff12 = float(np.mean(np.abs(grays[1] - grays[0])))
    diff23 = float(np.mean(np.abs(grays[2] - grays[1])))
    motion = round(diff12 + diff23, 2)
    if motion < 1.8:
        return False, f"static/slideshow motion={motion}", {}

    # Reject text-heavy pure white/black slides (high % pixels near 0 or 255)
    for g in grays:
        pct_white = float(np.mean(g > 248))
        pct_black = float(np.mean(g < 6))
        if pct_white > 0.68 or pct_black > 0.78:
            return False, f"slide/letterbox dominant white={pct_white:.2f} black={pct_black:.2f}", {}

    # Save compact 3-frame horizontal contact strip in .cache_tmp/video_audit/
    AUDIT_DIR.mkdir(parents=True, exist_ok=True)
    strip = np.hstack([cv2.resize(f, (320, 180)) for f in frames])
    cv2.imwrite(str(AUDIT_DIR / f"{iso2}.jpg"), strip, [int(cv2.IMWRITE_JPEG_QUALITY), 78])

    dur_est = round(frame_count / fps, 2) if fps > 0 else 0.0
    return True, "ok", {
        "width": width,
        "height": height,
        "frameCount": frame_count,
        "fps": round(fps, 2),
        "durationSec": dur_est,
        "motionScore": motion,
        "meanLuma": [round(m, 1) for m in means],
    }


def update_credits_videos(clips: list[dict[str, Any]]) -> None:
    if not CREDITS_PATH.exists():
        return
    text = CREDITS_PATH.read_text(encoding="utf-8")
    lines = [
        f"## 2. Curated Ambient Architectural & Landscape Video Clips ({len(clips)})",
        "",
        "| ISO2 | Title | Local File | Resolution | Duration | Author | License | Source |",
        "| --- | --- | --- | --- | --- | --- | --- | --- |",
    ]
    for cl in sorted(clips, key=lambda x: x["iso2"]):
        safe_title = cl["title"].replace("|", "/")
        safe_author = cl["author"].replace("|", "/")
        safe_lic = cl["license"].replace("|", "/")
        lines.append(
            f"| {cl['iso2']} | {safe_title} | `{cl['fileName']}` | {cl['width']}x{cl['height']} | {cl['durationSec']}s | {safe_author} | {safe_lic} | [Commons]({cl['commonsUrl']}) |"
        )
    section_body = "\n".join(lines) + "\n\n"
    pat = re.compile(r"## 2\. Curated Ambient Architectural & Landscape Video Clips.*?(?=## 3\.)", re.S)
    if pat.search(text):
        new_text = pat.sub(section_body, text, count=1)
    else:
        new_text = text + "\n\n" + section_body
    CREDITS_PATH.write_text(new_text, encoding="utf-8")


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--only", default="", help="Comma-separated ISO2 codes to fetch/retry")
    parser.add_argument("--purge", action="store_true", help="Purge all existing files in clips/ before downloading")
    args = parser.parse_args()

    CLIPS_DIR.mkdir(parents=True, exist_ok=True)
    TMP_DL.mkdir(parents=True, exist_ok=True)
    AUDIT_DIR.mkdir(parents=True, exist_ok=True)

    if args.purge:
        for f in CLIPS_DIR.glob("*"):
            if f.is_file():
                f.unlink()
        print("Purged existing clips/ directory.", flush=True)

    countries = json.loads(COMMISSIONS_JSON.read_text(encoding="utf-8"))["countries"]
    name_by_iso = {c["iso2"].upper(): c["name"] for c in countries}
    only_set = {x.strip().upper() for x in args.only.split(",") if x.strip()} if args.only else set()

    existing_by_iso: dict[str, dict[str, Any]] = {}
    if MANIFEST_48_PATH.exists() and not args.purge:
        try:
            for cl in json.loads(MANIFEST_48_PATH.read_text(encoding="utf-8")).get("clips", []):
                iso_k = cl["iso2"].upper()
                fpath = CLIPS_DIR / cl["fileName"]
                if not fpath.exists():
                    continue
                sz = fpath.stat().st_size
                if 1_500_000 <= sz <= 14_000_000 and int(cl.get("width") or 0) >= 854 and int(cl.get("frameCount") or 0) >= 60 and float(cl.get("durationSec") or 0) >= 5.0:
                    cl["country"] = cl.get("country") or name_by_iso.get(iso_k, iso_k)
                    cl["commonsUrl"] = cl.get("commonsUrl") or cl.get("commonsPage") or ""
                    cl["commonsPage"] = cl.get("commonsPage") or cl.get("commonsUrl") or ""
                    existing_by_iso[iso_k] = cl
        except Exception:
            pass

    session = requests.Session()
    used_commons_pages = {cl["commonsUrl"] for iso, cl in existing_by_iso.items() if not only_set or iso not in only_set}
    results: dict[str, dict[str, Any]] = dict(existing_by_iso)
    failures: list[dict[str, str]] = []

    for idx, c in enumerate(countries, 1):
        iso = c["iso2"].upper()
        name = c["name"]
        capital = c["capital"]
        subregion = c.get("subregion", "")

        if only_set and iso not in only_set:
            continue
        if not only_set and iso in existing_by_iso:
            print(f"[{idx:02d}/48] {iso} {name}: already verified ({existing_by_iso[iso]['fileName']})", flush=True)
            continue

        print(f"[{idx:02d}/48] {iso} ({name}) searching Wikimedia WebM derivatives...", flush=True)
        queries = CURATED_QUERIES.get(iso, []) + [f"{capital.split('(')[0].strip()} {name}", f"{name} landscape"]
        candidates: list[tuple[int, dict[str, Any]]] = []
        seen_pages_local: set[str] = set()

        # Skip noisy category sweep during targeted scenic retries
        if not only_set:
            cat_pages = wiki_search_category_videos(session, name, limit=18)
            for pg in cat_pages:
                t = str(pg.get("title") or "")
                if t in seen_pages_local:
                    continue
                seen_pages_local.add(t)
                scored = score_candidate(pg, name, capital)
                if not scored:
                    continue
                sc, meta = scored
                if meta["commons_page"] in used_commons_pages:
                    continue
                candidates.append((sc, meta))

        for q in queries:
            if len(candidates) >= 14:
                break
            pages = wiki_search_videos(session, q, limit=20)
            for pg in pages:
                t = str(pg.get("title") or "")
                if t in seen_pages_local:
                    continue
                seen_pages_local.add(t)
                scored = score_candidate(pg, name, capital)
                if not scored:
                    continue
                sc, meta = scored
                if meta["commons_page"] in used_commons_pages:
                    continue
                candidates.append((sc, meta))
            time.sleep(0.55)

        candidates.sort(key=lambda x: x[0], reverse=True)

        chosen = None
        for sc, meta in candidates[:18]:
            for cand_url, cw, ch, _ in (meta.get("alt_urls") or [(meta["url"], meta["width"], meta["height"], meta["est_size"])])[:3]:
                tmp_file = TMP_DL / f"{iso}_try.webm"
                tmp_file.unlink(missing_ok=True)
                size_bytes = download_stream(session, cand_url, tmp_file, min_bytes=1_500_000, max_bytes=14_000_000)
                if not size_bytes:
                    continue
                ok, reason, stats = opencv_verify_video(tmp_file, iso)
                if not ok:
                    tmp_file.unlink(missing_ok=True)
                    continue

                dest_name = f"{iso}-living-horizon.webm"
                dest_path = CLIPS_DIR / dest_name
                shutil.move(str(tmp_file), str(dest_path))

                title_4, loc_str = clean_place_title(meta["raw_title"], capital, subregion, name)
                dur = stats["durationSec"] if stats["durationSec"] > 0 else meta["duration"]
                chosen = {
                    "iso2": iso,
                    "country": name,
                    "fileName": dest_name,
                    "fileUrl": f"/media/clips/{dest_name}",
                    "title": title_4,
                    "location": loc_str,
                    "author": meta["author"],
                    "license": meta["license"],
                    "commonsUrl": meta["commons_page"],
                    "commonsPage": meta["commons_page"],
                    "durationSec": round(float(dur), 2),
                    "width": stats["width"],
                    "height": stats["height"],
                    "sizeBytes": size_bytes,
                    "motionScore": stats["motionScore"],
                    "frameCount": stats["frameCount"],
                    "subregion": subregion,
                }
                used_commons_pages.add(meta["commons_page"])
                print(
                    f"  -> OK {dest_name} | {stats['width']}x{stats['height']} | {dur:.1f}s | {size_bytes/1e6:.2f}MB | motion={stats['motionScore']} | {title_4[:56]}",
                    flush=True,
                )
                break
            if chosen:
                break

        if chosen:
            results[iso] = chosen
        else:
            print(f"  !! MISS {iso} ({name}) — {len(candidates)} candidates tried", flush=True)
            failures.append({"iso2": iso, "name": name, "candidates": str(len(candidates))})

        # Persist incrementally every country so progress is never lost
        ordered = sorted(results.values(), key=lambda x: x["iso2"])
        now_iso = datetime.now(timezone.utc).isoformat()
        payload = {"generatedAt": now_iso, "count": len(ordered), "clips": ordered}
        MANIFEST_48_PATH.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
        MANIFEST_COMPAT_PATH.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
        time.sleep(0.35)

    # Update CREDITS.md Section 2 & audit report
    ordered = sorted(results.values(), key=lambda x: x["iso2"])
    update_credits_videos(ordered)
    REPORT_PATH.write_text(
        json.dumps({"totalOk": len(ordered), "totalFailed": len(failures), "failures": failures}, indent=2),
        encoding="utf-8",
    )
    print(f"\nDONE: {len(ordered)}/48 verified video clips saved. Failures: {len(failures)}", flush=True)
    if failures:
        print("Failed ISO2:", [f["iso2"] for f in failures], flush=True)
    return 0 if not failures else 1


if __name__ == "__main__":
    raise SystemExit(main())
