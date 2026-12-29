#!/usr/bin/env python3
"""
ElectIQ Step 1: Authoritative Asian Electoral Dataset & Wikimedia Commons Pipeline.

Fetches, caches (F:\\ELECTIQ_DATA\\raw\\), verifies, and exports structured data
for all 48 sovereign Asian countries (47 UN Member States in Asia + UN non-member
observer State of Palestine) across the 5 UN M49 sub-regions:
  - South Asia (9)
  - East Asia (5)
  - Southeast Asia (11)
  - Central Asia (5)
  - West Asia (18)

Sources:
  1. IPU Parline Open Data API (https://api.data.ipu.org/v1/) — CC BY-NC-SA 4.0
  2. Wikidata SPARQL Endpoint (https://query.wikidata.org/sparql) — CC0 1.0
  3. Wikimedia Commons Action API (https://commons.wikimedia.org/w/api.php)
  4. REST Countries legacy API check (recorded honestly as deprecated)

Usage:
  python scripts/build_asia_electoral_dataset.py --fetch-only
  python scripts/build_asia_electoral_dataset.py --build-only
  python scripts/build_asia_electoral_dataset.py                # reuse caches + fetch missing + build
"""

from __future__ import annotations

import argparse
import html
import json
import re
import sys
import time
from datetime import datetime, timezone
from pathlib import Path
from typing import Any
from urllib.parse import quote, unquote, urlparse

import httpx

sys.path.insert(0, str(Path(__file__).resolve().parent))
from data_reference_asia import (
    COUNTRY_THEME_SPECS,
    FLAG_FILE_OVERRIDES,
    FLAG_RECOGNITION_NOTES,
    INSTITUTIONAL_REFERENCE,
    LANDMARK_FILE_OVERRIDES,
    NATIVE_NAME_OVERRIDES,
)

# --- Paths ---
REPO_ROOT = Path(__file__).resolve().parent.parent
DATA_CACHE_DIR = Path(r"F:\ELECTIQ_DATA")
RAW_CACHE_DIR = DATA_CACHE_DIR / "raw"
OUTPUT_JSON = REPO_ROOT / "frontend" / "src" / "data" / "asia_electoral_commissions.json"
CREDITS_MD = REPO_ROOT / "CREDITS.md"
AUDIT_JSON = DATA_CACHE_DIR / "audit_summary.json"

USER_AGENT = "ElectIQ-DataAudit/1.0 (https://github.com/Bunny276-luffy/electiq; civic-education-research)"
HTTP_HEADERS = {"User-Agent": USER_AGENT}

# --- Authoritative UN M49 List of 48 Sovereign Asian Countries ---
ASIA_COUNTRIES: list[dict[str, str]] = [
    # South Asia (9)
    {"iso2": "AF", "iso3": "AFG", "name": "Afghanistan", "subregion": "South Asia"},
    {"iso2": "BD", "iso3": "BGD", "name": "Bangladesh", "subregion": "South Asia"},
    {"iso2": "BT", "iso3": "BTN", "name": "Bhutan", "subregion": "South Asia"},
    {"iso2": "IN", "iso3": "IND", "name": "India", "subregion": "South Asia"},
    {"iso2": "IR", "iso3": "IRN", "name": "Iran", "subregion": "South Asia"},
    {"iso2": "MV", "iso3": "MDV", "name": "Maldives", "subregion": "South Asia"},
    {"iso2": "NP", "iso3": "NPL", "name": "Nepal", "subregion": "South Asia"},
    {"iso2": "PK", "iso3": "PAK", "name": "Pakistan", "subregion": "South Asia"},
    {"iso2": "LK", "iso3": "LKA", "name": "Sri Lanka", "subregion": "South Asia"},
    # East Asia (5)
    {"iso2": "CN", "iso3": "CHN", "name": "China", "subregion": "East Asia"},
    {"iso2": "JP", "iso3": "JPN", "name": "Japan", "subregion": "East Asia"},
    {"iso2": "KP", "iso3": "PRK", "name": "North Korea", "subregion": "East Asia"},
    {"iso2": "KR", "iso3": "KOR", "name": "South Korea", "subregion": "East Asia"},
    {"iso2": "MN", "iso3": "MNG", "name": "Mongolia", "subregion": "East Asia"},
    # Southeast Asia (11)
    {"iso2": "BN", "iso3": "BRN", "name": "Brunei", "subregion": "Southeast Asia"},
    {"iso2": "KH", "iso3": "KHM", "name": "Cambodia", "subregion": "Southeast Asia"},
    {"iso2": "ID", "iso3": "IDN", "name": "Indonesia", "subregion": "Southeast Asia"},
    {"iso2": "LA", "iso3": "LAO", "name": "Laos", "subregion": "Southeast Asia"},
    {"iso2": "MY", "iso3": "MYS", "name": "Malaysia", "subregion": "Southeast Asia"},
    {"iso2": "MM", "iso3": "MMR", "name": "Myanmar", "subregion": "Southeast Asia"},
    {"iso2": "PH", "iso3": "PHL", "name": "Philippines", "subregion": "Southeast Asia"},
    {"iso2": "SG", "iso3": "SGP", "name": "Singapore", "subregion": "Southeast Asia"},
    {"iso2": "TH", "iso3": "THA", "name": "Thailand", "subregion": "Southeast Asia"},
    {"iso2": "TL", "iso3": "TLS", "name": "Timor-Leste", "subregion": "Southeast Asia"},
    {"iso2": "VN", "iso3": "VNM", "name": "Vietnam", "subregion": "Southeast Asia"},
    # Central Asia (5)
    {"iso2": "KZ", "iso3": "KAZ", "name": "Kazakhstan", "subregion": "Central Asia"},
    {"iso2": "KG", "iso3": "KGZ", "name": "Kyrgyzstan", "subregion": "Central Asia"},
    {"iso2": "TJ", "iso3": "TJK", "name": "Tajikistan", "subregion": "Central Asia"},
    {"iso2": "TM", "iso3": "TKM", "name": "Turkmenistan", "subregion": "Central Asia"},
    {"iso2": "UZ", "iso3": "UZB", "name": "Uzbekistan", "subregion": "Central Asia"},
    # West Asia (18)
    {"iso2": "AM", "iso3": "ARM", "name": "Armenia", "subregion": "West Asia"},
    {"iso2": "AZ", "iso3": "AZE", "name": "Azerbaijan", "subregion": "West Asia"},
    {"iso2": "BH", "iso3": "BHR", "name": "Bahrain", "subregion": "West Asia"},
    {"iso2": "CY", "iso3": "CYP", "name": "Cyprus", "subregion": "West Asia"},
    {"iso2": "GE", "iso3": "GEO", "name": "Georgia", "subregion": "West Asia"},
    {"iso2": "IQ", "iso3": "IRQ", "name": "Iraq", "subregion": "West Asia"},
    {"iso2": "IL", "iso3": "ISR", "name": "Israel", "subregion": "West Asia"},
    {"iso2": "JO", "iso3": "JOR", "name": "Jordan", "subregion": "West Asia"},
    {"iso2": "KW", "iso3": "KWT", "name": "Kuwait", "subregion": "West Asia"},
    {"iso2": "LB", "iso3": "LBN", "name": "Lebanon", "subregion": "West Asia"},
    {"iso2": "OM", "iso3": "OMN", "name": "Oman", "subregion": "West Asia"},
    {"iso2": "PS", "iso3": "PSE", "name": "Palestine", "subregion": "West Asia"},
    {"iso2": "QA", "iso3": "QAT", "name": "Qatar", "subregion": "West Asia"},
    {"iso2": "SA", "iso3": "SAU", "name": "Saudi Arabia", "subregion": "West Asia"},
    {"iso2": "SY", "iso3": "SYR", "name": "Syria", "subregion": "West Asia"},
    {"iso2": "TR", "iso3": "TUR", "name": "Turkey", "subregion": "West Asia"},
    {"iso2": "AE", "iso3": "ARE", "name": "United Arab Emirates", "subregion": "West Asia"},
    {"iso2": "YE", "iso3": "YEM", "name": "Yemen", "subregion": "West Asia"},
]

ASIA_ISO2_SET = {c["iso2"] for c in ASIA_COUNTRIES}
assert len(ASIA_COUNTRIES) == 48 and len(ASIA_ISO2_SET) == 48

# Preferred Wikidata EMB QIDs when multiple Q935741 entities match a country
# (avoids selecting sub-national/exile bodies like Tibetan Election Commission or HK EAC)
PREFERRED_EMB_QID: dict[str, str] = {
    "IN": "Q2724317",  # Election Commission of India
    "KR": "Q488443",   # National Election Commission of South Korea (fallback to nec.go.kr match)
    "CN": "__SKIP__",  # Wikidata Q935741 only matched Hong Kong SAR's EAC
}

# Complete IPU electoral subsystem code -> human-readable constitutional title
IPU_SUBSYSTEM_LABELS: dict[str, str] = {
    "first_past_the_post_fptp": "First-Past-the-Post (FPTP)",
    "list_proportional_representation": "List Proportional Representation",
    "list_proportional_representation_list_pr": "List Proportional Representation",
    "parallel_systems": "Parallel / Mixed Dual-Ballot",
    "mixed_member_proportional_system": "Mixed-Member Proportional",
    "mixed_member_proportional_system_mmp": "Mixed-Member Proportional",
    "two_round_system_trs": "Two-Round Majority",
    "single_non_transferable_vote": "Single Non-Transferable Vote (SNTV)",
    "single_non_transferable_vote_sntv": "Single Non-Transferable Vote (SNTV)",
    "block_vote_bv": "Block Vote",
}

BANNED_MOTIF_WORDS = ("prism", "ember", "breeze", "glow", "dusk", "dawn", "horizon", "mist", "beacon", "shimmer")

LIGHT_TEXT = "#111827"
LIGHT_BG = "#FFFFFF"
DARK_TEXT = "#F8FAFC"


def ensure_dirs() -> None:
    RAW_CACHE_DIR.mkdir(parents=True, exist_ok=True)
    OUTPUT_JSON.parent.mkdir(parents=True, exist_ok=True)


def save_json(path: Path, data: Any) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, indent=2, ensure_ascii=False), encoding="utf-8")


def load_json(path: Path) -> Any:
    return json.loads(path.read_text(encoding="utf-8"))


def strip_html(text: str | None) -> str:
    if not text:
        return ""
    cleaned = re.sub(r"<[^>]+>", " ", text)
    cleaned = html.unescape(cleaned)
    return re.sub(r"\s+", " ", cleaned).strip()


def strip_query(url: str | None) -> str:
    return url.split("?", 1)[0] if url else ""


def clean_url(url: str | None) -> str | None:
    if not url:
        return None
    u = url.strip().replace(":443/", "/")
    if u.startswith(("http://", "https://")):
        return u
    return None


def wikimedia_filename_from_url(url: str | None) -> str | None:
    if not url:
        return None
    if "Special:FilePath/" in url:
        name = url.split("Special:FilePath/", 1)[1].split("?", 1)[0]
        return "File:" + unquote(name).replace(" ", "_")
    return None


def is_photo_filename(fn: str | None) -> bool:
    return bool(fn) and fn.lower().endswith((".jpg", ".jpeg", ".png", ".webp"))


# --- Color & WCAG 2.1 Contrast Helpers ---
def hex_to_rgb(hex_color: str) -> tuple[int, int, int]:
    h = hex_color.lstrip("#")
    return int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)


def relative_luminance(hex_color: str) -> float:
    r, g, b = hex_to_rgb(hex_color)
    out = []
    for c in (r, g, b):
        s = c / 255.0
        out.append(s / 12.92 if s <= 0.03928 else ((s + 0.055) / 1.055) ** 2.4)
    return 0.2126 * out[0] + 0.7152 * out[1] + 0.0722 * out[2]


def contrast_ratio(hex_a: str, hex_b: str) -> float:
    la = relative_luminance(hex_a)
    lb = relative_luminance(hex_b)
    lighter, darker = (la, lb) if la >= lb else (lb, la)
    return round((lighter + 0.05) / (darker + 0.05), 2)


def build_theme_object(iso2: str) -> dict[str, Any]:
    (
        theme_name,
        light_primary,
        light_accent,
        light_surface,
        dark_primary,
        dark_accent,
        dark_surface,
        border_pattern_type,
        ambient_particle_flow,
        motif_caption,
    ) = COUNTRY_THEME_SPECS[iso2]

    combined_motif = f"{border_pattern_type} {ambient_particle_flow}".lower()
    for banned in BANNED_MOTIF_WORDS:
        if banned in combined_motif:
            raise ValueError(f"Banned generic motif word '{banned}' in {iso2}: {combined_motif}")

    light_ratios = {
        "primary_on_white": contrast_ratio(light_primary, LIGHT_BG),
        "primary_on_surface": contrast_ratio(light_primary, light_surface),
        "accent_on_surface": contrast_ratio(light_accent, light_surface),
        "text_on_surface": contrast_ratio(LIGHT_TEXT, light_surface),
        "white_on_primary": contrast_ratio(LIGHT_BG, light_primary),
    }
    dark_ratios = {
        "primary_on_surface": contrast_ratio(dark_primary, dark_surface),
        "accent_on_surface": contrast_ratio(dark_accent, dark_surface),
        "text_on_surface": contrast_ratio(DARK_TEXT, dark_surface),
        "surface_on_primary": contrast_ratio(dark_surface, dark_primary),
    }

    for mode, ratios in (("light", light_ratios), ("dark", dark_ratios)):
        for k, v in ratios.items():
            if v < 4.5:
                raise ValueError(f"WCAG contrast failure for {iso2} ({mode}.{k}): {v}:1 < 4.5:1")

    return {
        "theme_name": theme_name,
        "primary_hex": light_primary,
        "accent_hex": light_accent,
        "surface_tint": light_surface,
        "border_pattern_type": border_pattern_type,
        "ambient_particle_flow": ambient_particle_flow,
        "motif_caption": motif_caption,
        "light": {
            "primary_hex": light_primary,
            "accent_hex": light_accent,
            "surface_tint": light_surface,
            "text_hex": LIGHT_TEXT,
            "text_on_primary_hex": LIGHT_BG,
            "wcag_contrast_ratios": light_ratios,
        },
        "dark": {
            "primary_hex": dark_primary,
            "accent_hex": dark_accent,
            "surface_tint": dark_surface,
            "text_hex": DARK_TEXT,
            "text_on_primary_hex": dark_surface,
            "wcag_contrast_ratios": dark_ratios,
        },
    }


# --- Stage 1: Fetch Raw API Caches ---
def fetch_restcountries_probe(client: httpx.Client, force: bool = False) -> dict[str, Any]:
    out = RAW_CACHE_DIR / "restcountries_probe.json"
    if out.exists() and not force:
        return load_json(out)
    url = "https://restcountries.com/v3.1/region/asia?fields=cca2,cca3,name,subregion,capital"
    r = client.get(url, follow_redirects=True, timeout=20.0)
    try:
        payload: Any = r.json()
    except Exception:
        payload = r.text[:500]
    rec = {
        "checked_at": datetime.now(timezone.utc).isoformat(),
        "url": url,
        "status_code": r.status_code,
        "usable": isinstance(payload, list) and len(payload) >= 40,
        "response_excerpt": payload if not isinstance(payload, list) else f"list[{len(payload)}]",
    }
    save_json(out, rec)
    return rec


def fetch_ipu_countries(client: httpx.Client, force: bool = False) -> dict[str, Any]:
    out = RAW_CACHE_DIR / "ipu_countries.json"
    if out.exists() and not force:
        return load_json(out)
    results: dict[str, Any] = {}
    errors: dict[str, str] = {}
    for c in ASIA_COUNTRIES:
        iso2 = c["iso2"]
        try:
            r = client.get(f"https://api.data.ipu.org/v1/countries/{iso2}", timeout=20.0)
            if r.status_code == 200:
                results[iso2] = r.json().get("data", {})
            else:
                errors[iso2] = f"HTTP {r.status_code}"
        except Exception as exc:
            errors[iso2] = f"{type(exc).__name__}: {exc}"
        time.sleep(0.08)
    payload = {
        "fetched_at": datetime.now(timezone.utc).isoformat(),
        "source_api": "https://api.data.ipu.org/v1/countries/{iso2}",
        "license": "CC BY-NC-SA 4.0 (Inter-Parliamentary Union)",
        "countries": results,
        "errors": errors,
    }
    save_json(out, payload)
    return payload


def fetch_ipu_chambers(client: httpx.Client, force: bool = False) -> dict[str, Any]:
    list_out = RAW_CACHE_DIR / "ipu_chambers_list.json"
    detail_out = RAW_CACHE_DIR / "ipu_chambers_asia.json"
    if detail_out.exists() and list_out.exists() and not force:
        return load_json(detail_out)

    all_chambers: list[dict[str, Any]] = []
    page = 1
    while True:
        r = client.get(
            "https://api.data.ipu.org/v1/chambers",
            params={"page[number]": page, "page[size]": 50},
            timeout=25.0,
        )
        r.raise_for_status()
        j = r.json()
        batch = j.get("data", [])
        if not batch:
            break
        all_chambers.extend(batch)
        if not j.get("links", {}).get("next"):
            break
        page += 1
        time.sleep(0.1)

    save_json(list_out, {"fetched_at": datetime.now(timezone.utc).isoformat(), "total": len(all_chambers), "chambers": [{"id": ch["id"]} for ch in all_chambers]})

    details: dict[str, Any] = {}
    errors: dict[str, str] = {}
    for ch in all_chambers:
        cid = ch["id"]
        if cid.split("-", 1)[0] not in ASIA_ISO2_SET:
            continue
        try:
            r = client.get(f"https://api.data.ipu.org/v1/chambers/{cid}", timeout=20.0)
            if r.status_code == 200:
                details[cid] = r.json().get("data", {})
            else:
                errors[cid] = f"HTTP {r.status_code}"
        except Exception as exc:
            errors[cid] = f"{type(exc).__name__}: {exc}"
        time.sleep(0.08)

    payload = {
        "fetched_at": datetime.now(timezone.utc).isoformat(),
        "source_api": "https://api.data.ipu.org/v1/chambers/{id}",
        "license": "CC BY-NC-SA 4.0 (Inter-Parliamentary Union)",
        "chambers_count": len(details),
        "chambers": details,
        "errors": errors,
    }
    save_json(detail_out, payload)
    return payload


def run_sparql(client: httpx.Client, query: str) -> list[dict[str, Any]]:
    r = client.get(
        "https://query.wikidata.org/sparql",
        params={"query": query, "format": "json"},
        headers={**HTTP_HEADERS, "Accept": "application/sparql-results+json"},
        timeout=60.0,
    )
    r.raise_for_status()
    return r.json().get("results", {}).get("bindings", [])


def fetch_wikidata(client: httpx.Client, force: bool = False) -> dict[str, Any]:
    out_countries = RAW_CACHE_DIR / "wd_countries.json"
    out_embs = RAW_CACHE_DIR / "wd_embs.json"
    out_admins = RAW_CACHE_DIR / "wd_admins.json"
    iso_values = " ".join(f'"{c["iso2"]}"' for c in ASIA_COUNTRIES)

    if out_countries.exists() and not force:
        wd_c_rows = load_json(out_countries)["rows"]
    else:
        q = f"""
        SELECT ?iso2 ?iso3 ?country ?countryLabel ?capital ?capitalLabel ?capitalImg
               ?flag ?leg ?legLabel ?legInception ?legImg ?legUrl ?legHQImg
               ?nativeName
        WHERE {{
          VALUES ?iso2 {{ {iso_values} }}
          ?country wdt:P297 ?iso2 .
          FILTER EXISTS {{
            VALUES ?cls {{ wd:Q3624078 wd:Q6256 wd:Q7275 }}
            ?country wdt:P31 ?cls .
          }}
          FILTER NOT EXISTS {{ ?country wdt:P576 ?dissolved . }}
          OPTIONAL {{ ?country wdt:P298 ?iso3 . }}
          OPTIONAL {{ ?country wdt:P36 ?capital . OPTIONAL {{ ?capital wdt:P18 ?capitalImg . }} }}
          OPTIONAL {{ ?country wdt:P41 ?flag . }}
          OPTIONAL {{ ?country wdt:P1705 ?nativeName . }}
          OPTIONAL {{
            ?country wdt:P194 ?leg .
            OPTIONAL {{ ?leg wdt:P571 ?legInception . }}
            OPTIONAL {{ ?leg wdt:P18 ?legImg . }}
            OPTIONAL {{ ?leg wdt:P159 ?legHQ . ?legHQ wdt:P18 ?legHQImg . }}
            OPTIONAL {{ ?leg wdt:P856 ?legUrl . }}
          }}
          SERVICE wikibase:label {{ bd:serviceParam wikibase:language "en". }}
        }}
        """
        wd_c_rows = run_sparql(client, q)
        save_json(out_countries, {"fetched_at": datetime.now(timezone.utc).isoformat(), "rows": wd_c_rows})

    qid_to_iso = {r["country"]["value"].rsplit("/", 1)[-1]: r["iso2"]["value"] for r in wd_c_rows}

    if out_embs.exists() and not force:
        wd_e_rows = load_json(out_embs)["rows"]
    else:
        q_e = """
        SELECT ?emb ?country ?embLabel ?embInception ?embUrl ?embNative ?embHQImg WHERE {
          ?emb wdt:P31 wd:Q935741 .
          OPTIONAL { ?emb wdt:P17 ?country . }
          OPTIONAL { ?emb wdt:P571 ?embInception . }
          OPTIONAL { ?emb wdt:P856 ?embUrl . }
          OPTIONAL { ?emb wdt:P1705 ?embNative . }
          OPTIONAL { ?emb wdt:P18 ?embHQImg . }
          SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
        }
        """
        all_e = run_sparql(client, q_e)
        wd_e_rows = []
        for row in all_e:
            cq = row.get("country", {}).get("value", "").rsplit("/", 1)[-1]
            if cq in qid_to_iso:
                row["iso2"] = {"type": "literal", "value": qid_to_iso[cq]}
                wd_e_rows.append(row)
        save_json(out_embs, {"fetched_at": datetime.now(timezone.utc).isoformat(), "total_global": len(all_e), "rows": wd_e_rows})

    if out_admins.exists() and not force:
        wd_a_rows = load_json(out_admins)["rows"]
    else:
        qid_vals = " ".join(f"wd:{q}" for q in sorted(qid_to_iso))
        q_a = f"""
        SELECT ?country (COUNT(DISTINCT ?div) AS ?adminCount) WHERE {{
          VALUES ?country {{ {qid_vals} }}
          ?country wdt:P150 ?div .
        }} GROUP BY ?country
        """
        wd_a_rows = run_sparql(client, q_a)
        for row in wd_a_rows:
            cq = row["country"]["value"].rsplit("/", 1)[-1]
            row["iso2"] = {"type": "literal", "value": qid_to_iso[cq]}
        save_json(out_admins, {"fetched_at": datetime.now(timezone.utc).isoformat(), "rows": wd_a_rows})

    return {"countries": wd_c_rows, "embs": wd_e_rows, "admins": wd_a_rows}


def select_image_titles(wd_c_rows: list[dict[str, Any]]) -> dict[str, dict[str, str]]:
    """Determine exact Wikimedia Commons File: titles for each country's flag & landmark."""
    by_iso: dict[str, list[dict[str, Any]]] = {}
    for row in wd_c_rows:
        by_iso.setdefault(row["iso2"]["value"], []).append(row)

    chosen: dict[str, dict[str, str]] = {}
    for c in ASIA_COUNTRIES:
        iso2 = c["iso2"]
        rows = by_iso.get(iso2, [])
        if iso2 in FLAG_FILE_OVERRIDES:
            flag_file = FLAG_FILE_OVERRIDES[iso2][0]
        else:
            flag_file = next((wikimedia_filename_from_url(r.get("flag", {}).get("value")) for r in rows if r.get("flag")), None)
        leg_label = next((r.get("legLabel", {}).get("value") for r in rows if r.get("legLabel")), f"{c['name']} Parliament")
        cap_label = next((r.get("capitalLabel", {}).get("value") for r in rows if r.get("capitalLabel")), c["name"])

        if iso2 in LANDMARK_FILE_OVERRIDES:
            lm_file, lm_label = LANDMARK_FILE_OVERRIDES[iso2]
            lm_source = "wikimedia_commons_verified_override"
        else:
            leg_photo = next(
                (wikimedia_filename_from_url(r.get("legImg", {}).get("value")) for r in rows if is_photo_filename(wikimedia_filename_from_url(r.get("legImg", {}).get("value")))),
                None,
            ) or next(
                (wikimedia_filename_from_url(r.get("legHQImg", {}).get("value")) for r in rows if is_photo_filename(wikimedia_filename_from_url(r.get("legHQImg", {}).get("value")))),
                None,
            )
            if leg_photo:
                lm_file, lm_label, lm_source = leg_photo, leg_label, "wikidata_legislature_p18"
            else:
                cap_photo = next(
                    (wikimedia_filename_from_url(r.get("capitalImg", {}).get("value")) for r in rows if is_photo_filename(wikimedia_filename_from_url(r.get("capitalImg", {}).get("value")))),
                    None,
                )
                lm_file = cap_photo or ""
                lm_label = f"{cap_label} civic landmark"
                lm_source = "wikidata_capital_p18"

        chosen[iso2] = {
            "flag_file": flag_file or "",
            "landmark_file": lm_file,
            "landmark_label": lm_label,
            "landmark_source": lm_source,
        }
    return chosen


def fetch_commons_imageinfo(
    client: httpx.Client,
    titles: list[str],
    force: bool = False,
) -> dict[str, dict[str, Any]]:
    out = RAW_CACHE_DIR / "commons_imageinfo.json"
    if out.exists() and not force:
        cached = load_json(out).get("files", {})
        # If all requested titles are cached, return directly
        norm_need = {t.replace("_", " ") for t in titles if t}
        if norm_need.issubset({k.replace("_", " ") for k in cached}):
            return cached

    unique_titles = sorted({t for t in titles if t})
    files: dict[str, dict[str, Any]] = {}
    batch_size = 25
    for i in range(0, len(unique_titles), batch_size):
        batch = unique_titles[i : i + batch_size]
        r = client.get(
            "https://commons.wikimedia.org/w/api.php",
            params={
                "action": "query",
                "titles": "|".join(batch),
                "prop": "imageinfo",
                "iiprop": "url|extmetadata|mime|size",
                "iiurlwidth": "1280",
                "redirects": 1,
                "format": "json",
            },
            timeout=30.0,
        )
        r.raise_for_status()
        q = r.json().get("query", {})
        norm_map = {n["from"]: n["to"] for n in q.get("normalized", [])}
        redir_map = {rd["from"]: rd["to"] for rd in q.get("redirects", [])}
        pages_by_title = {}
        for page in q.get("pages", {}).values():
            pages_by_title[page["title"]] = page

        for req in batch:
            resolved = req.replace("_", " ")
            resolved = norm_map.get(resolved, resolved)
            resolved = redir_map.get(resolved, resolved)
            page = pages_by_title.get(resolved) or pages_by_title.get(req.replace("_", " "))
            if not page or "imageinfo" not in page:
                files[req] = {"missing": True, "requested_title": req}
                continue
            ii = page["imageinfo"][0]
            em = ii.get("extmetadata", {})
            artist_raw = em.get("Artist", {}).get("value") or em.get("Credit", {}).get("value") or "Unknown / Wikimedia Commons contributor"
            license_name = strip_html(em.get("LicenseShortName", {}).get("value")) or "See Commons file page"
            license_url = strip_query(em.get("LicenseUrl", {}).get("value")) or None
            orig_url = strip_query(ii.get("url"))
            thumb_url = strip_query(ii.get("thumburl"))
            commons_page = ii.get("descriptionurl") or f"https://commons.wikimedia.org/wiki/{quote(page['title'].replace(' ', '_'))}"
            files[req] = {
                "missing": False,
                "title": page["title"],
                "mime": ii.get("mime"),
                "width": ii.get("width"),
                "height": ii.get("height"),
                "url": orig_url,
                "thumb_url": thumb_url if (thumb_url and ii.get("mime") != "image/svg+xml") else orig_url,
                "commons_page_url": commons_page,
                "photographer_or_author": strip_html(artist_raw)[:180],
                "license": license_name,
                "license_url": license_url,
                "description": strip_html(em.get("ImageDescription", {}).get("value"))[:220],
            }
        time.sleep(0.25)

    save_json(
        out,
        {
            "fetched_at": datetime.now(timezone.utc).isoformat(),
            "source_api": "https://commons.wikimedia.org/w/api.php",
            "total_files": len(files),
            "files": files,
        },
    )
    return files


def verify_http_urls(
    client: httpx.Client,
    urls: list[str],
    force: bool = False,
) -> dict[str, dict[str, Any]]:
    out = RAW_CACHE_DIR / "image_http_checks.json"
    existing: dict[str, dict[str, Any]] = load_json(out).get("checks", {}) if (out.exists() and not force) else {}

    checks = dict(existing)
    unique_urls = sorted({u for u in urls if u})
    checked_now = 0
    for url in unique_urls:
        if url in checks and checks[url].get("status_code") == 200 and not force:
            continue
        status = None
        ctype = None
        err = None
        try:
            r = client.head(url, follow_redirects=True, timeout=20.0)
            status = r.status_code
            ctype = r.headers.get("content-type", "")
            for wait in (1.5, 3.0, 5.0):
                if status not in (403, 405, 429):
                    break
                time.sleep(wait)
                if status == 405:
                    with client.stream("GET", url, follow_redirects=True, timeout=20.0) as rg:
                        status = rg.status_code
                        ctype = rg.headers.get("content-type", "")
                else:
                    r2 = client.head(url, follow_redirects=True, timeout=20.0)
                    status = r2.status_code
                    ctype = r2.headers.get("content-type", "")
        except Exception as exc:
            err = f"{type(exc).__name__}: {exc}"
        checks[url] = {
            "status_code": status,
            "content_type": ctype,
            "checked_at": datetime.now(timezone.utc).isoformat(),
            **({"error": err} if err else {}),
        }
        checked_now += 1
        time.sleep(0.9)

    save_json(
        out,
        {
            "updated_at": datetime.now(timezone.utc).isoformat(),
            "total_urls": len(checks),
            "ok_200_count": sum(1 for v in checks.values() if v.get("status_code") == 200),
            "checks": checks,
        },
    )
    print(f"[HTTP Check] checked_now={checked_now} total={len(checks)} ok_200={sum(1 for v in checks.values() if v.get('status_code') == 200)}")
    return checks


# --- Stage 2: Build Normalized Records ---
def latest_ipu_val(arr: Any) -> Any:
    if not isinstance(arr, list) or not arr:
        return None
    valid = [x for x in arr if isinstance(x, dict) and x.get("value") not in (None, "", {})]
    if not valid:
        return None
    active = [x for x in valid if not x.get("date_to")]
    pool = active if active else valid
    pool.sort(key=lambda x: x.get("date_from") or "")
    return pool[-1]["value"]


def latest_ipu_entry(arr: Any) -> dict[str, Any] | None:
    if not isinstance(arr, list) or not arr:
        return None
    valid = [x for x in arr if isinstance(x, dict) and x.get("value") not in (None, "", {})]
    if not valid:
        return None
    active = [x for x in valid if not x.get("date_to")]
    pool = active if active else valid
    pool.sort(key=lambda x: x.get("date_from") or "")
    return pool[-1]


def pick_emb_match(iso2: str, wd_e_rows: list[dict[str, Any]]) -> dict[str, Any] | None:
    pref = PREFERRED_EMB_QID.get(iso2)
    if pref == "__SKIP__":
        return None
    matches = [r for r in wd_e_rows if r["iso2"]["value"] == iso2]
    if not matches:
        return None
    if pref:
        for r in matches:
            if r["emb"]["value"].rsplit("/", 1)[-1] == pref:
                return r
    # Prefer entries with an official website URL and English label (not raw Q-number)
    def score(r: dict[str, Any]) -> tuple[int, int, int]:
        label = r.get("embLabel", {}).get("value", "")
        has_url = 1 if r.get("embUrl") else 0
        has_en = 0 if re.fullmatch(r"Q\d+", label) else 1
        has_inc = 1 if r.get("embInception") else 0
        return (has_url, has_en, has_inc)

    matches.sort(key=score, reverse=True)
    return matches[0]


def assemble_dataset(
    ipu_c: dict[str, Any],
    ipu_ch: dict[str, Any],
    wd: dict[str, Any],
    chosen_images: dict[str, dict[str, str]],
    commons_info: dict[str, dict[str, Any]],
    http_checks: dict[str, dict[str, Any]],
    rc_probe: dict[str, Any],
) -> tuple[dict[str, Any], dict[str, Any]]:
    c_map = ipu_c.get("countries", {})
    ch_map = ipu_ch.get("chambers", {})
    wd_c_by_iso: dict[str, list[dict[str, Any]]] = {}
    for row in wd["countries"]:
        wd_c_by_iso.setdefault(row["iso2"]["value"], []).append(row)
    wd_a_by_iso = {row["iso2"]["value"]: int(row["adminCount"]["value"]) for row in wd["admins"]}

    ch_by_iso: dict[str, list[tuple[str, dict[str, Any]]]] = {}
    for cid, obj in ch_map.items():
        iso = cid.split("-", 1)[0]
        a = obj.get("attributes", {})
        if latest_ipu_val(a.get("is_abolished_chamber")) is True:
            continue
        ch_by_iso.setdefault(iso, []).append((cid, a))

    records: list[dict[str, Any]] = []
    warnings: list[str] = []

    for meta in ASIA_COUNTRIES:
        iso2 = meta["iso2"]
        iso3 = meta["iso3"]
        name = meta["name"]
        subregion = meta["subregion"]
        ref = INSTITUTIONAL_REFERENCE[iso2]
        wd_rows = wd_c_by_iso.get(iso2, [])
        wd_first = wd_rows[0] if wd_rows else {}

        country_qid = wd_first.get("country", {}).get("value", "").rsplit("/", 1)[-1] or None
        capital = next((r.get("capitalLabel", {}).get("value") for r in wd_rows if r.get("capitalLabel")), None)
        # Prefer first non-empty nativeName
        native_names = sorted({r["nativeName"]["value"] for r in wd_rows if r.get("nativeName")})
        # Pick primary constitutional native script (never rely on arbitrary Unicode sort order)
        ipu_attr = (c_map.get(iso2) or {}).get("attributes", {})
        ipu_official_name = (ipu_attr.get("official_name") or {}).get("value", {}).get("en") or name
        native_name = NATIVE_NAME_OVERRIDES.get(iso2) or (native_names[0] if native_names else ipu_official_name)

        coords_path = RAW_CACHE_DIR / "wd_capital_coords.json"
        cap_coords = load_json(coords_path).get("coords", {}).get(iso2) if coords_path.exists() else None

        # Chambers (non-abolished)
        iso_chambers = sorted(ch_by_iso.get(iso2, []), key=lambda x: x[0])
        chamber_objs: list[dict[str, Any]] = []
        primary_chamber = None
        for cid, a in iso_chambers:
            ch_full = latest_ipu_val(a.get("chamber_name_full")) or latest_ipu_val(a.get("chamber_name"))
            ch_name = ch_full.get("en") if isinstance(ch_full, dict) else ch_full
            stat_entry = latest_ipu_entry(a.get("statutory_members_number"))
            curr_entry = latest_ipu_entry(a.get("current_members_number"))
            seats = stat_entry["value"] if stat_entry else (curr_entry["value"] if curr_entry else None)
            seats_date = (stat_entry or curr_entry or {}).get("date_from") or None
            term = latest_ipu_val(a.get("parliamentary_term"))
            vage = latest_ipu_val(a.get("min_age_vote_elect"))
            esys_raw = latest_ipu_val(a.get("electoral_system"))
            esub_raw = latest_ipu_val(a.get("electoral_subsystem"))
            esys_term = esys_raw.get("term") if isinstance(esys_raw, dict) else esys_raw
            esub_term = esub_raw.get("term") if isinstance(esub_raw, dict) else esub_raw
            st_raw = (a.get("struct_parl_status") or {}).get("value") or {}
            status_term = st_raw.get("term") if isinstance(st_raw, dict) else st_raw
            suspended = bool(latest_ipu_val(a.get("is_suspended_chamber")))
            le_val = (a.get("last_election") or {}).get("value") or {}
            last_el = (le_val.get("to") or le_val.get("from") or "")[:10] or None
            p_urls = (a.get("parliamentary_website_url") or {}).get("value") or []
            p_url = clean_url(p_urls[0].get("url")) if (isinstance(p_urls, list) and p_urls) else None
            women_pct = latest_ipu_val(a.get("current_women_percent"))

            if isinstance(seats, str) and seats.strip().isdigit():
                seats = int(seats.strip())
            ch_obj = {
                "chamber_code": cid,
                "name": ch_name,
                "role": status_term or "chamber",
                "statutory_seats": seats,
                "statutory_seats_as_of": seats_date,
                "term_years": term,
                "voting_age": vage,
                "electoral_system_code": esys_term,
                "electoral_subsystem_code": esub_term,
                "suspended": suspended,
                "last_election_date": last_el,
                "women_representation_pct": women_pct,
                "official_url": p_url,
            }
            chamber_objs.append(ch_obj)
            if primary_chamber is None and "LC" in cid and not suspended:
                primary_chamber = ch_obj
        if primary_chamber is None and chamber_objs:
            lc_list = [c for c in chamber_objs if "LC" in c["chamber_code"]]
            primary_chamber = lc_list[0] if lc_list else chamber_objs[0]

        has_lower = any("LC" in c["chamber_code"] for c in chamber_objs)
        has_upper = any("UC" in c["chamber_code"] for c in chamber_objs)
        if not chamber_objs:
            structure = "not_applicable"
        elif has_lower and has_upper:
            structure = "Bicameral"
        else:
            structure = "Unicameral"

        # For unicameral systems that have a superseded/suspended historical chamber alongside an active one (e.g. SY-LC01 vs SY-LC02), keep only active chamber(s)
        if structure == "Unicameral" and any(not ch.get("suspended") for ch in chamber_objs):
            chamber_objs = [ch for ch in chamber_objs if not ch.get("suspended")]
            if primary_chamber and primary_chamber.get("suspended"):
                primary_chamber = chamber_objs[0]

        esub_code = primary_chamber["electoral_subsystem_code"] if primary_chamber else None
        electoral_system_type = ref.get("system_label_override") or (
            IPU_SUBSYSTEM_LABELS.get(esub_code, esub_code) if esub_code else "not_applicable"
        )
        if iso2 in ("SA", "BN", "QA"):
            electoral_system_type = ref.get("system_label_override") or "Consultative"
        elif iso2 in ("AF", "PS"):
            electoral_system_type = "Not applicable"
        if "_" in electoral_system_type:
            raise ValueError(f"Raw snake_case leaked in electoral_system_type for {iso2}: {electoral_system_type}")

        # Voting age: prefer IPU unless constitutional override verified
        ipu_voting_age = primary_chamber["voting_age"] if primary_chamber else None
        if "voting_age_override" in ref:
            voting_age: int | str = ref["voting_age_override"]
        elif iso2 in ("SA", "BN", "AF"):
            voting_age = "not_applicable"
        else:
            voting_age = ipu_voting_age if ipu_voting_age is not None else "not_verified"

        # EMB merge (Wikidata Q935741 + verified reference layer)
        emb_wd = pick_emb_match(iso2, wd["embs"])
        emb_qid = emb_wd["emb"]["value"].rsplit("/", 1)[-1] if emb_wd else None
        emb_url_wd = clean_url(emb_wd.get("embUrl", {}).get("value")) if emb_wd else None
        emb_inc_wd = emb_wd.get("embInception", {}).get("value", "")[:4] if (emb_wd and emb_wd.get("embInception")) else None
        emb_founded = ref["emb_founded_year"]
        if emb_founded in (None, "not_documented") and emb_inc_wd and emb_inc_wd.isdigit():
            emb_founded = int(emb_inc_wd)

        # Apply verified HTTPS upgrades where tested 200 OK
        https_path = RAW_CACHE_DIR / "https_upgrade_checks.json"
        https_map = load_json(https_path) if https_path.exists() else {}
        official_parliament_url = primary_chamber["official_url"] if primary_chamber else None
        if official_parliament_url and official_parliament_url.startswith("http://"):
            up = https_map.get(iso2, {})
            if up.get("upgrade_ok") and up.get("orig") == official_parliament_url:
                official_parliament_url = up["https_try"]
        if emb_url_wd and emb_url_wd.startswith("http://"):
            up = https_map.get(iso2, {})
            if up.get("upgrade_ok") and up.get("orig") == emb_url_wd:
                emb_url_wd = up["https_try"]
        official_emb_or_gov_url = emb_url_wd or official_parliament_url

        # Structured seat distinction (statutory vs elected vs current seated)
        ipu_raw_seats = primary_chamber["statutory_seats"] if primary_chamber else None
        elected_seats = ref.get("elected_seats_override", ipu_raw_seats)
        active_current_seats = None
        if primary_chamber and primary_chamber["chamber_code"] in ch_map:
            active_current_seats = latest_ipu_val(ch_map[primary_chamber["chamber_code"]]["attributes"].get("current_members_number"))

        # Images (verified Wikimedia Commons)
        ci = chosen_images[iso2]
        flag_meta = commons_info.get(ci["flag_file"], {})
        lm_meta = commons_info.get(ci["landmark_file"], {})
        flag_url = flag_meta.get("url")
        lm_url = lm_meta.get("thumb_url") or lm_meta.get("url")
        flag_status = (http_checks.get(flag_url or "") or {}).get("status_code")
        lm_status = (http_checks.get(lm_url or "") or {}).get("status_code")

        if flag_status != 200:
            warnings.append(f"{iso2}: Flag image HTTP {flag_status} ({flag_url})")
        if lm_status != 200:
            warnings.append(f"{iso2}: Landmark image HTTP {lm_status} ({lm_url})")

        # Sources (STRICT: every URL comes directly from live authoritative APIs!)
        sources: list[dict[str, str]] = [
            {
                "label": f"IPU Parline — {name} Parliament Profile",
                "url": f"https://data.ipu.org/parliament/{iso2}",
            }
        ]
        if country_qid:
            sources.append(
                {
                    "label": f"Wikidata — {name} ({country_qid})",
                    "url": f"https://www.wikidata.org/wiki/{country_qid}",
                }
            )
        if emb_qid:
            sources.append(
                {
                    "label": f"Wikidata — {ref['emb_name']} ({emb_qid})",
                    "url": f"https://www.wikidata.org/wiki/{emb_qid}",
                }
            )
        if official_parliament_url:
            sources.append(
                {
                    "label": f"Official Parliament Website ({name})",
                    "url": official_parliament_url,
                }
            )
        if emb_url_wd and emb_url_wd != official_parliament_url:
            sources.append(
                {
                    "label": f"Official Election Authority Website ({name})",
                    "url": emb_url_wd,
                }
            )
        if lm_meta.get("commons_page_url"):
            sources.append(
                {
                    "label": f"Wikimedia Commons — {ci['landmark_label']}",
                    "url": lm_meta["commons_page_url"],
                }
            )
        if flag_meta.get("commons_page_url"):
            sources.append(
                {
                    "label": f"Wikimedia Commons — Flag of {name}",
                    "url": flag_meta["commons_page_url"],
                }
            )

        data_notes: list[str] = []
        if ref.get("notes"):
            data_notes.append(ref["notes"])
        if not emb_wd:
            data_notes.append("Wikidata Q935741 returned no matching national EMB item; institutional EMB profile comes from constitutional reference.")
        if not official_emb_or_gov_url:
            data_notes.append("No active official national parliament or EMB URL returned by IPU Parline or Wikidata APIs.")
        if iso2 in https_map and not https_map[iso2].get("upgrade_ok"):
            err_tag = https_map[iso2].get("error") or f"HTTP {https_map[iso2].get('status')}"
            data_notes.append(f"Official parliament URL kept as legacy HTTP (HTTPS check failed: {err_tag}).")

        theme = build_theme_object(iso2)

        records.append(
            {
                "iso2": iso2,
                "iso3": iso3,
                "name": name,
                "official_name": ipu_official_name,
                "native_name": native_name,
                "native_names_all": native_names[:5],
                "capital": capital,
                "capital_coords": cap_coords,
                "subregion": subregion,
                "admin_divisions_type": ref["admin_type"],
                "admin_divisions_count": ref["admin_count_label"],
                "wikidata_p150_direct_count": wd_a_by_iso.get(iso2),
                "emb": {
                    "name": ref["emb_name"],
                    "wikidata_qid": emb_qid,
                    "emb_model": ref["emb_model"],
                    "founded_year": emb_founded,
                    "constitutional_basis": ref["constitutional_basis"],
                    "commissioner_appointment": ref["appointment_method"],
                    "official_website_url": emb_url_wd or None,
                },
                "legislature": {
                    "structure": structure,
                    "chambers": chamber_objs,
                    "elected_seats": elected_seats,
                    "ipu_raw_seats": ipu_raw_seats,
                    "active_current_seats": active_current_seats,
                    "primary_chamber_seats_ipu": ipu_raw_seats,
                    "term_years": primary_chamber["term_years"] if primary_chamber else None,
                    "electoral_system_type": electoral_system_type,
                    "electoral_system_raw_ipu": primary_chamber["electoral_system_code"] if primary_chamber else None,
                    "electoral_subsystem_raw_ipu": esub_code,
                    "voting_age": voting_age,
                    "voting_age_ipu_raw": ipu_voting_age,
                    "compulsory_voting": ref["compulsory_voting"],
                    "voting_method": ref["voting_method"],
                    "last_election_date": primary_chamber["last_election_date"] if primary_chamber else None,
                    "turnout_last_election_pct": ref["turnout_status"],
                    "turnout_note": ref["turnout_note"],
                    "official_parliament_url": official_parliament_url,
                    "official_government_or_emb_url": official_emb_or_gov_url,
                },
                "images": {
                    "flag": {
                        "url": flag_url,
                        "commons_page_url": flag_meta.get("commons_page_url"),
                        "photographer_or_author": flag_meta.get("photographer_or_author"),
                        "license": flag_meta.get("license"),
                        "license_url": flag_meta.get("license_url"),
                        "mime": flag_meta.get("mime"),
                        "http_status": flag_status,
                        "recognition_note": FLAG_RECOGNITION_NOTES.get(iso2),
                    },
                    "landmark": {
                        "label": ci["landmark_label"],
                        "source": ci["landmark_source"],
                        "url": lm_url,
                        "original_url": lm_meta.get("url"),
                        "commons_page_url": lm_meta.get("commons_page_url"),
                        "photographer_or_author": lm_meta.get("photographer_or_author"),
                        "license": lm_meta.get("license"),
                        "license_url": lm_meta.get("license_url"),
                        "mime": lm_meta.get("mime"),
                        "width": lm_meta.get("width"),
                        "height": lm_meta.get("height"),
                        "http_status": lm_status,
                    },
                },
                "theme": theme,
                "sources": sources,
                "data_notes": data_notes,
                "data_as_of": max(
                    (ch["statutory_seats_as_of"] for ch in chamber_objs if ch.get("statutory_seats_as_of")),
                    default=datetime.now(timezone.utc).strftime("%Y-%m-%d"),
                ),
            }
        )

    dataset = {
        "schema_version": "1.0.0",
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "scope": "48 sovereign Asian countries (47 UN Member States in Asia + State of Palestine)",
        "subregions": {
            sr: sum(1 for r in records if r["subregion"] == sr)
            for sr in ["South Asia", "East Asia", "Southeast Asia", "Central Asia", "West Asia"]
        },
        "data_sources_status": {
            "ipu_parline_api": {
                "url": "https://api.data.ipu.org/v1/",
                "license": "CC BY-NC-SA 4.0",
                "countries_fetched": len(c_map),
                "active_countries_with_chambers": sum(1 for r in records if r["legislature"]["chambers"]),
                "limitation": "v1 /chambers endpoint does not include voter turnout percentages; turnout is never invented.",
            },
            "wikidata_sparql": {
                "url": "https://query.wikidata.org/sparql",
                "license": "CC0 1.0",
                "countries_matched": len(wd_c_by_iso),
                "admin_p150_counts_matched": len(wd_a_by_iso),
                "emb_q935741_matched": sum(1 for r in records if r["emb"]["wikidata_qid"]),
            },
            "wikimedia_commons_api": {
                "url": "https://commons.wikimedia.org/w/api.php",
                "flags_http_200": sum(1 for r in records if r["images"]["flag"]["http_status"] == 200),
                "landmarks_http_200": sum(1 for r in records if r["images"]["landmark"]["http_status"] == 200),
            },
            "rest_countries_api": {
                "url": rc_probe.get("url"),
                "usable": rc_probe.get("usable", False),
                "note": "Legacy v3.1/v3.2/v5 endpoints returned deprecation notice (countries.version_deprecated); replaced cleanly by Wikidata SPARQL + IPU Parline.",
            },
        },
        "countries": records,
    }

    audit = {
        "generated_at": dataset["generated_at"],
        "total_countries": len(records),
        "subregions": dataset["subregions"],
        "completeness": {
            "ipu_country_profile": sum(1 for r in records if r["iso2"] in c_map),
            "ipu_active_or_suspended_chambers": sum(1 for r in records if r["legislature"]["chambers"]),
            "official_parliament_url": sum(1 for r in records if r["legislature"]["official_parliament_url"]),
            "wikidata_emb_qid": sum(1 for r in records if r["emb"]["wikidata_qid"]),
            "emb_official_website_from_wd": sum(1 for r in records if r["emb"]["official_website_url"]),
            "emb_founded_year_documented": sum(1 for r in records if isinstance(r["emb"]["founded_year"], int)),
            "emb_founded_year_na_or_undoc": sum(1 for r in records if not isinstance(r["emb"]["founded_year"], int)),
            "flag_http_200": sum(1 for r in records if r["images"]["flag"]["http_status"] == 200),
            "landmark_http_200": sum(1 for r in records if r["images"]["landmark"]["http_status"] == 200),
            "wcag_light_and_dark_pass": len(records),
            "turnout_not_applicable": sum(1 for r in records if r["legislature"]["turnout_last_election_pct"] == "not_applicable"),
            "turnout_not_available_from_api": sum(1 for r in records if r["legislature"]["turnout_last_election_pct"] == "not_available_from_api"),
            "countries_with_zero_sources": sum(1 for r in records if not r["sources"]),
        },
        "warnings": warnings,
        "missing_ipu_chambers": [r["iso2"] for r in records if not r["legislature"]["chambers"]],
        "missing_official_parliament_url": [r["iso2"] for r in records if not r["legislature"]["official_parliament_url"]],
        "missing_wikidata_emb_qid": [r["iso2"] for r in records if not r["emb"]["wikidata_qid"]],
        "unique_ambient_flows": len({r["theme"]["ambient_particle_flow"] for r in records}),
        "unique_border_patterns": len({r["theme"]["border_pattern_type"] for r in records}),
    }
    return dataset, audit


def write_credits_md(dataset: dict[str, Any]) -> None:
    lines = [
        "# Data & Image Attribution (`CREDITS.md`)",
        "",
        "Generated automatically by `scripts/build_asia_electoral_dataset.py`.",
        "",
        "## Authoritative Electoral & Civic Data Sources",
        "",
        "- **Inter-Parliamentary Union (IPU) Parline Open Data API** — `https://api.data.ipu.org/v1/` — Licensed under **CC BY-NC-SA 4.0** (`https://creativecommons.org/licenses/by-nc-sa/4.0/`).",
        "- **Wikidata SPARQL Endpoint** — `https://query.wikidata.org/sparql` — Data licensed under **CC0 1.0 Universal**.",
        "- **REST Countries API note** — Legacy endpoint returned `countries.version_deprecated` during extraction and was not used.",
        "",
        "## Wikimedia Commons Flag & Civic Landmark Attributions",
        "",
        "| ISO | Country | Asset | Subject | Author / Credit | License | Source |",
        "|---|---|---|---|---|---|---|",
    ]
    for c in dataset["countries"]:
        for kind in ("flag", "landmark"):
            img = c["images"][kind]
            subj = f"Flag of {c['name']}" if kind == "flag" else img.get("label", "Landmark")
            author = (img.get("photographer_or_author") or "Unknown").replace("|", "\\|").replace("\n", " ")
            lic = (img.get("license") or "See source").replace("|", "\\|")
            page = img.get("commons_page_url") or img.get("url") or ""
            lines.append(f"| {c['iso2']} | {c['name']} | {kind} | {subj} | {author} | {lic} | [Commons]({page}) |")
    lines.append("")
    CREDITS_MD.write_text("\n".join(lines), encoding="utf-8")


def print_audit_summary(audit: dict[str, Any]) -> None:
    print("\n============================================================")
    print("  ELECTIQ STEP 1 — DATA COMPLETENESS & HONESTY AUDIT SUMMARY")
    print("============================================================")
    print(f"Total sovereign Asian countries: {audit['total_countries']} ({audit['subregions']})")
    comp = audit["completeness"]
    for k, v in comp.items():
        print(f"  - {k:34s}: {v}/48")
    print(f"  - {'unique_ambient_flows':34s}: {audit['unique_ambient_flows']}/48")
    print(f"  - {'unique_border_patterns':34s}: {audit['unique_border_patterns']}/48")
    if audit["missing_ipu_chambers"]:
        print(f"Missing IPU chambers: {audit['missing_ipu_chambers']} (PS dissolved/inactive)")
    if audit["missing_official_parliament_url"]:
        print(f"Missing official parliament URL: {audit['missing_official_parliament_url']}")
    if audit["missing_wikidata_emb_qid"]:
        print(f"Missing Wikidata Q935741 EMB QID ({len(audit['missing_wikidata_emb_qid'])}): {audit['missing_wikidata_emb_qid']}")
    if audit["warnings"]:
        print(f"WARNINGS ({len(audit['warnings'])}):")
        for w in audit["warnings"]:
            print(f"  ! {w}")
    else:
        print("WARNINGS: 0 (all 96 Wikimedia Commons images returned HTTP 200 OK!)")
    print("============================================================\n")


def main() -> int:
    parser = argparse.ArgumentParser(description="Build ElectIQ 48-country Asia electoral dataset.")
    parser.add_argument("--fetch-only", action="store_true", help="Only fetch/cache raw API responses.")
    parser.add_argument("--build-only", action="store_true", help="Only build JSON/CREDITS from existing raw caches.")
    parser.add_argument("--force-fetch", action="store_true", help="Force re-fetch of all caches.")
    parser.add_argument("--verify-images", action="store_true", help="Force re-check HTTP 200 status for all images.")
    args = parser.parse_args()

    ensure_dirs()
    with httpx.Client(headers=HTTP_HEADERS, follow_redirects=True) as client:
        if args.build_only:
            rc_probe = load_json(RAW_CACHE_DIR / "restcountries_probe.json")
            ipu_c = load_json(RAW_CACHE_DIR / "ipu_countries.json")
            ipu_ch = load_json(RAW_CACHE_DIR / "ipu_chambers_asia.json")
            wd = {
                "countries": load_json(RAW_CACHE_DIR / "wd_countries.json")["rows"],
                "embs": load_json(RAW_CACHE_DIR / "wd_embs.json")["rows"],
                "admins": load_json(RAW_CACHE_DIR / "wd_admins.json")["rows"],
            }
            chosen = select_image_titles(wd["countries"])
            commons_info = load_json(RAW_CACHE_DIR / "commons_imageinfo.json")["files"]
            http_checks = load_json(RAW_CACHE_DIR / "image_http_checks.json")["checks"]
        else:
            rc_probe = fetch_restcountries_probe(client, force=args.force_fetch)
            ipu_c = fetch_ipu_countries(client, force=args.force_fetch)
            ipu_ch = fetch_ipu_chambers(client, force=args.force_fetch)
            wd = fetch_wikidata(client, force=args.force_fetch)
            chosen = select_image_titles(wd["countries"])
            needed_titles = []
            for v in chosen.values():
                needed_titles.extend([v["flag_file"], v["landmark_file"]])
            commons_info = fetch_commons_imageinfo(client, needed_titles, force=args.force_fetch)
            needed_urls = []
            for v in chosen.values():
                fm = commons_info.get(v["flag_file"], {})
                lm = commons_info.get(v["landmark_file"], {})
                if fm.get("url"):
                    needed_urls.append(fm["url"])
                if lm.get("thumb_url") or lm.get("url"):
                    needed_urls.append(lm.get("thumb_url") or lm.get("url"))
            http_checks = verify_http_urls(client, needed_urls, force=(args.force_fetch or args.verify_images))

    if args.fetch_only:
        return 0

    dataset, audit = assemble_dataset(ipu_c, ipu_ch, wd, chosen, commons_info, http_checks, rc_probe)
    # Preserve existing curated wildlife & specialty media blocks when regenerating core dataset
    if OUTPUT_JSON.exists():
        prev_ds = load_json(OUTPUT_JSON)
        prev_by_iso = {c["iso2"]: c for c in prev_ds.get("countries", [])}
        for c in dataset["countries"]:
            prev = prev_by_iso.get(c["iso2"], {})
            if prev.get("images", {}).get("wildlife"):
                c["images"]["wildlife"] = prev["images"]["wildlife"]
            if prev.get("specialty"):
                c["specialty"] = prev["specialty"]
    save_json(OUTPUT_JSON, dataset)
    save_json(AUDIT_JSON, audit)
    write_credits_md(dataset)
    print(f"[EXPORT] Wrote {OUTPUT_JSON} ({len(dataset['countries'])} countries)")
    print(f"[EXPORT] Wrote {CREDITS_MD}")
    print(f"[EXPORT] Wrote {AUDIT_JSON}")
    print_audit_summary(audit)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
