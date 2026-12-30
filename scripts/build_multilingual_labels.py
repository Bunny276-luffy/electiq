"""
Foundation Pass A — Section 3:
Build 48 Wikidata-verified multilingual entity label bundles (`en`, `hi`, `ar`,
`zh`, `ja`, `ko`, `ru`, PLUS each country's primary constitutional language code)
for Country Name, Capital City, Official EMB Title, and Legislative Chamber Names.

Outputs:
  - Raw cache: data/raw/multilingual_wd_cache.json
  - App bundle: frontend/src/data/multilingual_labels.json
"""

from __future__ import annotations

import json
import time
from pathlib import Path
from typing import Any

import httpx

REPO_ROOT = Path(__file__).resolve().parent.parent
DATASET_PATH = REPO_ROOT / "frontend" / "src" / "data" / "asia_electoral_commissions.json"
CACHE_PATH = Path(__file__).resolve().parents[1] / "data" / "raw" / "multilingual_wd_cache.json"
OUT_PATH = REPO_ROOT / "frontend" / "src" / "data" / "multilingual_labels.json"
SPARQL_URL = "https://query.wikidata.org/sparql"
HEADERS = {
    "User-Agent": "ElectIQ-MultilingualBuilder/1.0 (https://github.com/Bunny276-luffy/electiq; civic-education)",
    "Accept": "application/sparql-results+json",
}

UI_LOCALES = ["en", "hi", "ar", "zh", "ja", "ko", "ru"]

# Primary constitutional language code per sovereign Asian country
PRIMARY_LANG: dict[str, str] = {
    "AF": "ps", "AM": "hy", "AZ": "az", "BD": "bn", "BH": "ar", "BN": "ms",
    "BT": "dz", "CN": "zh", "CY": "el", "GE": "ka", "ID": "id", "IL": "he",
    "IN": "hi", "IQ": "ar", "IR": "fa", "JO": "ar", "JP": "ja", "KG": "ky",
    "KH": "km", "KP": "ko", "KR": "ko", "KW": "ar", "KZ": "kk", "LA": "lo",
    "LB": "ar", "LK": "si", "MM": "my", "MN": "mn", "MV": "dv", "MY": "ms",
    "NP": "ne", "OM": "ar", "PH": "tl", "PK": "ur", "PS": "ar", "QA": "ar",
    "SA": "ar", "SG": "en", "SY": "ar", "TH": "th", "TJ": "tg", "TL": "pt",
    "TM": "tk", "TR": "tr", "UZ": "uz", "VN": "vi", "YE": "ar", "AE": "ar",
}

RTL_LANGS = {"ar", "fa", "ur", "he", "dv", "ps"}


def _fetch_wikidata_country_labels(isos: list[str]) -> dict[str, dict[str, dict[str, str]]]:
    iso_values = " ".join(f'"{iso}"' for iso in isos)
    extra_langs = sorted(set(PRIMARY_LANG.values()) | set(UI_LOCALES))
    lang_values = " ".join(f'"{lg}"' for lg in extra_langs)
    query = f"""
    SELECT ?iso ?cLabel ?capLabel ?legLabel ?lang WHERE {{
      VALUES ?iso {{ {iso_values} }}
      VALUES ?lang {{ {lang_values} }}
      ?country wdt:P297 ?iso .
      OPTIONAL {{ ?country rdfs:label ?cLabel . FILTER(LANG(?cLabel) = ?lang) }}
      OPTIONAL {{ ?country wdt:P36 ?cap . ?cap rdfs:label ?capLabel . FILTER(LANG(?capLabel) = ?lang) }}
      OPTIONAL {{ ?country wdt:P194 ?leg . ?leg rdfs:label ?legLabel . FILTER(LANG(?legLabel) = ?lang) }}
    }}
    """
    with httpx.Client(headers=HEADERS, timeout=45.0) as client:
        for attempt in range(3):
            try:
                r = client.get(SPARQL_URL, params={"query": query, "format": "json"})
                if r.status_code == 200:
                    rows = r.json().get("results", {}).get("bindings", [])
                    parsed: dict[str, dict[str, dict[str, str]]] = {}
                    for b in rows:
                        iso = b.get("iso", {}).get("value")
                        lang = b.get("lang", {}).get("value")
                        if not iso or not lang:
                            continue
                        slot = parsed.setdefault(iso, {"country": {}, "capital": {}, "legislature": {}})
                        if b.get("cLabel", {}).get("value"):
                            slot["country"][lang] = b["cLabel"]["value"]
                        if b.get("capLabel", {}).get("value"):
                            slot["capital"][lang] = b["capLabel"]["value"]
                        if b.get("legLabel", {}).get("value"):
                            slot["legislature"][lang] = b["legLabel"]["value"]
                    return parsed
                if r.status_code in (429, 502, 503):
                    time.sleep(2.0 * (attempt + 1))
            except Exception:
                time.sleep(2.0 * (attempt + 1))
    return {}


def main() -> None:
    dataset = json.loads(DATASET_PATH.read_text(encoding="utf-8"))
    countries = dataset["countries"]
    isos = sorted(c["iso2"] for c in countries)

    CACHE_PATH.parent.mkdir(parents=True, exist_ok=True)
    wd_map: dict[str, dict[str, dict[str, str]]] = {}
    if CACHE_PATH.exists():
        try:
            wd_map = json.loads(CACHE_PATH.read_text(encoding="utf-8"))
        except Exception:
            wd_map = {}

    if len(wd_map) < 40:
        print("Querying Wikidata SPARQL for 48-country multilingual labels...")
        fetched = _fetch_wikidata_country_labels(isos)
        if fetched:
            wd_map = fetched
            CACHE_PATH.write_text(json.dumps(wd_map, ensure_ascii=False, indent=2), encoding="utf-8")
            print(f"  Fetched Wikidata labels for {len(wd_map)} countries.")
        else:
            print("  [WARN] Wikidata SPARQL unreachable; falling back to dataset native names.")

    bundle: dict[str, Any] = {}
    for c in sorted(countries, key=lambda x: x["iso2"]):
        iso = c["iso2"]
        plang = PRIMARY_LANG.get(iso, "en")
        wd = wd_map.get(iso, {})
        emb_native_raw = (c.get("emb_dossier") or {}).get("official_native_name") or c["emb"]["name"]
        emb_native = emb_native_raw.split(" (")[0].strip()

        c_names: dict[str, str] = {"en": c["name"]}
        cap_names: dict[str, str] = {"en": c["capital"]}
        leg_names: dict[str, str] = {
            "en": (c["legislature"]["chambers"][0]["name"] if c["legislature"]["chambers"] else c["name"])
        }

        for lg in UI_LOCALES + [plang]:
            if wd.get("country", {}).get(lg):
                c_names[lg] = wd["country"][lg]
            if wd.get("capital", {}).get(lg):
                cap_names[lg] = wd["capital"][lg]
            if wd.get("legislature", {}).get(lg):
                leg_names[lg] = wd["legislature"][lg]

        # Ensure primary constitutional script name always matches verified override
        c_names.setdefault(plang, c["native_name"])
        cap_names.setdefault(plang, c["capital"])
        leg_names.setdefault(plang, leg_names["en"])

        bundle[iso] = {
            "primary_lang": plang,
            "is_rtl": plang in RTL_LANGS,
            "country": c_names,
            "capital": cap_names,
            "emb_native": emb_native,
            "emb_en": c["emb"]["name"],
            "legislature": leg_names,
            "chambers": [ch["name"] for ch in c["legislature"]["chambers"]],
        }

    OUT_PATH.write_text(json.dumps(bundle, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"SUCCESS! Wrote {OUT_PATH} ({len(bundle)}/48 sovereign entity label bundles).")


if __name__ == "__main__":
    main()
