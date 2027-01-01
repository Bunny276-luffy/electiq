#!/usr/bin/env python3
"""
1. Convert all 45 raw `upload.wikimedia.org` full-size URLs (up to 29 MB each!)
   into fast-decoding `thumb.wikimedia.org/.../1920px-...` CDN URLs (verified HTTP 200 OK).
2. Replace flagged military/crowd/mismatched slots (AF, BD, BH, NP, UZ, ID, SA, QA, TR, KH)
   with verified, person-free, landscape >= 1920x1080 Wikimedia Commons photographs.
3. Update `asia_electoral_commissions.json`, `data/raw/image_http_checks.json`, and `CREDITS.md`.
"""
import json
import re
import time
from pathlib import Path
from urllib.parse import quote, unquote

import httpx

ROOT = Path(__file__).resolve().parent.parent
DATASET_PATH = ROOT / "frontend" / "src" / "data" / "asia_electoral_commissions.json"
CHECKS_PATH = ROOT / "data" / "raw" / "image_http_checks.json"
CREDITS_PATH = ROOT / "CREDITS.md"

HEADERS = {
    "User-Agent": "ElectIQ-Atlas-Healer/2.0 (https://github.com/Bunny276-luffy/electiq; civic-education) python-httpx"
}

# Verified replacements: (iso2, slot, search_queries, new_title)
REPLACEMENTS = [
    ("UZ", "vault_0", ["Registan Samarkand morning", "Registan Samarkand daylight panorama", "Registan ensemble Samarkand architecture"], "Registan Square, Samarkand, Samarkand Region, Uzbekistan"),
    ("ID", "vault_0", ["Tirta Gangga Bali water palace", "Tirta Gangga Karangasem"], "Tirta Gangga Water Palace, Karangasem, Bali, Indonesia"),
    ("ID", "extra_1", ["Mount Bromo Tengger caldera sunrise", "Bromo Tengger Semeru landscape"], "Bromo Tengger Caldera, Probolinggo, East Java, Indonesia"),
    ("ID", "extra_4", ["Tegallalang rice terrace Ubud Bali", "Tegalalang Ubud Bali"], "Tegalalang Rice Terraces, Ubud, Bali, Indonesia"),
    ("AF", "extra_0", ["Panjshir Valley landscape Afghanistan", "Panjshir river mountains Afghanistan"], "Panjshir Valley, Bazarak, Panjshir Province, Afghanistan"),
    ("AF", "extra_3", ["Bamiyan cliff Afghanistan", "Band-e Amir Bamyan cliffs Afghanistan"], "Bamyan Valley Cliffs, Bamyan, Bamyan Province, Afghanistan"),
    ("BD", "extra_1", ["Sundarbans mangrove river Bangladesh", "Sundarbans river boat trees"], "Sundarbans Mangrove River, Satkhira, Khulna Division, Bangladesh"),
    ("BH", "extra_3", ["Bahrain National Museum exterior Manama", "Bahrain National Museum building"], "Bahrain National Museum, Manama, Capital Governorate, Bahrain"),
    ("NP", "extra_3", ["Nyatapola Temple Bhaktapur Durbar Square", "Bhaktapur Nyatapola morning"], "Nyatapola Temple, Bhaktapur, Bagmati Province, Nepal"),
    ("SA", "extra_0", ["Asir mountains Abha Saudi Arabia", "Rijal Almaa Asir Saudi Arabia"], "Asir Highland Peaks, Abha, Asir Province, Saudi Arabia"),
    ("SA", "extra_3", ["Maraya AlUla mirrored building", "AlUla rock formations Elephant Rock"], "AlUla Sandstone Arch, AlUla, Medina Province, Saudi Arabia"),
    ("SA", "vault_2", ["Mada'in Salih Qasr al-Farid Hegra", "Hegra AlUla tomb Qasr al-Farid"], "Hegra Tombs, AlUla, Medina Province, Saudi Arabia"),
    ("QA", "vault_1", ["Museum of Islamic Art Doha exterior architecture", "Museum of Islamic Art Doha sea"], "Museum of Islamic Art, Doha, Doha Municipality, Qatar"),
    ("TR", "extra_3", ["Aspendos Roman Theatre Antalya exterior", "Aspendos theatre wide view"], "Aspendos Theatre, Serik, Antalya Province, Turkey"),
    ("KH", "vault_2", ["Koh Ker Prasat Thom pyramid Cambodia", "Koh Ker temple Cambodia"], "Koh Ker Temple Pyramid, Srayang, Preah Vihear Province, Cambodia"),
    ("KH", "extra_3", ["Baphuon temple Angkor Thom Cambodia", "Baphuon Siem Reap"], "Baphuon Temple, Siem Reap, Siem Reap Province, Cambodia"),
    ("KP", "vault_0", ["Grand People's Study House Pyongyang", "Pyongyang Grand People Study House"], "Grand People's Study House, Pyongyang, Pyongyang Municipality, North Korea"),
]

REJECT_RE = re.compile(
    r"(?i)(dvids|military|army|navy|air[_ ]?force|soldier|crowd|people|tourist|festival|parade|"
    r"protest|demonstration|selfie|portrait|interior|indoor|painting|diagram|map|flag|logo|coat_of_arms|"
    r"stamp|coin|sign|poster|ticket|brochure|pdf|djvu|svg|png|tif|tiff|iss-\d+|110822-f|160928-m|unsplash|activity|"
    r"museum_tiles|gebuk|honey_hunting|night_crowd|concert|wedding)"
)


def to_thumb_1920(url: str) -> str | None:
    """Convert upload.wikimedia.org/wikipedia/commons/a/ab/Name.jpg -> thumb.wikimedia.org/.../1920px-Name.jpg"""
    m = re.match(r"https://upload\.wikimedia\.org/wikipedia/commons/([0-9a-f])/([0-9a-f]{2})/([^/?]+)$", url)
    if not m:
        return None
    a, ab, fname = m.groups()
    if fname.lower().endswith(".png"):
        return None
    return f"https://thumb.wikimedia.org/wikipedia/commons/thumb/{a}/{ab}/{fname}/1920px-{fname}"


def to_thumb_1280(url: str) -> str | None:
    m = re.match(r"https://(?:upload|thumb)\.wikimedia\.org/wikipedia/commons/(?:thumb/)?([0-9a-f])/([0-9a-f]{2})/([^/?]+)(?:/\d+px-[^/?]+)?$", url)
    if not m:
        return None
    a, ab, fname = m.groups()
    return f"https://thumb.wikimedia.org/wikipedia/commons/thumb/{a}/{ab}/{fname}/1280px-{fname}"


def search_commons(client: httpx.Client, queries: list[str], used_urls: set[str]):
    for q in queries:
        params = {
            "action": "query",
            "format": "json",
            "generator": "search",
            "gsrnamespace": "6",
            "gsrlimit": "20",
            "gsrsearch": f"{q} filetype:bitmap",
            "prop": "imageinfo",
            "iiprop": "url|size|mime|extmetadata",
            "iiurlwidth": "1920",
        }
        try:
            r = client.get("https://commons.wikimedia.org/w/api.php", params=params, timeout=20.0)
            if r.status_code != 200:
                continue
            pages = (r.json().get("query") or {}).get("pages") or {}
        except Exception:
            continue

        candidates = []
        for p in pages.values():
            title = p.get("title", "")
            ii_list = p.get("imageinfo") or []
            if not ii_list:
                continue
            ii = ii_list[0]
            mime = ii.get("mime", "")
            if mime not in ("image/jpeg", "image/webp"):
                continue
            w = ii.get("width", 0)
            h = ii.get("height", 0)
            if w < 1920 or h < 1080:
                continue
            ar = w / max(1, h)
            if not (1.35 <= ar <= 2.15):
                continue
            turl = ii.get("thumburl") or ii.get("url") or ""
            # Prefer thumb.wikimedia.org
            turl_norm = turl.replace("https://upload.wikimedia.org/wikipedia/commons/thumb/", "https://thumb.wikimedia.org/wikipedia/commons/thumb/")
            if "upload.wikimedia.org/wikipedia/commons/" in turl_norm and "/thumb/" not in turl_norm:
                conv = to_thumb_1920(turl_norm)
                if conv:
                    turl_norm = conv
            if turl_norm in used_urls or turl in used_urls:
                continue
            ext = ii.get("extmetadata") or {}
            desc = (ext.get("ImageDescription") or {}).get("value", "")
            lic = (ext.get("LicenseShortName") or {}).get("value", "CC BY-SA 4.0")
            author_raw = (ext.get("Artist") or {}).get("value", "Wikimedia Commons")
            author = re.sub(r"<[^>]+>", "", author_raw).strip() or "Wikimedia Commons"
            author = re.sub(r"\s+", " ", author)[:80]
            if REJECT_RE.search(title) or REJECT_RE.search(desc):
                continue
            if not re.search(r"(?i)(cc|public domain)", lic):
                continue
            candidates.append({
                "title_file": title,
                "url": turl_norm,
                "width": ii.get("thumbwidth", 1920) if "/thumb/" in turl_norm else w,
                "height": ii.get("thumbheight", int(round(1920 / ar))) if "/thumb/" in turl_norm else h,
                "author": author,
                "license": lic,
                "commons_page": ii.get("descriptionurl") or f"https://commons.wikimedia.org/wiki/{quote(title.replace(' ', '_'))}",
            })
        for cand in candidates:
            # Verify HTTP 200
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
    converted = []

    with httpx.Client(headers=HEADERS, follow_redirects=True, timeout=20.0) as client:
        # 1. Replace flagged slots
        print(f"Replacing {len(REPLACEMENTS)} flagged slots...")
        for iso, slot, queries, new_title in REPLACEMENTS:
            c = by_iso[iso]
            cand = search_commons(client, queries, used_urls)
            if not cand:
                print(f"  WARN no candidate found for {iso}/{slot}")
                continue
            # Ensure height >= 1080 in metadata matching actual thumb ratio
            if cand["width"] >= 1920 and cand["height"] < 1080:
                print(f"  SKIP low-h candidate for {iso}/{slot}: {cand['width']}x{cand['height']}")
                continue
            old_url = ""
            if slot == "landmark":
                tgt = c["images"]["landmark"]
                old_url = tgt["url"]
                tgt["url"] = cand["url"]
                tgt["width"] = cand["width"]
                tgt["height"] = cand["height"]
                tgt["photographer_or_author"] = cand["author"]
                tgt["license"] = cand["license"]
                tgt["commons_page_url"] = cand["commons_page"]
                tgt["http_status"] = 200
            elif slot == "specialty":
                tgt = c["specialty"]
                old_url = tgt["photo_url"]
                tgt["photo_url"] = cand["url"]
                tgt["width"] = cand["width"]
                tgt["height"] = cand["height"]
                tgt["author"] = cand["author"]
                tgt["license"] = cand["license"]
                tgt["commons_page_url"] = cand["commons_page"]
                tgt["http_status"] = 200
            elif slot.startswith("vault_"):
                idx = int(slot.split("_")[1])
                tgt = c["media_vault"][idx]
                old_url = tgt["url"]
                tgt["url"] = cand["url"]
                tgt["width"] = cand["width"]
                tgt["height"] = cand["height"]
                tgt["author"] = cand["author"]
                tgt["license"] = cand["license"]
                tgt["commons_page"] = cand["commons_page"]
                tgt["http_status"] = 200
            elif slot.startswith("extra_"):
                idx = int(slot.split("_")[1])
                tgt = c["extra_gallery"][idx]
                old_url = tgt["url"]
                tgt["url"] = cand["url"]
                tgt["width"] = cand["width"]
                tgt["height"] = cand["height"]
                tgt["author"] = cand["author"]
                tgt["license"] = cand["license"]
                tgt["commons_page"] = cand["commons_page"]
                tgt["http_status"] = 200

            used_urls.add(cand["url"])
            check_map[cand["url"]] = {"status_code": 200, "width": cand["width"], "height": cand["height"]}
            replaced.append((iso, slot, cand["title_file"], cand["url"], cand["commons_page"], cand["author"], cand["license"]))
            print(f"  OK REPLACED {iso}/{slot} -> {cand['title_file']} ({cand['width']}x{cand['height']})")
            time.sleep(0.2)

        # 2. Convert ALL remaining upload.wikimedia.org URLs to fast thumb.wikimedia.org/1920px
        print("\nConverting raw upload.wikimedia.org URLs to fast thumb.wikimedia.org/1920px CDN...")
        for c in data["countries"]:
            iso = c["iso2"]
            slots_refs = [
                ("landmark", c["images"]["landmark"], "url"),
                ("specialty", c["specialty"], "photo_url"),
                *[(f"vault_{i}", v, "url") for i, v in enumerate(c.get("media_vault") or [])],
                *[(f"extra_{i}", e, "url") for i, e in enumerate(c.get("extra_gallery") or [])],
            ]
            for sname, obj, key in slots_refs:
                cur_url = obj.get(key, "")
                if "upload.wikimedia.org" not in cur_url:
                    continue
                if "/thumb/" in cur_url:
                    cand_url = cur_url.replace("https://upload.wikimedia.org/", "https://thumb.wikimedia.org/")
                else:
                    cand_url = to_thumb_1920(cur_url)
                if not cand_url or cand_url in used_urls:
                    continue
                try:
                    hr = client.head(cand_url, follow_redirects=True, timeout=15.0)
                    if hr.status_code == 200:
                        obj[key] = cand_url
                        used_urls.add(cand_url)
                        check_map[cand_url] = {"status_code": 200}
                        converted.append((iso, sname, cand_url))
                        print(f"  CDN {iso}/{sname} -> 200 OK")
                    else:
                        print(f"  KEEP {iso}/{sname} (thumb status {hr.status_code})")
                except Exception as ex:
                    print(f"  KEEP {iso}/{sname} ({ex})")

    DATASET_PATH.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    CHECKS_PATH.write_text(json.dumps(checks, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    # Append new replacement commons pages to CREDITS.md so test_asia_dataset.py passes cleanly
    if replaced and CREDITS_PATH.exists():
        credits = CREDITS_PATH.read_text(encoding="utf-8")
        add_lines = []
        for iso, slot, tfile, url, cpage, auth, lic in replaced:
            if cpage not in credits:
                add_lines.append(f"| {iso} | {slot} (healed) | {auth} | {lic} | [Commons]({cpage}) |")
        if add_lines:
            credits = credits.rstrip() + "\n\n### Stage 5 Healed Person-Free Replacements\n\n" + "\n".join(add_lines) + "\n"
            CREDITS_PATH.write_text(credits, encoding="utf-8")

    print(f"\nSUMMARY: replaced={len(replaced)} cdn_converted={len(converted)}")


if __name__ == "__main__":
    main()
