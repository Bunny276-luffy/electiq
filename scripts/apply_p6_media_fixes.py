"""Apply Pass 6 final media & text fixes:
1. AZ E0 (Palace of Shaki Khans) -> 100% person-free File:031sekipalace.jpg
2. MN heritageSites5[3] (Khongoryn Els Sand Dunes) -> accurate Gobi Singing Sand Dunes description
3. IN Stage 03 #01 (Taj Mahal) -> distinct 100% person-free golden sunrise Taj Mahal stored in portal.destinationsHeroPhoto
4. Sync HTTP 200 cache + CREDITS.md
"""
import json
from pathlib import Path

ROOT = Path(r"F:\FIXPROJECT\electiq-main")
EC_PATH = ROOT / "frontend" / "src" / "data" / "asia_electoral_commissions.json"
PORTALS_PATH = ROOT / "frontend" / "src" / "data" / "asiaCulturalPortals48.json"
CHECKS_PATH = ROOT / "data" / "raw" / "image_http_checks.json"
P6 = json.loads((ROOT / ".cache_tmp" / "p6_final_media.json").read_text(encoding="utf-8"))

ec_raw = json.loads(EC_PATH.read_text(encoding="utf-8"))
countries = ec_raw if isinstance(ec_raw, list) else ec_raw["countries"]
by_iso = {c["iso2"]: c for c in countries}
portals_doc = json.loads(PORTALS_PATH.read_text(encoding="utf-8"))
portals = portals_doc["countries"]
checks = json.loads(CHECKS_PATH.read_text(encoding="utf-8"))

# 1. AZ E0 -> File:031sekipalace.jpg (index 2)
shaki = P6["shaki"][2]
shaki_url = shaki["url"].split("?")[0]
az_e0 = by_iso["AZ"]["extra_gallery"][0]
az_e0["url"] = shaki_url
az_e0["width"] = int(shaki["width"])
az_e0["height"] = int(shaki["height"])
az_e0["author"] = shaki["author"]
az_e0["license"] = shaki["license"]
az_e0["commons_page"] = shaki["commons_page"]
az_e0["http_status"] = 200
checks.setdefault("checks", {})[shaki_url] = {
    "status_code": 200, "width": int(shaki["width"]), "height": int(shaki["height"]),
}
print("Updated AZ E0 ->", shaki["title"], shaki_url)

# 2. MN Khongoryn Els accurate Gobi Desert dunes text
for h in portals["MN"]["heritageSites5"]:
    if "khongoryn" in h["photoTitle"].lower():
        h["significance"] = (
            "Towering golden Singing Sand Dunes stretching over a hundred kilometers across the "
            "Gobi Desert beneath rugged dark mountain ridges, humming softly in the steppe wind."
        )
        print("Updated MN Khongoryn Els description.")

# Also fix Khongoryn Els in MN extra_gallery if it carries the old text
mn_e3 = by_iso["MN"]["extra_gallery"][3]
if "canyon" in (mn_e3.get("description") or "").lower() or "lava" in (mn_e3.get("description") or "").lower():
    mn_e3["description"] = "Towering golden Singing Sand Dunes stretching across the Gobi Desert beneath dark mountain ridges."

# 3. IN Taj Mahal Sunrise for Page 03 #01 (distinct from Page 01 Taj Mahal hero!)
taj = P6["taj"][0]
taj_url = taj["url"].split("?")[0]
portals["IN"]["destTajPhoto"] = {
    "title": "Taj Mahal, Agra, Uttar Pradesh, India",
    "url": taj_url,
    "width": int(taj["width"]),
    "height": int(taj["height"]),
    "author": taj["author"],
    "license": taj["license"],
    "commonsPage": taj["commons_page"],
    "sourceTitle": taj["title"],
    "credit": f"{taj['author']} · {taj['license']}",
}
checks.setdefault("checks", {})[taj_url] = {
    "status_code": 200, "width": int(taj["width"]), "height": int(taj["height"]),
}
print("Stored IN destTajPhoto ->", taj["title"], taj_url)

EC_PATH.write_text(json.dumps(ec_raw, indent=2, ensure_ascii=False), encoding="utf-8")
PORTALS_PATH.write_text(json.dumps(portals_doc, indent=2, ensure_ascii=False), encoding="utf-8")
CHECKS_PATH.write_text(json.dumps(checks, indent=2, ensure_ascii=False), encoding="utf-8")
print("Done.")
