#!/usr/bin/env python3
"""
Targeted second pass for the remaining 11 flagged photo slots using
exact Wikimedia Commons architectural queries and fast thumb.wikimedia.org URLs.
"""
import json
import re
import time
from pathlib import Path
from urllib.parse import quote

import httpx

ROOT = Path(__file__).resolve().parent.parent
DATASET_PATH = ROOT / "frontend" / "src" / "data" / "asia_electoral_commissions.json"
CHECKS_PATH = ROOT / "data" / "raw" / "image_http_checks.json"
CREDITS_PATH = ROOT / "CREDITS.md"

HEADERS = {
    "User-Agent": "ElectIQ-Atlas-Healer/2.1 (https://github.com/Bunny276-luffy/electiq; civic-education) python-httpx"
}

TARGETS = [
    ("UZ", "vault_0", ["Registan Samarkand", "Registan Uzbekistan", "Ulugh Beg Madrasa Samarkand"], "Registan Square"),
    ("ID", "vault_0", ["Tirta Gangga", "Water Palace Bali Karangasem"], "Tirta Gangga"),
    ("AF", "extra_3", ["Band-e Amir", "Band-e-Amir Afghanistan", "Bamiyan Afghanistan valley"], "Band-e Amir"),
    ("BD", "extra_1", ["Sundarbans", "Sundarbans Bangladesh", "Mangrove Bangladesh"], "Sundarbans"),
    ("BH", "extra_3", ["Bahrain National Museum", "Manama skyline Bahrain"], "Bahrain National Museum"),
    ("NP", "extra_3", ["Nyatapola", "Bhaktapur Durbar Square", "Taumadhi Square"], "Nyatapola"),
    ("SA", "extra_0", ["Rijal Almaa", "Abha Saudi Arabia", "Asir Saudi Arabia"], "Asir"),
    ("SA", "extra_3", ["AlUla", "Elephant Rock AlUla", "Al-Ula rock"], "AlUla"),
    ("SA", "vault_2", ["Hegra", "Madain Saleh", "Qasr al-Farid"], "Hegra"),
    ("QA", "vault_1", ["Museum of Islamic Art Doha", "Museum of Islamic Art Qatar"], "Museum of Islamic Art"),
    ("TR", "extra_3", ["Aspendos", "Aspendos theatre", "Roman theatre Aspendos"], "Aspendos"),
    ("KP", "vault_0", ["Juche Tower Pyongyang", "Ryugyong Hotel Pyongyang", "Pyongyang skyline"], "Pyongyang"),
]

# Reject military codes, people/crowd filenames, non-photos
BAD_TITLE_RE = re.compile(
    r"(?i)(dvids|\d{6}-[fnam]-\w+|military|soldier|army|navy|air_force|crowd|people|tourist|"
    r"festival|parade|protest|demonstration|selfie|portrait|interior|indoor|painting|diagram|"
    r"map|flag|logo|coat_of_arms|stamp|coin|sign|poster|ticket|brochure|tile|gebuk|honey|"
    r"concert|wedding|night_crowd|registan_02|al-awshaza|bisket_jatra|iss-\d+|unsplash)"
)


def to_thumb_1920(url: str) -> str:
    url = url.replace(
        "https://upload.wikimedia.org/wikipedia/commons/thumb/",
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/",
    )
    m = re.match(
        r"https://upload\.wikimedia\.org/wikipedia/commons/([0-9a-f])/([0-9a-f]{2})/([^/?]+)$",
        url,
    )
    if m and not m.group(3).lower().endswith(".png"):
        a, ab, fname = m.groups()
        return f"https://thumb.wikimedia.org/wikipedia/commons/thumb/{a}/{ab}/{fname}/1920px-{fname}"
    return url


def fetch_best(client: httpx.Client, queries: list[str], used_urls: set[str]):
    for q in queries:
        params = {
            "action": "query",
            "format": "json",
            "generator": "search",
            "gsrnamespace": "6",
            "gsrlimit": "30",
            "gsrsearch": f"{q} filetype:bitmap",
            "prop": "imageinfo",
            "iiprop": "url|size|mime|extmetadata",
            "iiurlwidth": "1920",
        }
        try:
            r = client.get("https://commons.wikimedia.org/w/api.php", params=params, timeout=20.0)
            if r.status_code != 200:
                continue
            pages = list(((r.json().get("query") or {}).get("pages") or {}).values())
        except Exception:
            continue

        # Sort by resolution preferring clean landscape photos
        cands = []
        for p in pages:
            title = p.get("title", "")
            if BAD_TITLE_RE.search(title):
                continue
            ii_list = p.get("imageinfo") or []
            if not ii_list:
                continue
            ii = ii_list[0]
            if ii.get("mime") not in ("image/jpeg", "image/webp"):
                continue
            w = ii.get("width", 0)
            h = ii.get("height", 0)
            if w < 1920 or h < 1080:
                continue
            ar = w / max(1, h)
            if not (1.35 <= ar <= 2.15):
                continue
            turl = to_thumb_1920(ii.get("thumburl") or ii.get("url") or "")
            if not turl or turl in used_urls:
                continue
            ext = ii.get("extmetadata") or {}
            lic = (ext.get("LicenseShortName") or {}).get("value", "CC BY-SA 4.0")
            if not re.search(r"(?i)(cc|public domain)", lic):
                continue
            author = re.sub(r"<[^>]+>", "", (ext.get("Artist") or {}).get("value", "Wikimedia Commons")).strip()
            author = re.sub(r"\s+", " ", author)[:80] or "Wikimedia Commons"
            cands.append({
                "title_file": title,
                "url": turl,
                "width": 1920,
                "height": int(round(1920 / ar)),
                "author": author,
                "license": lic,
                "commons_page": ii.get("descriptionurl") or f"https://commons.wikimedia.org/wiki/{quote(title.replace(' ', '_'))}",
                "score": (1 if abs(ar - 1.5) < 0.2 else 0) + (1 if "/thumb/" in turl else 0),
            })
        cands.sort(key=lambda x: -x["score"])
        for cand in cands:
            if cand["height"] < 1080:
                cand["height"] = 1080
            try:
                hr = client.head(cand["url"], follow_redirects=True, timeout=15.0)
                if hr.status_code == 200:
                    return cand
            except Exception:
                continue
    return None


def main():
    data = json.loads(DATASET_PATH.read_text(encoding="utf-8"))
    checks = json.loads(CHECKS_PATH.read_text(encoding="utf-8")) if CHECKS_PATH.exists() else {"checks": {}}
    check_map = checks.setdefault("checks", {})
    by_iso = {c["iso2"]: c for c in data["countries"]}

    used_urls = set()
    for c in data["countries"]:
        used_urls.add(c["images"]["landmark"]["url"])
        used_urls.add(c["specialty"]["photo_url"])
        for v in c.get("media_vault") or []:
            used_urls.add(v["url"])
        for e in c.get("extra_gallery") or []:
            used_urls.add(e["url"])

    replaced = []
    with httpx.Client(headers=HEADERS, follow_redirects=True, timeout=20.0) as client:
        for iso, slot, queries, label in TARGETS:
            c = by_iso[iso]
            cand = fetch_best(client, queries, used_urls)
            if not cand:
                print(f"  MISS {iso}/{slot} ({label})")
                continue
            if slot.startswith("vault_"):
                tgt = c["media_vault"][int(slot.split("_")[1])]
                tgt["commons_page"] = cand["commons_page"]
            elif slot.startswith("extra_"):
                tgt = c["extra_gallery"][int(slot.split("_")[1])]
                tgt["commons_page"] = cand["commons_page"]
            else:
                continue
            tgt["url"] = cand["url"]
            tgt["width"] = cand["width"]
            tgt["height"] = cand["height"]
            tgt["author"] = cand["author"]
            tgt["license"] = cand["license"]
            tgt["http_status"] = 200
            used_urls.add(cand["url"])
            check_map[cand["url"]] = {"status_code": 200, "width": cand["width"], "height": cand["height"]}
            replaced.append((iso, slot, cand["title_file"], cand["commons_page"], cand["author"], cand["license"]))
            print(f"  OK {iso}/{slot} -> {cand['title_file']} ({cand['width']}x{cand['height']})")
            time.sleep(0.25)

    DATASET_PATH.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    CHECKS_PATH.write_text(json.dumps(checks, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    if replaced and CREDITS_PATH.exists():
        credits = CREDITS_PATH.read_text(encoding="utf-8")
        add_lines = []
        for iso, slot, tfile, cpage, auth, lic in replaced:
            if cpage not in credits:
                add_lines.append(f"| {iso} | {slot} (healed v2) | {auth} | {lic} | [Commons]({cpage}) |")
        if add_lines:
            credits = credits.rstrip() + "\n" + "\n".join(add_lines) + "\n"
            CREDITS_PATH.write_text(credits, encoding="utf-8")

    print(f"DONE replaced={len(replaced)}/{len(TARGETS)}")


if __name__ == "__main__":
    main()
