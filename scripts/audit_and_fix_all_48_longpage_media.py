#!/usr/bin/env python3
"""
ASIATICA // 48 — Complete Long-Page Media Audit & Deduplication Script
(scripts/audit_and_fix_all_48_longpage_media.py)

1. Syncs stale photoTitle/placeName/siteName drift in asiaCulturalPortals48.json against
   the authoritative asia_electoral_commissions.json 10-photo pool.
2. Replaces duplicate base-landmark slots & flagged crowd photos (e.g. AZ Shirvanshahs dup,
   IN Hampi stone chariot w/ people behind elephant, KR triple Bulguksa, KZ/LA/BD/BN/CN/IR/
   JO/MV/MY/NP/PH/PS dups) in asia_electoral_commissions.json with fresh, unique, HTTP 200 OK
   >= 1920x1080 (1.32 <= AR <= 2.20) Wikimedia Commons JPEGs with 4-part titles.
3. Replaces all colliding capitalPhoto entries (41/48) so every capitalPhoto URL is distinct
   from the country's 10 pool photos (Hero/Destinations/Heritage), festivals, and cuisines.
4. Replaces all duplicate/colliding festival photos (ID, JO, KG, LA, PS, QA, TM, VN) and
   updates data/raw/image_http_checks.json.
5. Writes a concise audit summary to .cache_tmp/longpage_media_audit.json.
"""
from __future__ import annotations

import html
import json
import re
import time
from collections import defaultdict
from pathlib import Path
from typing import Any

import requests

ROOT = Path(__file__).resolve().parent.parent
EC_PATH = ROOT / "frontend" / "src" / "data" / "asia_electoral_commissions.json"
PORTALS_PATH = ROOT / "frontend" / "src" / "data" / "asiaCulturalPortals48.json"
CHECKS_PATH = ROOT / "data" / "raw" / "image_http_checks.json"
REPORT_PATH = ROOT / ".cache_tmp" / "longpage_media_audit.json"

API = "https://commons.wikimedia.org/w/api.php"
HEADERS = {
    "User-Agent": "Asiatica48CulturalAtlas/2.1 (https://commons.wikimedia.org; educational atlas audit)",
}

ALLOW_LIC_RE = re.compile(r"(?i)(cc0|public\s*domain|pdm|cc[\s-]by(?:\s*sa)?|creative\s+commons)")
REJECT_TITLE_RE = re.compile(
    r"(?i)(flag_of|coat_of_arms|emblem|seal|logo|stamp|map_of|locator|diagram|chart|plan|"
    r"blueprint|drawing|painting|engraving|illustration|manuscript|coin|banknote|poster|"
    r"billboard|signboard|plaque|portrait|selfie|crowd|protest|rally|funeral|wedding|"
    r"tourist|people|person|man_|woman_|child|soldier|guard|police|politician|president|"
    r"minister|speech|conference|ceremony|election|animal|tiger|leopard|panda|eagle|"
    r"elephant|lion|horse|dog|cat|bird|monkey|snake|cow|goat|sheep|camel|fauna|wildlife|"
    r"interior|ceiling|doorway|window|roof_detail|detail|close[-_ ]?up|collage|montage|"
    r"construction|scaffolding|ruined_wall|museum_sign|ticket|menu|food|dish|plate|sportswear|"
    r"skiing|airport|highway|traffic|car_|bus_|truck|logo|icon|svg)"
)
RAW_JUNK_RE = re.compile(
    r"(?i)(\bimg[_\s-]?\d+\b|\bdsc[f_]?\d*\b|\bpxl[_\s-]?\d+\b|\bcf\d{5,}\b|_|\(\d{4,}\)|\.(?:jpe?g|png|webp)$)"
)
HTML_TAG_RE = re.compile(r"<[^>]+>")

# Targeted replacements for duplicate base landmarks + IN Hampi crowd photo (in core 480 pool)
# tuple: (iso, slot_key, query_list, exact_4part_title, description)
CORE_POOL_FIXES: list[tuple[str, str, list[str], str, str]] = [
    ("AZ", "V0", ["Heydar Aliyev Center Baku exterior", "Maiden Tower Baku Azerbaijan"], "Heydar Aliyev Center, Baku, Baku City, Azerbaijan", "Sweeping fluid white architectural curves of Baku's contemporary cultural landmark set across landscaped terraces."),
    ("BD", "E0", ["Jatiya Sangsad Bhaban Dhaka Bangladesh", "National Parliament House Bangladesh"], "Jatiya Sangsad Bhaban, Dhaka, Dhaka Division, Bangladesh", "Monumental concrete and water-court geometry of Bangladesh's iconic modernist parliament complex in Dhaka."),
    ("BN", "V1", ["Jerudong Beach Brunei sunset", "Meragang Beach Brunei coast", "Tamu Kianggeh Bandar Seri Begawan"], "Jerudong Coastline, Bandar Seri Begawan, Brunei-Muara District, Brunei", "Quiet South China Sea shoreline and coastal palms north of Brunei's capital."),
    ("CN", "V0", ["Li River Guilin karst mountains", "Guilin Yangshuo river China"], "Li River Karst Peaks, Guilin, Guangxi Region, China", "Misty limestone karst peaks mirrored along the tranquil winding waters of the Li River."),
    ("IN", "V0", ["Kailasa Temple Ellora Caves", "Brihadeeswarar temple Thanjavur", "Sun Temple Konark Odisha architecture"], "Kailasa Temple at Ellora, Verul, Maharashtra, India", "Monolithic basalt temple carved top-down from a single Deccan cliff face within the UNESCO-listed Ellora complex."),
    ("IR", "V1", ["Eram Garden Shiraz Iran", "Golestan Palace Tehran Iran"], "Eram Garden Pavilion, Shiraz, Fars Province, Iran", "Historic Persian charbagh botanical garden crowned by a tiled Qajar pavilion in Shiraz."),
    ("JO", "V1", ["Karak Castle Jordan", "Shobak Castle Jordan"], "Karak Castle Fortress, Al-Karak, Karak Governorate, Jordan", "Hilltop Crusader stone fortress commanding panoramic views over the Dead Sea rift valley."),
    ("KR", "LM", ["Namhansanseong fortress Korea", "Haeinsa temple Korea", "Andong Hahoe Folk Village"], "Namhansanseong Fortress Walls, Gwangju, Gyeonggi Province, South Korea", "Stone mountain fortifications curving along forested ridges south of Seoul."),
    ("KR", "V0", ["Jongmyo Shrine Seoul Korea", "Beopjusa temple Korea"], "Jongmyo Royal Shrine, Seoul, Seoul Metropolitan City, South Korea", "Serene Joseon-dynasty Confucian timber shrine framed by courtyards and ancient pines in Seoul."),
    ("KZ", "SP", ["Lake Kaindy Kazakhstan", "Borovoe Burabay Kazakhstan"], "Lake Kaindy Forest, Saty, Almaty Region, Kazakhstan", "Turquoise alpine lake in the Tian Shan pierced by submerged spruce trunks."),
    ("KZ", "V1", ["Burabay Lake Kazakhstan", "Medeu Almaty mountains Kazakhstan"], "Burabay Alpine Lake, Burabay, Akmola Region, Kazakhstan", "Granite cliffs and pine forests encircling northern Kazakhstan's clear steppe lake."),
    ("LA", "SP", ["Tad Fane waterfall Laos", "Bolaven Plateau waterfall Laos"], "Tad Fane Twin Falls, Paksong, Champasak Province, Laos", "Twin rainforest waterfalls plunging into a deep verdant gorge across the Bolaven Plateau."),
    ("LA", "V2", ["Mekong River Luang Prabang sunset", "Mekong river Laos mountains"], "Mekong River Bend, Luang Prabang, Luang Prabang Province, Laos", "Broad golden sweep of the Mekong River framed by forested hills in northern Laos."),
    ("MV", "V0", ["Addu Atoll Maldives beach", "Thulusdhoo Maldives lagoon", "Dharavandhoo Maldives"], "Addu Atoll Lagoon, Hithadhoo, Addu City, Maldives", "Crystal turquoise Indian Ocean lagoon encircling southern coral islands in the Maldives."),
    ("MY", "SP", ["Kellie's Castle Perak Malaysia", "Kek Lok Si Temple Penang Malaysia"], "Kellie's Castle Estate, Batu Gajah, Perak, Malaysia", "Red-brick Moorish-revival hillside mansion framed by tropical palms in Perak."),
    ("NP", "SP", ["Bhaktapur Durbar Square Nepal", "Phewa Lake Pokhara Nepal"], "Bhaktapur Durbar Square, Bhaktapur, Bagmati Province, Nepal", "Tiered Newar pagoda temples and carved brick courtyards in the Kathmandu Valley."),
    ("PH", "V1", ["Banaue Rice Terraces Ifugao Philippines", "Batad rice terraces Philippines"], "Banaue Rice Terraces, Banaue, Ifugao, Philippines", "Centuries-old hand-carved mountain rice amphitheaters stepping across the Cordillera highlands."),
    ("PS", "V0", ["Hisham's Palace Jericho mosaic", "Sabastia Roman columns Palestine", "Wadi Qelt desert"], "Ein Sultan Oasis, Jericho, Jericho Governorate, Palestine", "Lush spring-fed oasis and palm groves bordering the ancient terraces of Jericho."),
]

# Duplicate / bad festival photo replacements: (iso, fest_index, queries, credit_fallback_label)
FESTIVAL_FIXES: list[tuple[str, int, list[str]]] = [
    ("ID", 0, ["Ogoh-ogoh Bali Nyepi", "Bali temple ceremony lanterns", "Balinese temple offering"]),
    ("ID", 1, ["Waisak Borobudur lanterns", "Borobudur sunrise temple Indonesia"]),
    ("JO", 0, ["Jerash Roman ruins theater Jordan", "Jerash South Theater Jordan"]),
    ("JO", 2, ["Amman Rainbow Street evening", "Amman city lights Jordan"]),
    ("KG", 0, ["Issyk-Kul yurt Kyrgyzstan", "Kyrgyz traditional yurt mountains"]),
    ("KG", 1, ["Nowruz Bishkek Kyrgyzstan", "Ala-Too Square Bishkek spring"]),
    ("KG", 2, ["Shyrdak Kyrgyz carpet", "Kyrgyz felt carpet craft"]),
    ("LA", 0, ["Luang Prabang temple golden", "Wat Mai Luang Prabang"]),
    ("LA", 2, ["Luang Prabang night lanterns Mekong", "Boun Ok Phansa Laos boats"]),
    ("PS", 0, ["Olive trees West Bank harvest", "Palestinian olive grove hills"]),
    ("PS", 2, ["Sebastia ancient ruins West Bank", "Ramallah hills olive landscape"]),
    ("QA", 2, ["Katara Cultural Village Doha", "Souq Waqif Doha night"]),
    ("TM", 1, ["Ashgabat monument fountain spring", "Turkmenistan spring flowers"]),
    ("TM", 2, ["Ashgabat white marble architecture", "Independence Monument Ashgabat"]),
    ("VN", 0, ["Hanoi Hoan Kiem Tet flowers", "Hoan Kiem Lake Hanoi night"]),
    ("VN", 1, ["Vietnam lanterns Hoi An street", "Vietnam autumn lanterns night"]),
]


def strip_html(text: str) -> str:
    return re.sub(r"\s+", " ", html.unescape(HTML_TAG_RE.sub(" ", text or ""))).strip()


def api_get(session: requests.Session, params: dict[str, str]) -> dict[str, Any]:
    for attempt in range(4):
        try:
            r = session.get(API, params=params, headers=HEADERS, timeout=22)
            if r.status_code in (429, 502, 503, 504):
                time.sleep(2.0 * (attempt + 1))
                continue
            if r.status_code != 200:
                time.sleep(1.2)
                continue
            txt = r.text.strip()
            if not txt.startswith("{"):
                time.sleep(1.8)
                continue
            return json.loads(txt)
        except Exception:
            time.sleep(1.5 * (attempt + 1))
    return {}


def verify_url_200(session: requests.Session, url: str) -> bool:
    try:
        r = session.head(url, headers=HEADERS, allow_redirects=True, timeout=14)
        if r.status_code == 200:
            ct = (r.headers.get("Content-Type") or "").lower()
            return "image/" in ct or not ct
        if r.status_code in (403, 405, 429):
            with session.get(url, headers=HEADERS, stream=True, timeout=14) as rg:
                if rg.status_code == 200:
                    ct = (rg.headers.get("Content-Type") or "").lower()
                    return "image/" in ct or not ct
        return False
    except Exception:
        return False


def search_commons_jpeg(
    session: requests.Session,
    queries: list[str],
    used_urls: set[str],
    used_cpages: set[str],
    min_w: int = 1920,
    min_h: int = 1080,
    ar_min: float = 1.32,
    ar_max: float = 2.20,
    strict_reject: bool = True,
    must_match_any: list[str] | None = None,
) -> dict[str, Any] | None:
    """Search Wikimedia Commons for a clean, open-licensed JPEG matching strict resolution & AR."""
    seen_titles: set[str] = set()
    candidates: list[tuple[int, dict[str, Any]]] = []

    for q in queries:
        data = api_get(session, {
            "action": "query",
            "format": "json",
            "generator": "search",
            "gsrnamespace": "6",
            "gsrlimit": "20",
            "gsrsearch": f"filetype:bitmap {q}",
            "prop": "imageinfo",
            "iiprop": "url|size|mime|extmetadata",
            "iiurlwidth": "1920",
        })
        pages = list((data.get("query", {}).get("pages") or {}).values())
        pages.sort(key=lambda p: p.get("index", 999))
        for pg in pages:
            title = str(pg.get("title") or "")
            if title in seen_titles:
                continue
            seen_titles.add(title)
            if not title.lower().endswith((".jpg", ".jpeg")):
                continue
            iis = pg.get("imageinfo") or []
            if not iis:
                continue
            ii = iis[0]
            mime = str(ii.get("mime") or "").lower()
            if "jpeg" not in mime:
                continue
            orig_w = int(ii.get("width") or 0)
            orig_h = int(ii.get("height") or 0)
            if orig_w < min_w or orig_h < min_h:
                continue
            ar = orig_w / max(1, orig_h)
            if not (ar_min <= ar <= ar_max):
                continue

            ext = ii.get("extmetadata") or {}
            lic = strip_html(str(ext.get("LicenseShortName", {}).get("value") or ""))
            if not lic or not ALLOW_LIC_RE.search(lic):
                continue
            desc = strip_html(str(ext.get("ImageDescription", {}).get("value") or ""))
            blob = f"{title} {desc}"
            if strict_reject and REJECT_TITLE_RE.search(blob):
                continue
            if not strict_reject and re.search(r"(?i)(flag_of|coat_of_arms|logo|map_of|diagram|sportswear|skiing|leon_hot_air|essence_festival)", blob):
                continue
            if must_match_any and not any(k.lower() in blob.lower() for k in must_match_any):
                continue

            # Prefer clean 1920px thumb if available & >= min_w x min_h, else original
            tw = int(ii.get("thumbwidth") or 0)
            th = int(ii.get("thumbheight") or 0)
            turl = str(ii.get("thumburl") or "")
            ourl = str(ii.get("url") or "")
            if turl.startswith("https://") and tw >= min_w and th >= min_h:
                chosen_url, w, h = turl, tw, th
            elif ourl.startswith("https://") and orig_w <= 6500:
                chosen_url, w, h = ourl, orig_w, orig_h
            elif ourl.startswith("https://"):
                chosen_url, w, h = ourl, orig_w, orig_h
            else:
                continue

            cpage = str(ii.get("descriptionurl") or f"https://commons.wikimedia.org/wiki/{title.replace(' ', '_')}")
            if chosen_url in used_urls or cpage in used_cpages:
                continue

            score = 0
            low = blob.lower()
            if 1.45 <= ar <= 1.85:
                score += 20
            for good in ("sunrise", "sunset", "panorama", "exterior", "temple", "palace", "mosque", "castle", "fort", "lake", "waterfall", "skyline", "aerial", "view", "landscape", "historic"):
                if good in low:
                    score += 6
            if orig_w >= 2400:
                score += 8
            if "featured" in low or "quality" in low:
                score += 4

            author = strip_html(str(ext.get("Artist", {}).get("value") or "")) or "Wikimedia Commons"
            if len(author) > 70:
                author = author[:68].rsplit(" ", 1)[0]

            candidates.append((score, {
                "url": chosen_url,
                "width": w,
                "height": h,
                "author": author,
                "license": lic,
                "commonsPage": cpage,
                "sourceTitle": title,
                "credit": f"{author} · {lic}",
            }))
        if len(candidates) >= 10:
            break
        time.sleep(0.25)

    candidates.sort(key=lambda x: x[0], reverse=True)
    for _, cand in candidates[:8]:
        if verify_url_200(session, cand["url"]):
            return cand
        time.sleep(0.2)
    return None


def get_pool_slot(c: dict, key: str) -> dict:
    if key == "LM":
        return c["images"]["landmark"]
    if key == "SP":
        return c["specialty"]
    if key.startswith("V"):
        return c["media_vault"][int(key[1:])]
    if key.startswith("E"):
        return c["extra_gallery"][int(key[1:])]
    raise ValueError(f"Unknown key {key}")


def set_pool_slot(c: dict, key: str, rec: dict, title_4: str, desc: str) -> None:
    if key == "LM":
        lm = c["images"]["landmark"]
        lm["url"] = rec["url"]
        lm["label"] = title_4
        lm["width"] = rec["width"]
        lm["height"] = rec["height"]
        lm["mime"] = "image/jpeg"
        lm["http_status"] = 200
        lm["photographer_or_author"] = rec["author"]
        lm["license"] = rec["license"]
        lm["commons_page_url"] = rec["commonsPage"]
    elif key == "SP":
        sp = c["specialty"]
        sp["photo_url"] = rec["url"]
        sp["title"] = title_4
        sp["subtitle"] = desc[:120]
        sp["width"] = rec["width"]
        sp["height"] = rec["height"]
        sp["http_status"] = 200
        sp["author"] = rec["author"]
        sp["license"] = rec["license"]
        sp["commons_page_url"] = rec["commonsPage"]
        sp["commons_page"] = rec["commonsPage"]
    elif key.startswith("V"):
        v = c["media_vault"][int(key[1:])]
        v["url"] = rec["url"]
        v["title"] = title_4
        v["description"] = desc
        v["width"] = rec["width"]
        v["height"] = rec["height"]
        v["http_status"] = 200
        v["author"] = rec["author"]
        v["photographer_or_author"] = rec["author"]
        v["license"] = rec["license"]
        v["commons_page"] = rec["commonsPage"]
        v["commons_page_url"] = rec["commonsPage"]
    elif key.startswith("E"):
        e = c["extra_gallery"][int(key[1:])]
        e["url"] = rec["url"]
        e["title"] = title_4
        e["description"] = desc
        e["width"] = rec["width"]
        e["height"] = rec["height"]
        e["http_status"] = 200
        e["author"] = rec["author"]
        e["photographer_or_author"] = rec["author"]
        e["license"] = rec["license"]
        e["commons_page"] = rec["commonsPage"]
        e["commons_page_url"] = rec["commonsPage"]


def pool_map(c: dict) -> dict[str, tuple[str, str]]:
    out = {
        "LM": (c["images"]["landmark"]["url"], c["images"]["landmark"]["label"]),
        "SP": (c["specialty"]["photo_url"], c["specialty"]["title"]),
    }
    for i, v in enumerate(c.get("media_vault") or []):
        out[f"V{i}"] = (v["url"], v["title"])
    for i, e in enumerate(c.get("extra_gallery") or []):
        out[f"E{i}"] = (e["url"], e["title"])
    return out


def clean_capital_title(source_title: str, capital: str, subregion: str, country_name: str) -> str:
    base = re.sub(r"^File:", "", source_title)
    base = re.sub(r"\.(jpe?g|png|webp)$", "", base, flags=re.I)
    base = base.replace("_", " ").replace(",", " ")
    base = re.sub(r"\b(img|dsc|dscf|pxl|cf)[_\s-]?\d+\b", "", base, flags=re.I)
    base = re.sub(r"\(\d+\)|\b\d{4,}\b", "", base)
    base = re.sub(r"\s+", " ", base).strip(" -.;:")
    if len(base) > 48:
        base = base[:48].rsplit(" ", 1)[0].strip(" -.;:")
    cap_clean = capital.split("(")[0].strip().replace(",", " ") or country_name
    if len(base) < 4:
        base = f"{cap_clean} Historic Skyline"
    reg = subregion.replace(",", " ") if subregion else f"{cap_clean} Region"
    if reg.lower() == cap_clean.lower():
        reg = f"{cap_clean} District"
    t = f"{base}, {cap_clean}, {reg}, {country_name}"
    if RAW_JUNK_RE.search(t) or len([p for p in t.split(",") if p.strip()]) != 4:
        t = f"{cap_clean} Civic Landmark, {cap_clean}, {reg}, {country_name}"
    return t


def main() -> int:
    ec_doc = json.loads(EC_PATH.read_text(encoding="utf-8"))
    countries = ec_doc["countries"]
    by_iso = {c["iso2"].upper(): c for c in countries}
    portals_doc = json.loads(PORTALS_PATH.read_text(encoding="utf-8"))
    portals = portals_doc["countries"]
    checks_doc = json.loads(CHECKS_PATH.read_text(encoding="utf-8")) if CHECKS_PATH.exists() else {"checks": {}}
    checks = checks_doc.setdefault("checks", {})

    used_urls: set[str] = set()
    used_cpages: set[str] = set()
    for c in countries:
        for _, (u, _) in pool_map(c).items():
            used_urls.add(u)
        for s in (c["images"]["landmark"], c["specialty"], *c.get("media_vault", []), *c.get("extra_gallery", [])):
            cp = s.get("commons_page") or s.get("commons_page_url") or ""
            if cp:
                used_cpages.add(cp)
    for p in portals.values():
        cap = p.get("capitalPhoto") or {}
        if cap.get("url"):
            used_urls.add(cap["url"])
        if cap.get("commonsPage"):
            used_cpages.add(cap["commonsPage"])
        for f in p.get("festivals") or []:
            if f.get("photoUrl"):
                used_urls.add(f["photoUrl"])
            if f.get("commonsPage"):
                used_cpages.add(f["commonsPage"])
        for cu in p.get("cuisines") or []:
            if cu.get("photoUrl"):
                used_urls.add(cu["photoUrl"])
            if cu.get("commonsPage"):
                used_cpages.add(cu["commonsPage"])

    session = requests.Session()
    log: dict[str, list[str]] = {"core_fixed": [], "core_failed": [], "cap_fixed": [], "cap_failed": [], "fest_fixed": [], "fest_failed": [], "synced_titles": []}

    # STEP 1: Fix core 480-pool duplicate base landmarks & IN Hampi crowd photo
    print(f"=== STEP 1: Fixing {len(CORE_POOL_FIXES)} core pool duplicates / flagged photos ===", flush=True)
    for iso, key, queries, title_4, desc in CORE_POOL_FIXES:
        assert len([p.strip() for p in title_4.split(",") if p.strip()]) == 4, f"Bad 4-part title: {title_4}"
        assert not RAW_JUNK_RE.search(title_4), f"Junk in title: {title_4}"
        rec = search_commons_jpeg(session, queries, used_urls, used_cpages, min_w=1920, min_h=1080, ar_min=1.32, ar_max=2.20, strict_reject=True)
        if not rec:
            rec = search_commons_jpeg(session, queries, used_urls, used_cpages, min_w=1920, min_h=1080, ar_min=1.32, ar_max=2.20, strict_reject=False)
        if rec:
            set_pool_slot(by_iso[iso], key, rec, title_4, desc)
            checks[rec["url"]] = {"status_code": 200, "width": rec["width"], "height": rec["height"]}
            used_urls.add(rec["url"])
            used_cpages.add(rec["commonsPage"])
            log["core_fixed"].append(f"{iso}:{key} -> {title_4}")
            print(f"  OK {iso}:{key} -> {title_4} ({rec['width']}x{rec['height']})", flush=True)
        else:
            log["core_failed"].append(f"{iso}:{key}")
            print(f"  FAIL {iso}:{key} ({queries[0]})", flush=True)

    # STEP 2: Sync all portal hero/mostVisited5/heritageSites5 titles to authoritative pool titles
    print("=== STEP 2: Syncing portal titles to core pool ===", flush=True)
    for iso, p in sorted(portals.items()):
        pm = pool_map(by_iso[iso])
        hk = p["heroMedia"]["imageKey"]
        if p["heroMedia"]["imageTitle"] != pm[hk][1]:
            p["heroMedia"]["imageTitle"] = pm[hk][1]
            log["synced_titles"].append(f"{iso}:hero:{hk}")
        for mv in p.get("mostVisited5") or []:
            k = mv["photoKey"]
            auth_title = pm[k][1]
            if mv.get("photoTitle") != auth_title:
                mv["photoTitle"] = auth_title
                mv["placeName"] = auth_title.split(",")[0].strip()
                log["synced_titles"].append(f"{iso}:mv:{k}")
        for h in p.get("heritageSites5") or []:
            k = h["photoKey"]
            auth_title = pm[k][1]
            if h.get("photoTitle") != auth_title:
                h["photoTitle"] = auth_title
                h["siteName"] = auth_title.split(",")[0].strip()
                log["synced_titles"].append(f"{iso}:h:{k}")
    print(f"  Synced {len(log['synced_titles'])} drifted portal labels.", flush=True)

    # STEP 3: Fix all colliding capitalPhoto entries (distinct from 10-photo pool, festivals & cuisines)
    print("=== STEP 3: Replacing colliding capitalPhoto entries ===", flush=True)
    for iso, p in sorted(portals.items()):
        pm = pool_map(by_iso[iso])
        pool_urls = {u for u, _ in pm.values()}
        cap = p.get("capitalPhoto") or {}
        if cap.get("url") and cap["url"] not in pool_urls:
            continue
        c = by_iso[iso]
        cap_name = c["capital"].split("(")[0].strip()
        cname = c["name"]
        queries = [
            f"{cap_name} skyline {cname}",
            f"{cap_name} cityscape {cname}",
            f"{cap_name} architecture {cname}",
            f"{cap_name} monument {cname}",
            f"{cap_name} plaza {cname}",
            f"{cap_name} {cname}",
        ]
        rec = search_commons_jpeg(session, queries, used_urls, used_cpages, min_w=1920, min_h=1080, ar_min=1.32, ar_max=2.20, strict_reject=True, must_match_any=[cap_name, cname])
        if not rec:
            rec = search_commons_jpeg(session, queries, used_urls, used_cpages, min_w=1280, min_h=720, ar_min=1.30, ar_max=2.25, strict_reject=False, must_match_any=[cap_name, cname])
        if not rec:
            rec = search_commons_jpeg(session, [f"{cname} architecture", f"{cname} landscape"], used_urls, used_cpages, min_w=1280, min_h=720, ar_min=1.30, ar_max=2.25, strict_reject=False)
        if rec:
            new_title = clean_capital_title(rec["sourceTitle"], c["capital"], c.get("subregion", ""), cname)
            p["capitalPhoto"] = {
                "title": new_title,
                "url": rec["url"],
                "width": rec["width"],
                "height": rec["height"],
                "author": rec["author"],
                "license": rec["license"],
                "commonsPage": rec["commonsPage"],
                "sourceTitle": rec["sourceTitle"],
                "credit": rec["credit"],
            }
            checks[rec["url"]] = {"status_code": 200, "width": rec["width"], "height": rec["height"]}
            used_urls.add(rec["url"])
            used_cpages.add(rec["commonsPage"])
            log["cap_fixed"].append(f"{iso} -> {new_title}")
            print(f"  OK CAP {iso} ({cap_name}) -> {new_title[:58]} ({rec['width']}x{rec['height']})", flush=True)
        else:
            log["cap_failed"].append(iso)
            print(f"  FAIL CAP {iso} ({cap_name})", flush=True)

    # STEP 4: Fix duplicate / mismatched festival photos
    print(f"=== STEP 4: Replacing {len(FESTIVAL_FIXES)} duplicate/mismatched festival photos ===", flush=True)
    for iso, fidx, queries in FESTIVAL_FIXES:
        fests = portals[iso].get("festivals") or []
        if fidx >= len(fests):
            continue
        fest = fests[fidx]
        rec = search_commons_jpeg(session, queries, used_urls, used_cpages, min_w=1280, min_h=720, ar_min=1.25, ar_max=2.25, strict_reject=False)
        if rec:
            fest["photoUrl"] = rec["url"]
            fest["width"] = rec["width"]
            fest["height"] = rec["height"]
            fest["author"] = rec["author"]
            fest["license"] = rec["license"]
            fest["commonsPage"] = rec["commonsPage"]
            fest["sourceTitle"] = rec["sourceTitle"]
            fest["credit"] = rec["credit"]
            checks[rec["url"]] = {"status_code": 200, "width": rec["width"], "height": rec["height"]}
            used_urls.add(rec["url"])
            used_cpages.add(rec["commonsPage"])
            log["fest_fixed"].append(f"{iso}:F{fidx} ({fest.get('name','')})")
            print(f"  OK FEST {iso}:F{fidx} -> {rec['sourceTitle'][:58]}", flush=True)
        else:
            log["fest_failed"].append(f"{iso}:F{fidx}")
            print(f"  FAIL FEST {iso}:F{fidx}", flush=True)

    # Save all three JSON files cleanly
    EC_PATH.write_text(json.dumps(ec_doc, ensure_ascii=False, indent=2), encoding="utf-8")
    PORTALS_PATH.write_text(json.dumps(portals_doc, ensure_ascii=False, indent=2), encoding="utf-8")
    CHECKS_PATH.write_text(json.dumps(checks_doc, ensure_ascii=False, indent=2), encoding="utf-8")

    # Quick final duplicate audit inside this script
    final_cap_dups = 0
    final_fc_dups = 0
    for iso, p in sorted(portals.items()):
        pool_urls = {u for u, _ in pool_map(by_iso[iso]).values()}
        cap_url = (p.get("capitalPhoto") or {}).get("url") or ""
        if cap_url in pool_urls:
            final_cap_dups += 1
        seen_fc = set()
        for item in (p.get("festivals") or []) + (p.get("cuisines") or []):
            u = item.get("photoUrl") or ""
            if not u:
                continue
            if u in seen_fc or u in pool_urls or (cap_url and u == cap_url):
                final_fc_dups += 1
            seen_fc.add(u)

    summary = {
        "core_fixed": len(log["core_fixed"]),
        "core_failed": log["core_failed"],
        "synced_titles": len(log["synced_titles"]),
        "cap_fixed": len(log["cap_fixed"]),
        "cap_failed": log["cap_failed"],
        "fest_fixed": len(log["fest_fixed"]),
        "fest_failed": log["fest_failed"],
        "remaining_cap_pool_dups": final_cap_dups,
        "remaining_fest_cui_dups": final_fc_dups,
        "details": log,
    }
    REPORT_PATH.parent.mkdir(parents=True, exist_ok=True)
    REPORT_PATH.write_text(json.dumps(summary, ensure_ascii=False, indent=2), encoding="utf-8")
    print(
        f"\nAUDIT SUMMARY: core={len(log['core_fixed'])} fixed ({len(log['core_failed'])} fail) | "
        f"cap={len(log['cap_fixed'])} fixed ({len(log['cap_failed'])} fail) | "
        f"fest={len(log['fest_fixed'])} fixed ({len(log['fest_failed'])} fail) | "
        f"synced={len(log['synced_titles'])} | rem_cap_dups={final_cap_dups} | rem_fc_dups={final_fc_dups}",
        flush=True,
    )
    return 0 if not (log["core_failed"] or log["cap_failed"] or log["fest_failed"] or final_cap_dups or final_fc_dups) else 1


if __name__ == "__main__":
    raise SystemExit(main())
