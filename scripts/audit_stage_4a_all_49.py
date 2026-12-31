#!/usr/bin/env python3
"""
Stage 4A Exhaustive 49-Page Automated Audit (scripts/audit_stage_4a_all_49.py)

Inspects:
  1. All 49 live routes (/ + all 48 /country/:iso2 routes AF -> YE) via Playwright Chromium
     - HTTP/route health, React errors, console errors, page errors
     - Layout overflow (scrollWidth > innerWidth)
     - UI anti-patterns ("0 UNESCO", mid-page map outlines, pure white/black leaks outside TM/KP,
       old-style hanging numerals instead of lining-nums)
  2. Full dataset JSON (frontend/src/data/asia_electoral_commissions.json):
     - All 240 non-flag images checked for strict `Place Name, City, State/Province, Country` naming
     - Raw camera junk (img3, DSC_, DSCF, PXL_, P9170507, CF008854, dates, trailing IDs, underscores)
     - Bad visual categories logged to `.cache_tmp/flagged_media_4a.json` for Stage 4B replacement:
       people/crowds/monks/processions, cars/traffic/avenues/roads, construction/electrical/powerlines/shacks,
       political assembly halls/monuments/statues, diagrams/maps/plans/ISS satellite/astronaut photos,
       museum reliefs/lintels/graffiti/elevators/ceilings/door-post sockets, animals/deer/birds,
       wrong-country photos, archival B&W/bombing photos.
  3. CREDITS.md sync check (240 Commons URLs + exact standardized title match).
  4. All 70 locale JSON bundles (missing keys vs en.json, English leaks, identical UI strings).
  5. All 48 country palettes in countrySpecs48.ts (TM white-only, KP obsidian-only, WCAG AA >= 4.5:1).

Outputs (strictly inside project folder, zero external writes):
  - .cache_tmp/stage_4a_audit.json
  - .cache_tmp/flagged_media_4a.json
"""
from __future__ import annotations

import argparse
import functools
import http.server
import json
import os
import re
import socketserver
import sys
import threading
import time
import urllib.parse
from pathlib import Path
from typing import Any

ROOT = Path(r"F:\FIXPROJECT\electiq-main")
DATASET_PATH = ROOT / "frontend" / "src" / "data" / "asia_electoral_commissions.json"
CREDITS_PATH = ROOT / "CREDITS.md"
LOCALES_DIR = ROOT / "frontend" / "src" / "i18n" / "locales"
SPECS_TS_PATH = ROOT / "frontend" / "src" / "components" / "countries" / "countrySpecs48.ts"
CULTURE_TS_PATH = ROOT / "frontend" / "src" / "data" / "countryCulture48.ts"
DIST_DIR = ROOT / "frontend" / "dist"
CACHE_DIR = ROOT / ".cache_tmp"
AUDIT_OUT = CACHE_DIR / "stage_4a_audit.json"
FLAGGED_OUT = CACHE_DIR / "flagged_media_4a.json"

# Ensure Playwright caches stay strictly inside project .cache_tmp/
os.environ.setdefault("PLAYWRIGHT_BROWSERS_PATH", str(CACHE_DIR / "pw-browsers")) if (CACHE_DIR / "pw-browsers").exists() else None
os.environ["TMP"] = str(CACHE_DIR / "temp")
os.environ["TEMP"] = str(CACHE_DIR / "temp")
(CACHE_DIR / "temp").mkdir(parents=True, exist_ok=True)

RAW_CAMERA_TITLE_RE = re.compile(
    r"(?i)(\bimg[_\s-]?\d+\b|\bdsc[f_]?\d*\b|\bpxl[_\s-]?\d+\b|\bcf\d{5,}\b|\bp\d{6,}\b|"
    r"\b\d{6}-[fFnNaA]-\w+|\b\d{4}[-_]\d{2}[-_]\d{2}\b|\b\d{2}-\d{4}\b|\b\d{8}[_-]\w+|"
    r"panoramio|_|\(\d{4,}\)|\.(?:jpe?g|png|webp|gif)$)"
)
RAW_CAMERA_FILE_RE = re.compile(
    r"(?i)(img[_\s-]?\d+|dsc[f_]?\d+|pxl[_\s-]?\d+|\bcf\d{5,}\b|\bp\d{6,}\b|"
    r"\b\d{6}-[fFnNaA]-\w+|panoramio|qobustan_giri)"
)

# Curated + keyword-based bad media flags (people, cars/traffic, shacks/powerlines/construction,
# political assembly halls/monuments, diagrams/maps/ISS/satellite, interiors/closeups/artifacts,
# animals/wrong country/archival disaster).
BAD_FILENAME_RULES: list[tuple[str, re.Pattern[str]]] = [
    ("political_assembly_hall_or_monument", re.compile(r"(?i)(mansudae_assembly_hall|mansudae_grand_monument|assembly_hall|juche_tower|communist_party|party_office)")),
    ("satellite_or_astronaut_imagery", re.compile(r"(?i)(iss\d{3}|astronaut_imagery|satellite|view_of_armenia)")),
    ("map_or_diagram", re.compile(r"(?i)(non_political_with_water_system|floor_?plan|ground_?plan|diagram|blueprint|locator|front,_back_and_side_views)")),
    ("animal_or_wildlife", re.compile(r"(?i)(axishirsche|hirsche|gulls?|deer|tiger|leopard|panda|eagle|bird|wildlife|fauna)")),
    ("people_or_crowd_or_monks", re.compile(r"(?i)(procession|men_at_the_market|buddhist_monks|monks_cleaning|stop_for_a_stretch|crowd|protest|demonstration|rally|portrait|soldier|police|tourists)")),
    ("cars_traffic_or_avenue_street", re.compile(r"(?i)(avenue|garashsyzlyk_av|ul-somoni|banksharq|bank_?sharq|traffic|cars|highway|freeway|street_view)")),
    ("construction_or_electrical_or_shack", re.compile(r"(?i)(under_construction|electrical_biuld|electrical_build|powerline|power_line|transformer|scaffolding|shack|slum|farmhouse)")),
    ("interior_or_closeup_or_artifact", re.compile(r"(?i)(door-post_socket|door_lintel|renovated_elevators|inner_dome|reception_hall|aedicule|graffiti|ceiling|unidentified_ruler|museum|bougainvillea|frescoes_in_chapel|crusader_graffiti)")),
    ("wrong_country", re.compile(r"(?i)(west_bengal,_india|yemen_highlands|wadi_rum)")),
    ("archival_disaster_or_vintage", re.compile(r"(?i)(bombing_1985|1880s|mayon_1928|1928_1|bw_|black_and_white)")),
    ("tourist_or_banned_legacy", re.compile(r"(?i)(al_khazneh|al_khaznah)")),
    ("raw_camera_filename", RAW_CAMERA_FILE_RE),
]

# Explicit per-(iso2, slot) visual audit findings verified by manual inspection of filenames & context
EXPLICIT_VISUAL_FLAGS: dict[tuple[str, str], tuple[str, list[str]]] = {
    ("BD", "landmark"): ("high", ["wrong_country: A_Sailboat_in_Sundarbans,_West_Bengal,_India_07.jpg is located in West Bengal, India — not Bangladesh"]),
    ("BD", "vault_0"): ("high", ["animal_or_wildlife: Axis deer (Axishirsche) in Sundarbans"]),
    ("BD", "vault_1"): ("medium", ["construction_or_shack: FarmHouseSunderban.JPG rustic shack scene, weak architectural landmark"]),
    ("IN", "vault_0"): ("medium", ["interior_or_closeup_or_artifact: Buddha statue cave interior close-up at Ajanta"]),
    ("IN", "vault_2"): ("medium", ["interior_or_closeup_or_artifact: Colonnaded cave interior at Ajanta"]),
    ("IR", "landmark"): ("high", ["construction_or_electrical_or_shack: Electrical_Biuld_03.jpg is an electrical building"]),
    ("IR", "specialty"): ("high", ["interior_or_closeup_or_artifact: Door-Post_Socket close-up stone fragment"]),
    ("CN", "landmark"): ("medium", ["raw_camera_filename: 62880-Beijing_(28682112036).jpg generic numbered street/square photo; replace with clean landmark"]),
    ("KP", "landmark"): ("high", ["political_assembly_hall_or_monument: Mansudae Assembly Hall (political assembly hall)"]),
    ("KP", "vault_0"): ("medium", ["political_assembly_hall_or_monument: Juche Tower ideological monument"]),
    ("KP", "vault_1"): ("high", ["political_assembly_hall_or_monument: Mansudae Grand Monument political statues"]),
    ("MN", "landmark"): ("high", ["satellite_or_astronaut_imagery: Iss071e133413_(cropped).jpg NASA ISS orbital photo"]),
    ("BN", "vault_0"): ("low", ["raw_camera_filename: contains DSCF1416 camera code in filename"]),
    ("ID", "vault_0"): ("high", ["archival_disaster_or_vintage: Borobudur_Bombing_1985.jpg archival bombing disaster photo"]),
    ("LA", "vault_1"): ("high", ["people_or_crowd_or_monks: Buddhist monks cleaning courtyard"]),
    ("PH", "landmark"): ("high", ["archival_disaster_or_vintage: Mayon_1928_1.jpg historical 1928 archival photo"]),
    ("PH", "vault_1"): ("high", ["interior_or_closeup_or_artifact: Bougainvillea flower close-up, not a landmark"]),
    ("SG", "landmark"): ("high", ["people_or_crowd_or_monks: 20250629_procession.jpg crowd procession"]),
    ("SG", "specialty"): ("high", ["interior_or_closeup_or_artifact: 20250629_ceiling.jpg interior temple ceiling"]),
    ("TL", "specialty"): ("high", ["raw_camera_filename: 110623-F-HS649-551 military photo code"]),
    ("KG", "vault_0"): ("medium", ["raw_camera_filename: Bishkek_P9170507_014 camera code street view"]),
    ("TJ", "landmark"): ("high", ["cars_traffic_or_avenue_street: Kulob,ul-Somoni.jpg street/avenue scene"]),
    ("TM", "landmark"): ("high", ["interior_or_closeup_or_artifact: Inner dome interior view of Turabeg Khanym Mausoleum"]),
    ("TM", "specialty"): ("high", ["cars_traffic_or_avenue_street: 10 Ýyl Abadanchylyk Avenue road/traffic"]),
    ("TM", "vault_0"): ("high", ["satellite_or_astronaut_imagery: Ashgabat Astronaut Imagery orbital photo"]),
    ("TM", "vault_1"): ("high", ["cars_traffic_or_avenue_street: Ashgabat-Garashsyzlyk Avenue road/traffic"]),
    ("TM", "vault_2"): ("high", ["raw_camera_filename: Ashgabat_IMG_5819 raw IMG code"]),
    ("AM", "specialty"): ("high", ["map_or_diagram: 3_Armenian_Gulls front/back/side bird diagram"]),
    ("AM", "vault_0"): ("high", ["satellite_or_astronaut_imagery: ISS006-E-42481 orbital satellite photo"]),
    ("AZ", "vault_0"): ("medium", ["raw_camera_filename: Qobustan_giriş_qayası_2026_(1).jpg entrance rock/sign"]),
    ("IQ", "landmark"): ("high", ["interior_or_closeup_or_artifact: Erbil Civilization Museum carved relief/statues"]),
    ("IQ", "specialty"): ("high", ["interior_or_closeup_or_artifact: Sulaymaniyah Museum door lintel artifact"]),
    ("IL", "specialty"): ("high", ["interior_or_closeup_or_artifact: Interior Aedicule tomb close-up"]),
    ("IL", "vault_2"): ("high", ["interior_or_closeup_or_artifact: Crusader graffiti wall close-up"]),
    ("JO", "vault_2"): ("medium", ["tourist_or_banned_legacy: Al_khazneh.jpg previously flagged Petra tourist crowd photo"]),
    ("LB", "vault_0"): ("low", ["raw_camera_filename: Batroun_port_IMG_1038.jpg raw IMG code in filename"]),
    ("LB", "vault_1"): ("high", ["raw_camera_filename: CF008854.jpg opaque camera code filename"]),
    ("OM", "landmark"): ("high", ["map_or_diagram: West_Asia_non_political_with_water_system.jpg diagram/map"]),
    ("OM", "vault_0"): ("high", ["wrong_country: Yemen_Highlands photo used in Oman slot"]),
    ("PS", "vault_1"): ("high", ["archival_disaster_or_vintage: Church_of_nativity_1880s.jpg 1880s archival B&W photo"]),
    ("QA", "vault_1"): ("high", ["construction_or_electrical_or_shack: Building under construction at Qanat Quartier"]),
    ("SA", "vault_2"): ("high", ["wrong_country: Wadi Rum is in Jordan, not Saudi Arabia"]),
    ("SY", "landmark"): ("high", ["cars_traffic_or_avenue_street: BankSharqAndBlueTower.jpg modern bank/street"]),
    ("SY", "vault_0"): ("high", ["interior_or_closeup_or_artifact: Azem Palace interior reception hall"]),
    ("TR", "vault_0"): ("high", ["interior_or_closeup_or_artifact: Galata Tower renovated elevator interior"]),
    ("YE", "vault_1"): ("high", ["people_or_crowd_or_monks: Qalansyah men at the market square"]),
    ("YE", "vault_2"): ("high", ["people_or_crowd_or_monks: Socotra stop for a stretch road/people photo"]),
    ("AE", "vault_2"): ("low", ["campus_photo: Abu Dhabi University Al Ain Campus — consider richer heritage wonder in 4B"]),
}

COUNTRY_ALIASES = {
    "Turkey": ("Turkey", "Türkiye"),
    "Timor-Leste": ("Timor-Leste", "East Timor"),
    "Brunei": ("Brunei", "Brunei Darussalam"),
    "South Korea": ("South Korea", "Republic of Korea"),
    "North Korea": ("North Korea", "DPRK"),
    "Palestine": ("Palestine", "State of Palestine"),
}


def hex_lum_and_sat(hex_color: str) -> tuple[float, float, float]:
    h = hex_color.lstrip("#")
    r, g, b = int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)
    lum = 0.2126 * r + 0.7152 * g + 0.0722 * b
    sat = (max(r, g, b) - min(r, g, b)) / max(1, max(r, g, b))
    # WCAG relative luminance
    def lin(c: int) -> float:
        s = c / 255.0
        return s / 12.92 if s <= 0.03928 else ((s + 0.055) / 1.055) ** 2.4
    rel = 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
    return lum, sat, rel


def wcag_ratio(a: str, b: str) -> float:
    la = hex_lum_and_sat(a)[2]
    lb = hex_lum_and_sat(b)[2]
    hi, lo = max(la, lb), min(la, lb)
    return (hi + 0.05) / (lo + 0.05)


WRONG_COUNTRY_PENDING_4B = {
    ("BD", "landmark"): "India",
    ("OM", "vault_0"): "Yemen",
    ("SA", "vault_2"): "Jordan",
}

def check_strict_title_format(title: str, country_name: str, iso2: str = "", slot: str = "") -> list[str]:
    issues: list[str] = []
    if not title or not title.strip():
        return ["empty_title"]
    if RAW_CAMERA_TITLE_RE.search(title):
        issues.append(f"raw_camera_or_junk_in_title: {title!r}")
    parts = [p.strip() for p in title.split(",") if p.strip()]
    if len(parts) != 4:
        issues.append(f"not_4_part_format({len(parts)} parts): {title!r}")
    else:
        expected_wrong = WRONG_COUNTRY_PENDING_4B.get((iso2, slot))
        aliases = COUNTRY_ALIASES.get(country_name, (country_name,))
        if parts[3] not in aliases and parts[3] != expected_wrong:
            issues.append(f"country_mismatch(expected {country_name!r}, got {parts[3]!r})")
        if len(set(p.lower() for p in parts)) < 3:
            issues.append(f"repetitive_location_parts: {title!r}")
    return issues


def audit_dataset_and_media(countries: list[dict[str, Any]], credits_text: str) -> tuple[dict[str, Any], list[dict[str, Any]]]:
    flagged_media: list[dict[str, Any]] = []
    naming_violations: list[dict[str, Any]] = []
    credits_missing: list[str] = []
    credits_title_mismatch: list[dict[str, str]] = []
    total_images = 0
    seen_urls: dict[str, list[str]] = {}

    for c in countries:
        iso = c["iso2"]
        cname = c["name"]
        lm = c["images"]["landmark"]
        sp = c["specialty"]
        mv = c["media_vault"]
        slots = [
            ("landmark", lm.get("label", ""), lm.get("url", ""), lm.get("commons_page") or lm.get("commons_page_url", ""), lm.get("width", 0), lm.get("height", 0)),
            ("specialty", sp.get("title", ""), sp.get("photo_url", ""), sp.get("commons_page") or sp.get("commons_page_url", ""), sp.get("width", 0), sp.get("height", 0)),
        ]
        for i, v in enumerate(mv):
            slots.append((f"vault_{i}", v.get("title", ""), v.get("url", ""), v.get("commons_page") or v.get("commons_page_url", ""), v.get("width", 0), v.get("height", 0)))

        for sname, title, url, cpage, w, h in slots:
            total_images += 1
            seen_urls.setdefault(url, []).append(f"{iso}/{sname}")
            fn = urllib.parse.unquote(url.rsplit("/", 1)[-1]) if url else ""

            # 1. Strict 4-part naming check
            n_issues = check_strict_title_format(title, cname, iso, sname)
            if n_issues:
                naming_violations.append({"iso2": iso, "country": cname, "slot": sname, "title": title, "issues": n_issues})

            # 2. CREDITS.md presence & title sync check
            if not cpage or cpage not in credits_text:
                credits_missing.append(f"{iso}/{sname}: {cpage}")
            else:
                expected_cell = f"| {title} |"
                # Check the line matching this commons_page
                for line in credits_text.splitlines():
                    if cpage in line:
                        if expected_cell not in line:
                            credits_title_mismatch.append({"iso2": iso, "slot": sname, "dataset_title": title, "credits_line": line[:180]})
                        break

            # 3. Bad photo content / camera junk audit
            reasons: list[str] = []
            severity = "none"
            exp = EXPLICIT_VISUAL_FLAGS.get((iso, sname))
            if exp:
                severity, exp_reasons = exp
                reasons.extend(exp_reasons)
            for rule_name, rx in BAD_FILENAME_RULES:
                if rx.search(fn):
                    tag = f"{rule_name}: filename matches {fn!r}"
                    if not any(rule_name in r for r in reasons):
                        reasons.append(tag)
                        if severity == "none":
                            severity = "low" if rule_name == "raw_camera_filename" else "high"
            if w and h:
                ar = w / max(1, h)
                if w < 1920 or h < 1080:
                    reasons.append(f"below_1080p: {w}x{h}")
                    if severity == "none":
                        severity = "medium"
                if ar < 1.30 or ar > 2.35:
                    reasons.append(f"aspect_ratio_out_of_range: {ar:.2f}")
                    if severity == "none":
                        severity = "medium"

            if reasons:
                flagged_media.append({
                    "iso2": iso,
                    "country": cname,
                    "slot": sname,
                    "current_title": title,
                    "filename": fn,
                    "url": url,
                    "commons_page": cpage,
                    "dimensions": f"{w}x{h}",
                    "severity": severity,
                    "reasons": reasons,
                    "replace_in_4b": severity in ("high", "medium"),
                })

    dup_urls = {u: locs for u, locs in seen_urls.items() if len(locs) > 1}
    media_summary = {
        "total_non_flag_images": total_images,
        "duplicate_urls": dup_urls,
        "naming_violation_count": len(naming_violations),
        "naming_violations_sample": naming_violations[:20],
        "flagged_media_count": len(flagged_media),
        "flagged_high": sum(1 for x in flagged_media if x["severity"] == "high"),
        "flagged_medium": sum(1 for x in flagged_media if x["severity"] == "medium"),
        "flagged_low": sum(1 for x in flagged_media if x["severity"] == "low"),
        "replace_in_4b_count": sum(1 for x in flagged_media if x["replace_in_4b"]),
        "credits_missing_count": len(credits_missing),
        "credits_missing": credits_missing[:20],
        "credits_title_mismatch_count": len(credits_title_mismatch),
        "credits_title_mismatch_sample": credits_title_mismatch[:15],
    }
    return media_summary, flagged_media


def audit_palettes() -> dict[str, Any]:
    specs_txt = SPECS_TS_PATH.read_text(encoding="utf-8")
    pattern = re.compile(
        r"iso2:\s*'([A-Z]{2})'[\s\S]*?mode:\s*'(light|dark)'[\s\S]*?"
        r"bg:\s*'(#[0-9A-Fa-f]{6})',\s*elev:\s*'(#[0-9A-Fa-f]{6})',\s*"
        r"ink:\s*'(#[0-9A-Fa-f]{6})',\s*muted:\s*'(#[0-9A-Fa-f]{6})',\s*"
        r"accent:\s*'(#[0-9A-Fa-f]{6})',\s*secondary:\s*'(#[0-9A-Fa-f]{6})'"
    )
    pure_whites = {"#FFFFFF", "#FAF9F6", "#F8F8F6", "#FEFEFE", "#FDFDFD", "#FCFCFC"}
    pure_blacks = {"#000000", "#050507", "#010101", "#020202", "#030303", "#040404"}
    white_leaks: list[dict[str, Any]] = []
    black_leaks: list[dict[str, Any]] = []
    low_sat_lights: list[dict[str, Any]] = []
    contrast_failures: list[dict[str, Any]] = []
    rows = []

    for m in pattern.finditer(specs_txt):
        iso, mode, bg, elev, ink, muted, accent, secondary = m.groups()
        bgu = bg.upper()
        lum, sat, _ = hex_lum_and_sat(bgu)
        rows.append({"iso2": iso, "mode": mode, "bg": bgu, "lum": round(lum, 1), "sat": round(sat, 3)})
        if bgu in pure_whites and iso != "TM":
            white_leaks.append({"iso2": iso, "bg": bgu, "lum": round(lum, 1), "sat": round(sat, 3)})
        if bgu in pure_blacks and iso != "KP":
            black_leaks.append({"iso2": iso, "bg": bgu, "lum": round(lum, 1), "sat": round(sat, 3)})
        if mode == "light" and iso != "TM" and (lum > 248 or sat < 0.025):
            low_sat_lights.append({"iso2": iso, "bg": bgu, "lum": round(lum, 1), "sat": round(sat, 3)})
        # Raw ink/bg check (note: buildPalette ensureAA adjusts muted/accent/secondary at runtime)
        if wcag_ratio(ink, bg) < 4.5:
            contrast_failures.append({"iso2": iso, "pair": "ink/bg", "ratio": round(wcag_ratio(ink, bg), 2)})

    tm = next((r for r in rows if r["iso2"] == "TM"), None)
    kp = next((r for r in rows if r["iso2"] == "KP"), None)
    return {
        "specs_parsed": len(rows),
        "tm_palette": tm,
        "kp_palette": kp,
        "pure_white_leaks_outside_tm": white_leaks,
        "pure_black_leaks_outside_kp": black_leaks,
        "near_pure_white_low_sat_lights_outside_tm": low_sat_lights,
        "raw_ink_bg_contrast_failures": contrast_failures,
    }


def audit_locales(countries: list[dict[str, Any]]) -> dict[str, Any]:
    en = json.loads((LOCALES_DIR / "en.json").read_text(encoding="utf-8"))
    en_ui = en.get("ui") or {}
    en_ui_keys = set(en_ui.keys())
    en_c_keys = set(en["countries"]["IN"].keys())
    all_isos = [c["iso2"] for c in countries]
    leak_re = re.compile(r"(Constitution of |, Article |Basic Law|Royal Decree|EST\.|Continue the Atlas|All 48 Sovereign States|Election Commission|Electoral Commission|Parliamentary|operates as a Independent)")
    fr_leak_re = re.compile(r"(Constitution of |Basic Law|Royal Decree|EST\.|Continue the Atlas|All 48 Sovereign States|Election Commission|Electoral Commission|Parliamentary|operates as a Independent)")

    files = sorted(LOCALES_DIR.glob("*.json"))
    missing_keys: dict[str, Any] = {}
    regex_leaks: list[dict[str, str]] = []
    identical_ui: dict[str, list[str]] = {}
    skip_same = {"atlas_brand", "brand_title"}
    cognate_allow = {
        "nav_atlas": {"az", "ceb", "fr", "id", "ilo", "jv", "kaa", "ku", "ms", "pt", "su", "tet", "tk", "tl", "tr", "uz"},
        "globe_pause": {"fr"},
    }

    for fp in files:
        code = fp.stem
        if code == "en":
            continue
        d = json.loads(fp.read_text(encoding="utf-8"))
        ui = d.get("ui") or {}
        c_map = d.get("countries") or {}
        miss_u = sorted(en_ui_keys - set(ui.keys()))
        if miss_u:
            missing_keys[f"{code}.ui"] = miss_u
        for k, ev in en_ui.items():
            if k in skip_same or code in cognate_allow.get(k, set()):
                continue
            if isinstance(ev, str) and ui.get(k) == ev:
                identical_ui.setdefault(k, []).append(code)
        active_rx = fr_leak_re if code == "fr" else leak_re
        for k, v in ui.items():
            if isinstance(v, str) and active_rx.search(v):
                regex_leaks.append({"locale": code, "path": f"ui.{k}", "value": v[:120]})
        for iso in all_isos:
            entry = c_map.get(iso)
            if not entry:
                missing_keys.setdefault(f"{code}.countries", []).append(iso)
                continue
            mk = sorted(en_c_keys - set(entry.keys()))
            if mk:
                missing_keys.setdefault(f"{code}.countries_fields", []).append(f"{iso}:{','.join(mk)}")
            for ck in ("legal_citation", "legal_summary", "leadership_and_tenure", "elections_conducted", "voter_registry_model", "dispute_adjudication"):
                val = str(entry.get(ck, ""))
                if active_rx.search(val):
                    regex_leaks.append({"locale": code, "path": f"{iso}.{ck}", "value": val[:120]})

    return {
        "locale_bundle_count": len(files),
        "missing_keys_count": len(missing_keys),
        "missing_keys": missing_keys,
        "english_regex_leak_count": len(regex_leaks),
        "english_regex_leaks_sample": regex_leaks[:25],
        "identical_to_english_ui_keys": {k: {"english": en_ui[k], "locale_count": len(v)} for k, v in sorted(identical_ui.items(), key=lambda x: -len(x[1]))},
        "total_identical_ui_occurrences": sum(len(v) for v in identical_ui.values()),
    }


def audit_source_antipatterns() -> dict[str, Any]:
    cult_txt = CULTURE_TS_PATH.read_text(encoding="utf-8")
    zero_unesco_isos = []
    curr_iso = None
    for line in cult_txt.splitlines():
        m = re.match(r"\s+([A-Z]{2}):\s*\{", line)
        if m:
            curr_iso = m.group(1)
        if "unescoCount: 0" in line and curr_iso:
            zero_unesco_isos.append(curr_iso)

    src = ROOT / "frontend" / "src"
    unconditional_unesco_renders = []
    oldstyle_hits = []
    midpage_map_hits = []
    for p in src.rglob("*"):
        if not p.is_file() or p.suffix not in {".ts", ".tsx", ".css"} or "locales" in str(p):
            continue
        txt = p.read_text(encoding="utf-8", errors="ignore")
        rel = str(p.relative_to(ROOT)).replace("\\", "/")
        for idx, line in enumerate(txt.splitlines(), 1):
            if "unescoCount" in line and "countryCulture48.ts" not in rel:
                unconditional_unesco_renders.append(f"{rel}:{idx}: {line.strip()[:120]}")
            if re.search(r"oldstyle-nums", line, re.I):
                oldstyle_hits.append(f"{rel}:{idx}: {line.strip()[:120]}")
            if "MapBlock" in line or "StyledTerritoryMap" in line or "SovereignGeographyStage" in line:
                midpage_map_hits.append(f"{rel}:{idx}: {line.strip()[:120]}")

    return {
        "zero_unesco_countries": zero_unesco_isos,
        "unesco_count_render_sites": unconditional_unesco_renders,
        "oldstyle_nums_css_hits": oldstyle_hits,
        "map_render_sites_count": len(midpage_map_hits),
        "map_render_sites_sample": midpage_map_hits[:20],
    }


class QuietSPAHandler(http.server.SimpleHTTPRequestHandler):
    def do_GET(self) -> None:
        # Serve index.html for SPA routes (paths without a file extension)
        parsed = urllib.parse.urlparse(self.path)
        fs_path = Path(self.directory) / parsed.path.lstrip("/")
        if parsed.path != "/" and not fs_path.exists() and "." not in parsed.path.rsplit("/", 1)[-1]:
            self.path = "/index.html"
        super().do_GET()

    def log_message(self, format: str, *args: Any) -> None:
        return


def audit_live_49_pages(countries: list[dict[str, Any]]) -> dict[str, Any]:
    if not (DIST_DIR / "index.html").exists():
        return {"skipped": True, "reason": "frontend/dist/index.html not found — run npm run build first"}

    from playwright.sync_api import sync_playwright

    handler = functools.partial(QuietSPAHandler, directory=str(DIST_DIR))
    socketserver.TCPServer.allow_reuse_address = True
    httpd = socketserver.TCPServer(("127.0.0.1", 0), handler)
    port = httpd.server_address[1]
    thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    thread.start()

    routes = ["/"] + [f"/country/{c['iso2']}?nopreloader=1" for c in countries]
    page_results: list[dict[str, Any]] = []
    console_errors_all: list[dict[str, str]] = []
    overflow_pages: list[dict[str, Any]] = []
    zero_unesco_pages: list[str] = []
    bg_leak_pages: list[dict[str, Any]] = []
    hanging_num_pages: list[dict[str, Any]] = []
    midpage_map_pages: list[str] = []
    broken_routes: list[dict[str, Any]] = []

    try:
        with sync_playwright() as p:
            launch_err = None
            browser = None
            for ch in ("chrome", "msedge", None):
                try:
                    if ch:
                        browser = p.chromium.launch(headless=True, channel=ch, args=["--no-sandbox"])
                    else:
                        browser = p.chromium.launch(headless=True, args=["--no-sandbox"])
                    break
                except Exception as exc:
                    launch_err = exc
            if browser is None:
                raise RuntimeError(f"Could not launch Chromium/Chrome/Edge: {launch_err}")
            context = browser.new_context(viewport={"width": 1440, "height": 900}, device_scale_factor=1)
            # Block external network requests inside offline audit so pages settle instantaneously
            # while still auditing layout, typography, palette, DOM, console errors, and overflow.
            context.route("**/*", lambda route: route.continue_() if route.request.url.startswith(f"http://127.0.0.1:{port}") or route.request.url.startswith("data:") or route.request.url.startswith("blob:") else route.abort())
            page = context.new_page()
            page.set_default_timeout(12000)

            for idx, rpath in enumerate(routes):
                iso = "HOME" if rpath == "/" else rpath.split("/")[2].split("?")[0]
                page_console_errs: list[str] = []
                page_uncaught: list[str] = []

                def on_console(msg: Any) -> None:
                    if msg.type == "error":
                        txt = msg.text
                        # Ignore aborted external image/font fetch noise from offline route interception
                        if "net::ERR_FAILED" in txt or "Failed to load resource" in txt:
                            return
                        page_console_errs.append(txt[:200])

                def on_pageerror(err: Any) -> None:
                    page_uncaught.append(str(err)[:200])

                page.on("console", on_console)
                page.on("pageerror", on_pageerror)

                url = f"http://127.0.0.1:{port}{rpath}"
                status = 0
                try:
                    resp = page.goto(url, wait_until="domcontentloaded")
                    status = resp.status if resp else 0
                    page.wait_for_selector("h1", timeout=6000)
                    page.wait_for_timeout(150)

                    info = page.evaluate("""() => {
                        const h1 = document.querySelector('h1');
                        const scrollW = document.documentElement.scrollWidth;
                        const innerW = window.innerWidth;
                        const txt = document.body.innerText || '';
                        const hasZeroUnesco = /\\b0\\s+UNESCO\\b/i.test(txt) || /\\b0\\nUNESCO/i.test(txt);
                        const rootEl = document.querySelector('.sc-root') || document.body;
                        const bg = getComputedStyle(rootEl).backgroundColor;
                        const mapEls = document.querySelectorAll('.sgs-geo-ltr-wrap, .sc-map-frame, .fm-geo-wrap');
                        const numEls = Array.from(document.querySelectorAll('.tabular-nums, .ci-ed-num, .ci-ed-ledger-val, .sc-margin-big-num, .sc-pull-num, .sc-fr-index, .sc-vault-num'));
                        const nonLining = [];
                        for (const el of numEls) {
                            const fvn = getComputedStyle(el).fontVariantNumeric || '';
                            if (fvn.includes('oldstyle') || !fvn.includes('lining-nums')) {
                                nonLining.push({ cls: (el.className || '').toString().slice(0, 40), fvn });
                                if (nonLining.length >= 3) break;
                            }
                        }
                        const bodyTxt = txt.slice(0, 200);
                        return {
                            h1: h1 ? h1.textContent.trim().slice(0, 80) : '',
                            scrollW,
                            innerW,
                            overflow: scrollW > innerW + 1,
                            hasZeroUnesco,
                            bg,
                            mapCount: mapEls.length,
                            nonLining,
                            hasErrorText: /Country Not Found|Something went wrong/i.test(bodyTxt),
                        };
                    }""")
                except Exception as exc:
                    info = {"error": str(exc)[:200], "h1": "", "overflow": False, "hasZeroUnesco": False, "bg": "", "mapCount": 0, "nonLining": [], "hasErrorText": True}

                page.remove_listener("console", on_console)
                page.remove_listener("pageerror", on_pageerror)

                if status >= 400 or info.get("error") or not info.get("h1") or info.get("hasErrorText"):
                    broken_routes.append({"iso2": iso, "route": rpath, "status": status, "h1": info.get("h1"), "error": info.get("error")})
                if page_console_errs or page_uncaught:
                    console_errors_all.append({"iso2": iso, "console": "; ".join(page_console_errs[:3]), "pageerror": "; ".join(page_uncaught[:3])})
                if info.get("overflow"):
                    overflow_pages.append({"iso2": iso, "scrollW": info["scrollW"], "innerW": info["innerW"], "delta": info["scrollW"] - info["innerW"]})
                if info.get("hasZeroUnesco"):
                    zero_unesco_pages.append(iso)
                bg_str = info.get("bg", "")
                if iso not in ("HOME", "TM", "KP") and bg_str in ("rgb(255, 255, 255)", "rgb(250, 249, 246)", "rgb(248, 248, 246)", "rgb(0, 0, 0)", "rgb(5, 5, 7)"):
                    bg_leak_pages.append({"iso2": iso, "bg": bg_str})
                if info.get("nonLining"):
                    hanging_num_pages.append({"iso2": iso, "samples": info["nonLining"]})
                if iso != "HOME" and info.get("mapCount", 0) > 0:
                    midpage_map_pages.append(iso)

                page_results.append({
                    "iso2": iso,
                    "status": status,
                    "h1": info.get("h1", ""),
                    "overflow_px": max(0, (info.get("scrollW", 0) - info.get("innerW", 0))),
                    "bg": bg_str,
                    "zero_unesco": bool(info.get("hasZeroUnesco")),
                    "map_outline_count": info.get("mapCount", 0),
                    "non_lining_count": len(info.get("nonLining", [])),
                    "console_err_count": len(page_console_errs) + len(page_uncaught),
                })

            browser.close()
    finally:
        httpd.shutdown()
        httpd.server_close()

    return {
        "pages_crawled": len(page_results),
        "broken_routes_count": len(broken_routes),
        "broken_routes": broken_routes,
        "console_error_pages_count": len(console_errors_all),
        "console_errors": console_errors_all[:20],
        "overflow_pages_count": len(overflow_pages),
        "overflow_pages": overflow_pages,
        "zero_unesco_pages_count": len(zero_unesco_pages),
        "zero_unesco_pages": zero_unesco_pages,
        "pure_bg_leak_pages_count": len(bg_leak_pages),
        "pure_bg_leak_pages": bg_leak_pages,
        "non_lining_numeral_pages_count": len(hanging_num_pages),
        "non_lining_numeral_pages_sample": hanging_num_pages[:10],
        "midpage_map_outline_pages_count": len(midpage_map_pages),
        "midpage_map_outline_pages": midpage_map_pages,
        "pages": page_results,
    }


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--skip-browser", action="store_true", help="Skip live Playwright crawl of 49 pages")
    args = parser.parse_args()

    t0 = time.time()
    dataset = json.loads(DATASET_PATH.read_text(encoding="utf-8"))
    countries = dataset["countries"]
    credits_text = CREDITS_PATH.read_text(encoding="utf-8")

    media_summary, flagged_media = audit_dataset_and_media(countries, credits_text)
    palette_summary = audit_palettes()
    locale_summary = audit_locales(countries)
    source_summary = audit_source_antipatterns()
    browser_summary = {"skipped": True} if args.skip_browser else audit_live_49_pages(countries)

    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    FLAGGED_OUT.write_text(
        json.dumps(
            {
                "stage": "4A",
                "generated_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
                "total_flagged": len(flagged_media),
                "replace_in_4b_count": sum(1 for x in flagged_media if x["replace_in_4b"]),
                "flagged_media": flagged_media,
            },
            indent=2,
            ensure_ascii=False,
        ),
        encoding="utf-8",
    )

    report = {
        "stage": "4A",
        "generated_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "elapsed_sec": round(time.time() - t0, 2),
        "media_and_credits": media_summary,
        "palettes": palette_summary,
        "locales_70": locale_summary,
        "source_antipatterns": source_summary,
        "live_49_pages": browser_summary,
    }
    AUDIT_OUT.write_text(json.dumps(report, indent=2, ensure_ascii=False), encoding="utf-8")

    print("=== STAGE 4A AUDIT SUMMARY ===")
    print(f"Report: {AUDIT_OUT.relative_to(ROOT)}")
    print(f"Flagged Media: {FLAGGED_OUT.relative_to(ROOT)}")
    print(f"Media: {media_summary['total_non_flag_images']} total | naming violations={media_summary['naming_violation_count']} | flagged={media_summary['flagged_media_count']} (high={media_summary['flagged_high']}, med={media_summary['flagged_medium']}, low={media_summary['flagged_low']}) | replace_in_4b={media_summary['replace_in_4b_count']}")
    print(f"CREDITS.md: missing={media_summary['credits_missing_count']} | title_mismatch={media_summary['credits_title_mismatch_count']}")
    print(f"Palettes: parsed={palette_summary['specs_parsed']} | white_leaks={len(palette_summary['pure_white_leaks_outside_tm'])} | black_leaks={len(palette_summary['pure_black_leaks_outside_kp'])} | low_sat_lights={len(palette_summary['near_pure_white_low_sat_lights_outside_tm'])} | contrast_fails={len(palette_summary['raw_ink_bg_contrast_failures'])}")
    print(f"Locales: bundles={locale_summary['locale_bundle_count']} | missing_keys={locale_summary['missing_keys_count']} | regex_leaks={locale_summary['english_regex_leak_count']} | identical_ui_occ={locale_summary['total_identical_ui_occurrences']}")
    print(f"Zero-UNESCO countries ({len(source_summary['zero_unesco_countries'])}): {source_summary['zero_unesco_countries']}")
    if not browser_summary.get("skipped"):
        print(f"Live 49 Pages: crawled={browser_summary['pages_crawled']} | broken={browser_summary['broken_routes_count']} | console_errs={browser_summary['console_error_pages_count']} | overflow={browser_summary['overflow_pages_count']} | zero_unesco={browser_summary['zero_unesco_pages_count']} | bg_leaks={browser_summary['pure_bg_leak_pages_count']} | non_lining_nums={browser_summary['non_lining_numeral_pages_count']} | midpage_maps={browser_summary['midpage_map_outline_pages_count']}")
    print(f"Elapsed: {report['elapsed_sec']}s")


if __name__ == "__main__":
    main()
