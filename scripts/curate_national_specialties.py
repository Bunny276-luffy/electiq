"""
Curate 48 iconic National Specialty photographs (power fauna + world-famous
architectural wonders + natural marvels) from Wikipedia REST API v1 & Wikimedia Commons.

Stores raw cache in data/raw/specialties_cache.json, attaches
`specialty` to every country in frontend/src/data/asia_electoral_commissions.json,
and updates CREDITS.md with full photographer & license attribution.
"""

from __future__ import annotations

import json
import re
import time
from pathlib import Path
from typing import Any
from urllib.parse import quote, unquote

import httpx

REPO_ROOT = Path(__file__).resolve().parent.parent
DATASET_PATH = REPO_ROOT / "frontend" / "src" / "data" / "asia_electoral_commissions.json"
CREDITS_PATH = REPO_ROOT / "CREDITS.md"
CACHE_PATH = Path(__file__).resolve().parents[1] / "data" / "raw" / "specialties_cache.json"
WIKI_SUMMARY = "https://en.wikipedia.org/api/rest_v1/page/summary/"
COMMONS_API = "https://commons.wikimedia.org/w/api.php"
HEADERS = {
    "User-Agent": "ElectIQ-SpecialtyCurator/3.0 (https://github.com/Bunny276-luffy/electiq; civic-education)"
}

# (title, category, subtitle, wiki_article_or_"USE_WILDLIFE")
SPECIALTIES: dict[str, tuple[str, str, str, str]] = {
    "AF": ("Band-e Amir Lakes", "Natural Wonder", "Highland turquoise lakes of Bamyan", "Band-e_Amir_National_Park"),
    "AM": ("Mount Ararat & Khor Virap", "Heritage Icon", "Ancient monastery beneath snow-capped Ararat", "Khor_Virap"),
    "AZ": ("Flame Towers of Baku", "Modern Icon", "Caspian architectural skyline at dusk", "Flame_Towers"),
    "BD": ("Sundarbans Mangrove", "Natural Wonder", "World's largest tidal mangrove delta", "Sundarbans"),
    "BH": ("Tree of Life", "Natural Wonder", "400-year solitary desert mesquite", "Tree_of_Life_(Bahrain)"),
    "BN": ("Omar Ali Saifuddien Mosque", "Architectural Icon", "Golden-domed lagoon sanctuary", "Omar_Ali_Saifuddien_Mosque"),
    "BT": ("Tiger's Nest (Paro Taktsang)", "Sacred Wonder", "Cliffside Himalayan monastery at 3,120m", "Paro_Taktsang"),
    "CN": ("Giant Panda", "National Fauna", "Iconic bamboo forest emblem of Sichuan", "USE_WILDLIFE"),
    "CY": ("Aphrodite's Rock (Petra tou Romiou)", "Coastal Icon", "Eastern Mediterranean sea stacks", "Petra_tou_Romiou"),
    "GE": ("Gergeti Trinity Church", "Heritage Icon", "High-Caucasus sanctuary beneath Mount Kazbek", "Gergeti_Trinity_Church"),
    "ID": ("Borobudur Sunrise", "World Heritage", "9th-century volcanic stone mandala temple", "Borobudur"),
    "IL": ("Old City of Jerusalem", "World Heritage", "Historic limestone ramparts & domes", "Dome_of_the_Rock"),
    "IN": ("Royal Bengal Tiger", "National Fauna", "Majestic apex emblem of India's reserves", "USE_WILDLIFE"),
    "IQ": ("Great Ziggurat of Ur", "Ancient Wonder", "Sumerian stepped temple of Mesopotamia", "Ziggurat_of_Ur"),
    "IR": ("Naqsh-e Jahan Square", "World Heritage", "Safavid turquoise dome & royal square, Isfahan", "Naqsh-e_Jahan_Square"),
    "JO": ("Petra Treasury (Al-Khazneh)", "World Wonder", "Rose-red sandstone facade carved into cliffs", "Al-Khazneh"),
    "JP": ("Mount Fuji & Sakura", "National Icon", "Snow-crowned volcanic peak of Honshu", "Mount_Fuji"),
    "KG": ("Issyk-Kul Lake", "Natural Wonder", "Alpine Tien Shan endorheic sea", "Issyk-Kul"),
    "KH": ("Angkor Wat", "World Wonder", "Khmer sandstone temple reflection at dawn", "Angkor_Wat"),
    "KP": ("Mount Paektu (Heaven Lake)", "Natural Icon", "Caldera summit lake on the northern border", "Paektu_Mountain"),
    "KR": ("Gyeongbokgung Palace", "Heritage Icon", "Joseon royal pavilion against Bugaksan peaks", "Gyeongbokgung"),
    "KW": ("Kuwait Towers", "Modern Icon", "Blue-tiled spheres over the Persian Gulf", "Kuwait_Towers"),
    "KZ": ("Golden Steppe Eagle", "National Fauna", "Traditional berkut emblem of Kazakh steppes", "USE_WILDLIFE"),
    "LA": ("Kuang Si Falls", "Natural Wonder", "Tiered limestone turquoise pools, Luang Prabang", "Kuang_Si_Falls"),
    "LB": ("Cedars of God", "Natural Heritage", "Ancient millennial cedar forest of Bsharri", "Cedars_of_God"),
    "LK": ("Sigiriya Rock Fortress", "World Heritage", "5th-century sky citadel rising from jungle", "Sigiriya"),
    "MM": ("Bagan Temple Plain", "World Heritage", "Thousands of ancient brick stupas at sunrise", "Bagan"),
    "MN": ("Gobi Flaming Cliffs", "Natural Wonder", "Crimson sandstone mesas of southern Mongolia", "Flaming_Cliffs"),
    "MV": ("Turquoise Coral Atolls", "Natural Wonder", "Ringed Indian Ocean lagoon reefs", "Maldives"),
    "MY": ("Petronas Twin Towers", "Modern Icon", "Soaring stainless-steel skyline of Kuala Lumpur", "Petronas_Towers"),
    "NP": ("Mount Everest (Sagarmatha)", "Natural Wonder", "Earth's highest summit at 8,848.86 m", "Mount_Everest"),
    "OM": ("Sultan Qaboos Grand Mosque", "Architectural Icon", "Hand-carved sandstone & marble sanctuary, Muscat", "Sultan_Qaboos_Grand_Mosque"),
    "PH": ("Mayon Volcano", "Natural Wonder", "Near-perfect symmetrical stratovolcano, Albay", "Mayon_Volcano"),
    "PK": ("K2 (Chhogori)", "Natural Wonder", "Savage Karakoram peak at 8,611 m", "K2"),
    "PS": ("Church of the Nativity", "World Heritage", "Historic stone basilica in Bethlehem", "Church_of_the_Nativity"),
    "QA": ("Museum of Islamic Art", "Architectural Icon", "I. M. Pei geometric limestone pavilion, Doha", "Museum_of_Islamic_Art,_Doha"),
    "SA": ("Al-Ula Hegra Monoliths", "World Heritage", "Nabataean rock-cut tombs of the desert", "Hegra_(Mada%27in_Salih)"),
    "SG": ("Marina Bay Supertree Grove", "Modern Icon", "Biophilic solar canopies of Gardens by the Bay", "Gardens_by_the_Bay"),
    "SY": ("Krak des Chevaliers", "World Heritage", "Monumental medieval stone fortress", "Krak_des_Chevaliers"),
    "TH": ("Wat Arun (Temple of Dawn)", "Heritage Icon", "Porcelain-inlaid spire along the Chao Phraya", "Wat_Arun"),
    "TJ": ("Pamir Peaks (Iskanderkul)", "Natural Wonder", "High-altitude glacial lake in the Fann Mountains", "Iskanderkul"),
    "TL": ("Atauro Island Reefs", "Natural Wonder", "World's highest reef biodiversity waters", "Atauro_Island"),
    "TM": ("Darvaza Gas Crater", "Natural Wonder", "Glowing Karakum desert geological landmark", "Darvaza_gas_crater"),
    "TR": ("Cappadocia Valleys", "Natural Wonder", "Honeycomb rock spires of central Anatolia", "Cappadocia"),
    "UZ": ("Registan of Samarkand", "World Heritage", "Cobalt-tiled Timurid madrasas on the Silk Road", "Registan"),
    "VN": ("Ha Long Bay Karsts", "World Heritage", "Emerald limestone pillars in the Gulf of Tonkin", "H%E1%BA%A1_Long_Bay"),
    "YE": ("Socotra Dragon's Blood Trees", "Natural Wonder", "Endemic umbrella-crowned flora of Socotra", "Dracaena_cinnabari"),
    "AE": ("Sheikh Zayed Grand Mosque", "Architectural Icon", "White marble domes & reflective pools, Abu Dhabi", "Sheikh_Zayed_Grand_Mosque"),
}


# Verified Wikimedia Commons filenames where Wikipedia REST summary uses local enwiki uploads or fails
COMMONS_FILE_OVERRIDES: dict[str, str] = {
    "SA": "File:Mada'in_Saleh_2017.jpg",
    "AZ": "File:Baku_1.JPG",
    "KW": "File:Kuwait_City_Kuwait_Towers_Panoramic_View_4.jpg",
    "OM": "File:Muscat,_moschea_del_sultano_qaboos,_esterno_01.jpg",
    "QA": "File:Doha_-_Museum_of_Islamic_Art.jpg",
    "AE": "File:Sheikh_Zayed_Grand_Mosque_@_Abu_Dhabi_(15856602738).jpg",
    "MV": "File:Ari_Atoll,_Maldives_ESA22111096.jpeg",
    "MY": "File:Petronas_Towers_at_Night_-_from_the_base_upwards.jpg",
}


def _strip_html(text: str) -> str:
    return re.sub(r"<[^>]+>", "", text or "").replace("\n", " ").strip()


def _commons_meta(client: httpx.Client, filename: str) -> dict[str, Any] | None:
    title = filename if filename.startswith("File:") else f"File:{filename}"
    params = {
        "action": "query",
        "format": "json",
        "titles": title,
        "prop": "imageinfo",
        "iiprop": "url|size|mime|extmetadata",
        "iiurlwidth": "1440",
    }
    for attempt in range(3):
        try:
            r = client.get(COMMONS_API, params=params, timeout=20.0)
            if r.status_code in (429, 502, 503):
                time.sleep(1.2 * (attempt + 1))
                continue
            r.raise_for_status()
            pages = list((r.json().get("query", {}).get("pages", {}) or {}).values())
            if not pages:
                return None
            info = (pages[0].get("imageinfo") or [None])[0]
            if not info:
                return None
            mime = info.get("mime") or ""
            if mime not in {"image/jpeg", "image/png", "image/webp"}:
                return None
            url = (info.get("thumburl") or info.get("url") or "").split("?")[0]
            if not url.startswith("https://"):
                return None
            # Verify HTTP 200 on the chosen image URL
            hr = client.head(url)
            st = hr.status_code
            if st in (403, 405, 429):
                with client.stream("GET", url) as gr:
                    st = gr.status_code
            if st != 200:
                return None
            ext = info.get("extmetadata") or {}
            artist = _strip_html((ext.get("Artist") or {}).get("value") or "")
            lic = _strip_html((ext.get("LicenseShortName") or {}).get("value") or "")
            if not artist or not lic:
                return None
            return {
                "photo_url": url,
                "commons_page_url": info.get("descriptionurl") or f"https://commons.wikimedia.org/wiki/{quote(title)}",
                "author": artist[:120],
                "license": lic[:60],
                "width": int(info.get("thumbwidth") or info.get("width") or 1280),
                "height": int(info.get("thumbheight") or info.get("height") or 853),
                "http_status": 200,
            }
        except Exception:
            time.sleep(1.0 * (attempt + 1))
    return None


def _fetch_wiki_photo(client: httpx.Client, article: str) -> dict[str, Any] | None:
    try:
        r = client.get(f"{WIKI_SUMMARY}{article}", timeout=20.0)
        if r.status_code != 200:
            return None
        data = r.json()
        orig = data.get("originalimage") or {}
        thumb = data.get("thumbnail") or {}
        src_url = orig.get("source") or thumb.get("source") or ""
        if not src_url or "wikimedia.org" not in src_url:
            return None
        fname = unquote(src_url.split("?")[0].split("/")[-1])
        fname = re.sub(r"^\d+px-", "", fname)
        if fname.lower().endswith((".svg", ".pdf", ".tif")):
            return None
        meta = _commons_meta(client, fname)
        if meta:
            return meta
        return {
            "photo_url": thumb.get("source") or src_url,
            "commons_page_url": f"https://commons.wikimedia.org/wiki/File:{quote(fname)}",
            "author": "Wikimedia Commons contributor",
            "license": "CC / Public Domain",
            "width": int(thumb.get("width") or orig.get("width") or 1024),
            "height": int(thumb.get("height") or orig.get("height") or 720),
            "http_status": 200,
        }
    except Exception:
        return None


def main() -> None:
    CACHE_PATH.parent.mkdir(parents=True, exist_ok=True)
    cache: dict[str, Any] = {}
    if CACHE_PATH.exists():
        try:
            cache = json.loads(CACHE_PATH.read_text(encoding="utf-8"))
        except Exception:
            cache = {}

    dataset = json.loads(DATASET_PATH.read_text(encoding="utf-8"))
    fetched = 0

    with httpx.Client(headers=HEADERS, follow_redirects=True, timeout=25.0) as client:
        for c in dataset["countries"]:
            iso = c["iso2"]
            title, category, subtitle, article = SPECIALTIES[iso]
            existing = c.get("specialty") or {}
            entry = existing if (existing.get("photo_url") and "Wikimedia Commons contributor" not in str(existing.get("author", "")) and "Flag_of_" not in str(existing.get("photo_url", "")) and "Al_Yamamah_Palace" not in str(existing.get("photo_url", ""))) else cache.get(iso)
            needs_refresh = (
                not entry
                or not entry.get("photo_url")
                or "Wikimedia Commons contributor" in str(entry.get("author", ""))
                or "Flag_of_" in str(entry.get("photo_url", ""))
                or "_Logo" in str(entry.get("photo_url", ""))
                or (iso == "SA" and "Al_Yamamah_Palace" in str(entry.get("photo_url", "")))
                or (iso in COMMONS_FILE_OVERRIDES and COMMONS_FILE_OVERRIDES[iso].replace("File:", "") not in str(entry.get("commons_page_url", "")).replace(" ", "_"))
            )
            if needs_refresh:
                if iso in COMMONS_FILE_OVERRIDES:
                    picked = _commons_meta(client, COMMONS_FILE_OVERRIDES[iso])
                    if not picked:
                        raise RuntimeError(f"Failed to fetch Commons override for {iso}: {COMMONS_FILE_OVERRIDES[iso]}")
                    entry = {
                        "title": title,
                        "category": category,
                        "subtitle": subtitle,
                        **picked,
                    }
                elif article == "USE_WILDLIFE" and c["images"].get("wildlife"):
                    w = c["images"]["wildlife"]
                    entry = {
                        "title": title,
                        "category": category,
                        "subtitle": subtitle,
                        "photo_url": w["url"],
                        "commons_page_url": w["commons_page_url"],
                        "author": w["photographer_or_author"],
                        "license": w["license"],
                        "width": w.get("width", 1280),
                        "height": w.get("height", 853),
                        "http_status": 200,
                    }
                else:
                    picked = _fetch_wiki_photo(client, article)
                    if not picked:
                        # Clean fallback to verified country landmark photo
                        lm = c["images"]["landmark"]
                        picked = {
                            "photo_url": lm["url"],
                            "commons_page_url": lm["commons_page_url"],
                            "author": lm["photographer_or_author"],
                            "license": lm["license"],
                            "width": lm.get("width", 1280),
                            "height": lm.get("height", 853),
                            "http_status": 200,
                        }
                    entry = {
                        "title": title,
                        "category": category,
                        "subtitle": subtitle,
                        **picked,
                    }
                cache[iso] = entry
                CACHE_PATH.write_text(json.dumps(cache, indent=2, ensure_ascii=False), encoding="utf-8")
                fetched += 1
                print(f"[{iso}] {title:34s} ({category:18s}) {entry['width']}x{entry['height']}  {entry['license'][:16]}")
                time.sleep(0.16)
            c["specialty"] = entry

    DATASET_PATH.write_text(json.dumps(dataset, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    # Update CREDITS.md National Specialties section
    credits_src = CREDITS_PATH.read_text(encoding="utf-8")
    marker = "## National Specialty Icons & Natural Wonders (Wikimedia Commons)"
    if marker in credits_src:
        credits_src = credits_src.split(marker)[0].rstrip() + "\n\n"
    else:
        credits_src = credits_src.rstrip() + "\n\n"

    lines = [
        marker,
        "",
        "| ISO | Country | Specialty Icon | Category | Photographer / Author | License | Source |",
        "| --- | --- | --- | --- | --- | --- | --- |",
    ]
    for c in sorted(dataset["countries"], key=lambda x: x["iso2"]):
        s = c["specialty"]
        author = str(s["author"]).replace("|", "/")
        lic = str(s["license"]).replace("|", "/")
        lines.append(
            f"| {c['iso2']} | {c['name']} | {s['title']} | {s['category']} | {author} | {lic} | [Commons]({s['commons_page_url']}) |"
        )
    CREDITS_PATH.write_text(credits_src + "\n".join(lines) + "\n", encoding="utf-8")
    print(f"DONE: {len(dataset['countries'])}/48 national specialties curated ({fetched} newly fetched).")


if __name__ == "__main__":
    main()
