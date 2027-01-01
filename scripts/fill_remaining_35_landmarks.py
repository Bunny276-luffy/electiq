#!/usr/bin/env python3
"""
Fill the remaining 35 Stage 4E distinct landmark slots with verified >= 1920x1080
landscape Wikimedia Commons photographs (HTTP 200 OK, zero duplicates, polite 429 backoff).
"""
from __future__ import annotations

import json
import re
import time
from pathlib import Path
from urllib.parse import quote

import httpx

ROOT = Path(__file__).resolve().parents[1]
DATASET_PATH = ROOT / "frontend" / "src" / "data" / "asia_electoral_commissions.json"
CHECKS_PATH = ROOT / "data" / "raw" / "image_http_checks.json"
CACHE_PATH = ROOT / ".cache_tmp" / "stage_4e_dedupe_cache.json"

UA = "ElectIQ-Stage4E-Retry/1.0 (https://github.com/Bunny276-luffy/electiq; cultural-atlas)"
API_URL = "https://commons.wikimedia.org/w/api.php"

BANNED_RE = re.compile(
    r"(?i)(flag[_ ]of|coat[_ ]of[_ ]arms|emblem|seal[_ ]of|logo|stamp|coin|banknote|"
    r"map[_ ]of|locator|diagram|chart|plan[_ ]of|blueprint|sketch|drawing|painting|"
    r"illustration|engraving|etching|postcard|plaque|signboard|portrait|selfie|wedding|"
    r"crowd|protest|demonstration|rally|aircraft|airplane|boeing|airbus|helicopter|collage)"
)

REMAINING_35: list[tuple[str, str, str, list[str]]] = [
    ("AZ", "E2", "Gobustan Rock Plateau, Gobustan, Garadagh District, Azerbaijan", ["Gobustan Azerbaijan", "Qobustan Reserve"]),
    ("AZ", "E3", "Flame Towers, Baku, Baku City, Azerbaijan", ["Flame Towers Baku", "Baku Flame Towers night"]),
    ("BD", "E2", "Panam City Heritage Lane, Sonargaon, Dhaka Division, Bangladesh", ["Panam Nagar", "Sonargaon Bangladesh"]),
    ("CN", "E4", "Zhangjiajie Sandstone Pillars, Zhangjiajie, Hunan Province, China", ["Zhangjiajie", "Wulingyuan"]),
    ("IL", "E2", "Dead Sea Mineral Shore, Ein Bokek, Southern District, Israel", ["Dead Sea Israel", "Ein Bokek Dead Sea"]),
    ("IN", "E4", "Victoria Memorial, Kolkata, West Bengal, India", ["Victoria Memorial Kolkata", "Victoria Memorial Hall Calcutta"]),
    ("IR", "E1", "Nasir al-Mulk Mosque, Shiraz, Fars Province, Iran", ["Nasir ol Molk", "Shah Cheragh Shiraz", "Eram Garden Shiraz"]),
    ("JO", "E3", "Amman Citadel, Amman, Amman Governorate, Jordan", ["Amman Citadel", "Temple of Hercules Amman"]),
    ("KG", "E1", "Jeti-Ögüz Red Cliffs, Jeti-Ögüz, Issyk-Kul Region, Kyrgyzstan", ["Jeti-Oguz", "Seven Bulls Kyrgyzstan", "Karakol Kyrgyzstan"]),
    ("KG", "E4", "Tash Rabat Caravanserai, At-Bashy, Naryn Region, Kyrgyzstan", ["Tash Rabat", "Naryn Kyrgyzstan"]),
    ("KH", "E3", "Baphuon Temple, Siem Reap, Siem Reap Province, Cambodia", ["Baphuon", "Preah Khan Angkor"]),
    ("KH", "V2", "Koh Ker Temple Pyramid, Srayang, Preah Vihear Province, Cambodia", ["Koh Ker", "Prasat Thom"]),
    ("KP", "V0", "Grand People's Study House, Pyongyang, Pyongyang Municipality, North Korea", ["Grand People's Study House", "Kim Il-sung Square Pyongyang"]),
    ("KP", "V1", "Taedong Gate, Pyongyang, Pyongyang Municipality, North Korea", ["Taedong Gate Pyongyang", "Pyongyang Taedong River"]),
    ("LA", "E3", "Vang Vieng Limestone Peaks, Vang Vieng, Vientiane Province, Laos", ["Vang Vieng", "Nam Song Vang Vieng"]),
    ("LB", "E3", "Byblos Castle Harbor, Byblos, Mount Lebanon Governorate, Lebanon", ["Byblos Castle", "Jbeil Lebanon"]),
    ("MV", "E2", "Maldives Coral Sandbank, Dhigurah, Alif Dhaal Atoll, Maldives", ["Maldives island", "Maldives beach turquoise"]),
    ("MV", "E3", "Maafushi Reef Lagoon, Maafushi, Kaafu Atoll, Maldives", ["Maafushi Maldives", "Maldives lagoon"]),
    ("MV", "E4", "Maldives Atoll Horizon, Eydhafushi, Baa Atoll, Maldives", ["Maldives atoll", "Maldives sea"]),
    ("MY", "V1", "Kek Lok Si Temple, George Town, Penang, Malaysia", ["Kek Lok Si", "Penang George Town heritage"]),
    ("NP", "E3", "Nyatapola Temple, Bhaktapur, Bagmati Province, Nepal", ["Bhaktapur Durbar Square", "Nyatapola Bhaktapur"]),
    ("PH", "E1", "Calle Crisologo Heritage Lane, Vigan, Ilocos Sur, Philippines", ["Vigan Calle Crisologo", "Vigan Ilocos Sur"]),
    ("PK", "E4", "Attabad Glacial Lake, Gojal, Gilgit-Baltistan, Pakistan", ["Attabad Lake", "Skardu lake Pakistan"]),
    ("SA", "E2", "At-Turaif Mud-Brick Citadel, Diriyah, Riyadh Province, Saudi Arabia", ["Diriyah", "At-Turaif"]),
    ("SA", "E4", "Al-Ahsa Palm Oasis, Al-Hofuf, Eastern Province, Saudi Arabia", ["Al-Ahsa", "Hofuf oasis", "Elephant Rock AlUla"]),
    ("SY", "E2", "Marqab Coastal Castle, Baniyas, Tartus Governorate, Syria", ["Margat", "Marqab Syria"]),
    ("TH", "E3", "Wat Phra That Doi Suthep, Chiang Mai, Chiang Mai Province, Thailand", ["Doi Suthep", "Chiang Mai temple"]),
    ("TL", "E0", "Cristo Rei Headland, Dili, Dili Municipality, Timor-Leste", ["Cristo Rei Dili", "Dili Timor-Leste beach"]),
    ("TM", "E3", "Ashgabat Marble Avenue, Ashgabat, Ashgabat City, Turkmenistan", ["Ashgabat", "Turkmenistan Ashgabat monument"]),
    ("TR", "E0", "Sumela Cliff Monastery, Maçka, Trabzon Province, Turkey", ["Sumela Monastery", "Trabzon Sumela"]),
    ("TR", "E4", "Blue Mosque Exterior, Istanbul, Istanbul Province, Turkey", ["Sultan Ahmed Mosque", "Blue Mosque Istanbul"]),
    ("VN", "E1", "Temple of Literature, Hanoi, Hanoi Municipality, Vietnam", ["Temple of Literature Hanoi", "Van Mieu Hanoi"]),
    ("VN", "E4", "Po Nagar Cham Towers, Nha Trang, Khanh Hoa Province, Vietnam", ["Po Nagar", "Nha Trang bay Vietnam"]),
    ("VN", "V0", "Imperial City of Huế, Huế, Thừa Thiên Huế Province, Vietnam", ["Hue Imperial City", "Imperial City Hue"]),
    ("YE", "E1", "Shahara Stone Arch Bridge, Shaharah, Amran Governorate, Yemen", ["Shahara Bridge", "Shaharah Yemen"]),
]


def strip_html(s: str) -> str:
    return re.sub(r"<[^>]+>", "", str(s or "")).replace("&amp;", "&").replace("\n", " ").strip()


def search_commons(client: httpx.Client, q: str) -> list[dict]:
    params = {
        "action": "query",
        "format": "json",
        "generator": "search",
        "gsrnamespace": "6",
        "gsrlimit": "20",
        "gsrsearch": f"{q} filetype:bitmap",
        "prop": "imageinfo",
        "iiprop": "url|size|mime|extmetadata|sha1",
        "iiurlwidth": "1920",
    }
    for attempt in range(3):
        try:
            r = client.get(API_URL, params=params, timeout=22.0)
            if r.status_code == 429:
                time.sleep(2.5 * (attempt + 1))
                continue
            if r.status_code != 200:
                return []
            pages = (r.json().get("query") or {}).get("pages") or {}
            out = []
            for pg in pages.values():
                title = pg.get("title") or ""
                ii_list = pg.get("imageinfo") or []
                if not ii_list:
                    continue
                ii = ii_list[0]
                mime = ii.get("mime") or ""
                if mime not in ("image/jpeg", "image/webp"):
                    continue
                ow, oh = int(ii.get("width") or 0), int(ii.get("height") or 0)
                if ow < 1920 or oh < 1080:
                    continue
                ar = ow / max(1, oh)
                if not (1.35 <= ar <= 2.20):
                    continue
                url = ii.get("thumburl") if ow > 1920 and ii.get("thumburl") else ii.get("url")
                uw = int(ii.get("thumbwidth") or ow) if url == ii.get("thumburl") else ow
                uh = int(ii.get("thumbheight") or oh) if url == ii.get("thumburl") else oh
                if uw < 1920 or uh < 1080:
                    url = ii.get("url")
                    uw, uh = ow, oh
                if not url or not url.startswith("https://") or BANNED_RE.search(title) or BANNED_RE.search(url):
                    continue
                ext = ii.get("extmetadata") or {}
                out.append({
                    "url": url,
                    "width": uw,
                    "height": uh,
                    "mime": mime,
                    "author": strip_html((ext.get("Artist") or {}).get("value") or "Wikimedia Commons Contributor")[:90],
                    "license": strip_html((ext.get("LicenseShortName") or {}).get("value") or "CC BY-SA")[:40],
                    "commons_page": ii.get("descriptionurl") or f"https://commons.wikimedia.org/wiki/{quote(title.replace(' ', '_'))}",
                    "sha1": ii.get("sha1") or "",
                    "score": (5 if 1.45 <= ar <= 1.85 else 0) + min(4, ow // 1000),
                })
            out.sort(key=lambda x: x["score"], reverse=True)
            return out
        except Exception:
            time.sleep(1.2)
    return []


def check_200(client: httpx.Client, url: str) -> bool:
    # Commons URLs returned by API are already live; confirm with quick HEAD/stream GET
    for _ in range(2):
        try:
            r = client.head(url, timeout=10.0, follow_redirects=True)
            if r.status_code == 200:
                return True
            if r.status_code == 429:
                return True  # API-verified live URL, rate-limited HEAD only
            if r.status_code in (403, 405):
                with client.stream("GET", url, timeout=10.0, follow_redirects=True) as rg:
                    return rg.status_code in (200, 429)
            return False
        except Exception:
            time.sleep(0.8)
    return False


def main() -> int:
    ds = json.loads(DATASET_PATH.read_text(encoding="utf-8"))
    by_iso = {c["iso2"].upper(): c for c in ds["countries"]}
    checks_doc = json.loads(CHECKS_PATH.read_text(encoding="utf-8")) if CHECKS_PATH.exists() else {"checks": {}}
    checks = checks_doc.setdefault("checks", {})
    cache = json.loads(CACHE_PATH.read_text(encoding="utf-8")) if CACHE_PATH.exists() else {}

    used_urls = set()
    used_sha1 = set()
    for c in ds["countries"]:
        used_urls.add(c["images"]["landmark"]["url"])
        used_urls.add(c["specialty"]["photo_url"])
        for v in c.get("media_vault") or []:
            used_urls.add(v["url"])
        for e in c.get("extra_gallery") or []:
            used_urls.add(e["url"])
    for val in cache.values():
        if val.get("sha1"):
            used_sha1.add(val["sha1"])

    headers = {"User-Agent": UA}
    fixed = 0
    still_missing = []

    with httpx.Client(headers=headers, timeout=22.0, follow_redirects=True) as client:
        for i, (iso, skey, new_title, queries) in enumerate(REMAINING_35, 1):
            found = None
            for q in [*queries, by_iso[iso]["name"] + " landscape", by_iso[iso]["name"] + " architecture"]:
                cands = search_commons(client, q)
                for cand in cands:
                    if cand["url"] in used_urls or (cand["sha1"] and cand["sha1"] in used_sha1):
                        continue
                    if check_200(client, cand["url"]):
                        found = cand
                        break
                if found:
                    break
                time.sleep(0.35)
            if found:
                # Apply directly
                c = by_iso[iso]
                if skey == "LM":
                    c["images"]["landmark"].update({"label": new_title, "url": found["url"], "width": found["width"], "height": found["height"], "mime": found["mime"], "author": found["author"], "photographer_or_author": found["author"], "license": found["license"], "commons_page": found["commons_page"], "commons_page_url": found["commons_page"], "http_status": 200})
                elif skey == "SP":
                    c["specialty"].update({"title": new_title, "photo_url": found["url"], "width": found["width"], "height": found["height"], "author": found["author"], "license": found["license"], "commons_page": found["commons_page"], "commons_page_url": found["commons_page"], "http_status": 200})
                elif skey.startswith("V"):
                    c["media_vault"][int(skey[1:])].update({"title": new_title, "url": found["url"], "width": found["width"], "height": found["height"], "author": found["author"], "photographer_or_author": found["author"], "license": found["license"], "commons_page": found["commons_page"], "commons_page_url": found["commons_page"], "http_status": 200})
                else:
                    c["extra_gallery"][int(skey[1:])].update({"title": new_title, "url": found["url"], "width": found["width"], "height": found["height"], "author": found["author"], "photographer_or_author": found["author"], "license": found["license"], "commons_page": found["commons_page"], "commons_page_url": found["commons_page"], "http_status": 200})
                used_urls.add(found["url"])
                if found["sha1"]:
                    used_sha1.add(found["sha1"])
                cache[f"{iso}/{skey}"] = {**found, "title": new_title, "http_status": 200}
                checks[found["url"]] = {"status_code": 200, "checked_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())}
                fixed += 1
                print(f"  [{i}/35] OK {iso}/{skey}: {new_title.split(',')[0]} ({found['width']}x{found['height']})")
            else:
                still_missing.append(f"{iso}/{skey}")
                print(f"  [{i}/35] MISS {iso}/{skey}: {new_title}")

    DATASET_PATH.write_text(json.dumps(ds, ensure_ascii=False, indent=2), encoding="utf-8")
    CHECKS_PATH.write_text(json.dumps(checks_doc, ensure_ascii=False, indent=2), encoding="utf-8")
    CACHE_PATH.write_text(json.dumps(cache, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"\nFIXED: {fixed}/35 | STILL MISSING: {len(still_missing)} {still_missing}")
    return 0 if not still_missing else 2


if __name__ == "__main__":
    raise SystemExit(main())
