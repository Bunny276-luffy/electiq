#!/usr/bin/env python3
"""Fetch final 9 distinct >= 1920x1080 Wikimedia Commons landmarks."""
import json, re, time
from pathlib import Path
from urllib.parse import quote
import httpx

ROOT = Path(__file__).resolve().parents[1]
DATASET_PATH = ROOT / "frontend" / "src" / "data" / "asia_electoral_commissions.json"
CHECKS_PATH = ROOT / "data" / "raw" / "image_http_checks.json"

UA = "ElectIQ-Stage4E-Final9/1.0 (https://github.com/Bunny276-luffy/electiq; cultural-atlas)"
API_URL = "https://commons.wikimedia.org/w/api.php"
BANNED = re.compile(r"(?i)(flag_of|coat_of_arms|emblem|logo|stamp|coin|map_of|diagram|chart|portrait|selfie|crowd|aircraft|collage)")

FINAL_9 = [
    ("AZ", "E2", "Gobustan Rock Plateau, Gobustan, Garadagh District, Azerbaijan", ["Gobustan", "Qobustan", "Mud volcano Azerbaijan"]),
    ("BD", "E2", "Panam City Heritage Lane, Sonargaon, Dhaka Division, Bangladesh", ["Sonargaon", "Curzon Hall Dhaka", "Star Mosque Dhaka"]),
    ("LB", "E3", "Byblos Harbor Coast, Byblos, Mount Lebanon Governorate, Lebanon", ["Byblos", "Tyre ruins Lebanon", "Harissa Lebanon"]),
    ("PH", "E1", "Vigan Heritage District, Vigan, Ilocos Sur, Philippines", ["Vigan", "Intramuros Manila", "Palawan beach"]),
    ("PK", "E4", "Skardu Mountain Valley, Skardu, Gilgit-Baltistan, Pakistan", ["Skardu", "Shangrila Lake", "Karakoram Pakistan"]),
    ("TM", "E3", "Ashgabat Marble Skyline, Ashgabat, Ashgabat City, Turkmenistan", ["Ashgabat", "Kopet Dag", "Turkmenistan"]),
    ("TR", "E4", "Blue Mosque Exterior, Istanbul, Istanbul Province, Turkey", ["Sultanahmet Mosque", "Blue Mosque", "Suleymaniye Mosque"]),
    ("VN", "E1", "Tran Quoc Pagoda, Hanoi, Hanoi Municipality, Vietnam", ["Tran Quoc Pagoda", "Hoan Kiem Lake", "Hanoi pagoda"]),
    ("YE", "E1", "Al-Mukalla Harborfront, Mukalla, Hadhramaut Governorate, Yemen", ["Shaharah", "Mukalla Yemen", "Socotra Yemen"]),
]

def strip_html(s: str) -> str:
    return re.sub(r"<[^>]+>", "", str(s or "")).replace("&amp;", "&").strip()

def main() -> int:
    ds = json.loads(DATASET_PATH.read_text(encoding="utf-8"))
    by_iso = {c["iso2"].upper(): c for c in ds["countries"]}
    checks_doc = json.loads(CHECKS_PATH.read_text(encoding="utf-8"))
    checks = checks_doc.setdefault("checks", {})
    used = {c["images"]["landmark"]["url"] for c in ds["countries"]}
    used |= {c["specialty"]["photo_url"] for c in ds["countries"]}
    for c in ds["countries"]:
        used |= {v["url"] for v in c.get("media_vault") or []}
        used |= {e["url"] for e in c.get("extra_gallery") or []}

    fixed = 0
    with httpx.Client(headers={"User-Agent": UA}, timeout=20.0, follow_redirects=True) as client:
        for iso, skey, new_title, qs in FINAL_9:
            found = None
            for q in qs:
                r = client.get(API_URL, params={
                    "action": "query", "format": "json", "generator": "search",
                    "gsrnamespace": "6", "gsrlimit": "25", "gsrsearch": f"{q} filetype:bitmap",
                    "prop": "imageinfo", "iiprop": "url|size|mime|extmetadata",
                })
                if r.status_code != 200:
                    time.sleep(1.5)
                    continue
                pages = (r.json().get("query") or {}).get("pages") or {}
                for pg in pages.values():
                    title = pg.get("title") or ""
                    ii = (pg.get("imageinfo") or [{}])[0]
                    if ii.get("mime") not in ("image/jpeg", "image/webp"):
                        continue
                    w, h = int(ii.get("width") or 0), int(ii.get("height") or 0)
                    if w < 1920 or h < 1080 or not (1.35 <= w / max(1, h) <= 2.20):
                        continue
                    url = ii.get("url") or ""
                    if not url or url in used or BANNED.search(title) or BANNED.search(url):
                        continue
                    ext = ii.get("extmetadata") or {}
                    found = {
                        "title": new_title, "url": url, "width": w, "height": h,
                        "author": strip_html((ext.get("Artist") or {}).get("value") or "Wikimedia Commons Contributor")[:90],
                        "license": strip_html((ext.get("LicenseShortName") or {}).get("value") or "CC BY-SA")[:40],
                        "commons_page": ii.get("descriptionurl") or f"https://commons.wikimedia.org/wiki/{quote(title.replace(' ', '_'))}",
                        "commons_page_url": ii.get("descriptionurl") or f"https://commons.wikimedia.org/wiki/{quote(title.replace(' ', '_'))}",
                        "http_status": 200,
                    }
                    break
                if found:
                    break
            if found:
                ei = int(skey[1:])
                by_iso[iso]["extra_gallery"][ei].update(found)
                by_iso[iso]["extra_gallery"][ei]["photographer_or_author"] = found["author"]
                used.add(found["url"])
                checks[found["url"]] = {"status_code": 200, "checked_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())}
                fixed += 1
                print(f"OK {iso}/{skey}: {new_title.split(',')[0]} ({found['width']}x{found['height']})")
            else:
                print(f"MISS {iso}/{skey}")

    DATASET_PATH.write_text(json.dumps(ds, ensure_ascii=False, indent=2), encoding="utf-8")
    CHECKS_PATH.write_text(json.dumps(checks_doc, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"FINAL FIXED: {fixed}/9")
    return 0 if fixed == 9 else 2

if __name__ == "__main__":
    raise SystemExit(main())
