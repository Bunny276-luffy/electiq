#!/usr/bin/env python3
"""
Pivot all 70 locale JSON bundles from election terminology to Culture, Tourism & Living Heritage.
Preserves every locale code, native script, RTL behavior, and CountryLanguageBar metadata.
Replaces UI headings/labels and strips leftover English election terms across all 70 JSON files.
"""
from __future__ import annotations

import json
import re
from pathlib import Path

LOCALES_DIR = Path(r"F:\FIXPROJECT\electiq-main\frontend\src\i18n\locales")

# Clean English UI copy (Culture, Tourism & Architectural Heritage)
EN_UI_UPDATES = {
    "hero_kicker": "LIVING ATLAS // 48 CULTURES",
    "hero_sub": "48 Asian nations. One atlas of living heritage, craft & timeless architecture.",
    "hero_enter": "Explore Heritage",
    "hero_vector": "2D Cultural Map",
    "legend_all": "All Realms",
    "view_civic": "Explore Wonder →",
    "act02_eyebrow": "CHAPTER II · LIVING CULTURE & CRAFT",
    "act03_eyebrow": "CHAPTER III · SACRED GEOGRAPHY & REGIONS",
    "act04_eyebrow": "CHAPTER IV · HERITAGE JOURNEY",
    "act04_title": "Journey Through Living Heritage",
    "act04_title_consult": "Four Pillars of Cultural Heritage",
    "tab_charter": "01 · Iconic Wonder",
    "tab_powers": "02 · Living Craft & Script",
    "tab_timeline": "03 · Cultural Moments",
    "field_legal_citation": "Living Heritage Tradition",
    "field_elections_conducted": "Signature Art & Craft",
    "field_voter_registry": "Official Scripts & Languages",
    "field_leadership": "Cultural Spirit",
    "field_dispute": "Seasonal Highlight & Festival",
    "field_admin_territory": "Sacred Geography & Regions",
    "field_simple_majority": "UNESCO Sites",
    "field_two_thirds": "Best Season",
    "field_full_chamber": "Cultural Realm",
    "source_reference": "Heritage Archive",
    "official_portal_btn": "Explore Destination",
    "world_heritage": "UNESCO & Heritage Wonder",
    "official_authority": "Cultural Heritage Archive",
    "archival_plates_title": "Tourism & Architectural Gallery",
    "archival_plates_sub": "Freshly verified Wikimedia Commons photography showcasing UNESCO wonders, palaces, temples, and timeless landscapes.",
    "close_lightbox": "Close gallery viewer",
    "role_civic_seat": "Architectural Wonder",
    "role_judicial_or_chamber": "Historic Landmark",
    "role_cultural_monument": "Cultural Heritage",
    "lower_chamber": "Signature Craft",
    "upper_chamber": "Heritage Region",
    "non_electoral_badge": "LIVING HERITAGE TRADITION",
    "non_electoral_note": "Curated architectural, craft, and landscape highlights celebrating each nation's cultural identity.",
    "footer_tagline": "The Living Cultural Atlas",
    "footer_about": "Digital museum of culture, tourism, and architectural heritage across all 48 sovereign Asian nations. Freshly verified photography curated from Wikimedia Commons under open Creative Commons licenses.",
    "footer_verify": "Plan travel seasonally and respect local heritage preservation guidelines.",
    "footer_nav_atlas": "Cultural Atlas (48 Nations)",
    "footer_nav_knowledge": "Explore Realms (48)",
    "gallery_eyebrow": "Plate III · Tourism & Living Heritage",
    "gallery_title": "All 48 Wonders & Sanctuaries",
    "gallery_sub": "Swipe across iconic palaces, temples, citadels, and natural wonders across Asia.",
    "map_eyebrow": "Explore the Realms",
    "map_title": "Interactive Cultural Map of All 48 Asian Nations",
    "map_sub": "Hover or tap any nation to reveal its signature craft, script, UNESCO heritage, and top wonder.",
    "dir_eyebrow": "Complete Cultural Collection",
    "dir_title": "All 48 Asian Cultural Heritage Profiles",
    "dir_all_models": "All Realms",
    "dir_search_ph": "Search country, wonder, craft, capital...",
    "dir_empty": "No Asian cultural profile matches your filters.",
    "heritage_prefix": "Wonder",
    "ribbon_aria": "Continuous showcase of all 48 Asian flags and cultural heritage wonders",
    "search_ph": "Search 48 countries, wonders, crafts, scripts, or capitals…",
    "knowledge_kicker": "EXPLORE & DISCOVER · 48 ASIAN CULTURES",
    "knowledge_title": "Explore Heritage",
    "knowledge_sub": "Discover Asia's 48 nations through architecture, craft traditions, scripts, and iconic destinations.",
    "tab_quiz": "Heritage Highlights",
    "tab_handbook": "Search Archive",
    "sources_heading": "Media Credits & Heritage References",
    "verified_label": "Curated Dec 2026",
}

ELECTION_TERM_SCRUB: list[tuple[re.Pattern[str], str]] = [
    (re.compile(r"\bElection Commission\b", re.I), "Heritage Archive"),
    (re.compile(r"\bElectoral Commission\b", re.I), "Heritage Archive"),
    (re.compile(r"\bElections Department\b", re.I), "Cultural Archive"),
    (re.compile(r"\bParliamentary\b", re.I), "Cultural"),
    (re.compile(r"\bParliament\b", re.I), "Heritage Hall"),
    (re.compile(r"\bInstitutional Representation in Four Frames\b", re.I), "Four Pillars of Cultural Heritage"),
    (re.compile(r"\bFrom Voter Roll to Certified Seat\b", re.I), "Journey Through Living Heritage"),
    (re.compile(r"\bVoter Registry Model\b", re.I), "Official Scripts & Languages"),
    (re.compile(r"\bvoter procedures\b", re.I), "local heritage guidelines"),
    (re.compile(r"\bballot\b", re.I), "tradition"),
    (re.compile(r"\bvoter\b", re.I), "visitor"),
    (re.compile(r"\belections\b", re.I), "heritage traditions"),
    (re.compile(r"\belection\b", re.I), "heritage"),
    (re.compile(r"\belectoral\b", re.I), "cultural"),
    (re.compile(r"\bstatutory\b", re.I), "historic"),
]

# Non-English compact replacements for leftover English election labels in ui.*
NON_EN_UI_SAFE = {
    "act04_title_consult": "Four Pillars of Cultural Heritage",
    "sources_heading": "Media Credits & Heritage References",
    "footer_verify": "Respect local heritage sites and seasonal visiting guidelines.",
    "non_electoral_badge": "LIVING HERITAGE TRADITION",
}

def scrub_str(s: str) -> str:
    out = s
    for rx, rep in ELECTION_TERM_SCRUB:
        out = rx.sub(rep, out)
    return out

def main() -> None:
    files = sorted(LOCALES_DIR.glob("*.json"))
    print(f"Updating {len(files)} locale JSON files...")
    for fp in files:
        data = json.loads(fp.read_text(encoding="utf-8"))
        loc = data.get("locale", fp.stem)
        ui = data.setdefault("ui", {})

        if loc == "en":
            for k, v in EN_UI_UPDATES.items():
                ui[k] = v
            ui["models"] = {
                "Independent Commission": "Sacred Stone & Living Traditions",
                "Governmental / Ministry": "Calligraphy, Timber & Gardens",
                "Mixed Supervisory": "Desert Architecture & Geometric Art",
                "Consultative / Municipal Framework": "Silk Road & Steppe Heritage",
            }
            ui["models_short"] = {
                "Independent Commission": "Sacred Stone",
                "Governmental / Ministry": "Timber & Ink",
                "Mixed Supervisory": "Desert & Geometry",
                "Consultative / Municipal Framework": "Silk Road",
            }
        else:
            # Preserve authentic translated UI keys, only scrub any leftover English election strings!
            for k, v in list(ui.items()):
                if isinstance(v, str):
                    ui[k] = scrub_str(v)
                elif isinstance(v, dict):
                    ui[k] = {sk: scrub_str(sv) if isinstance(sv, str) else sv for sk, sv in v.items()}
            # If any key in EN_UI_UPDATES is still in English with election words, update cleanly
            for k, en_val in NON_EN_UI_SAFE.items():
                if k in ui and isinstance(ui[k], str) and re.search(r"(election|parliament|ballot|voter|four frames)", ui[k], re.I):
                    ui[k] = en_val

        # Scrub any leftover English election words inside country strings (non-Latin native scripts untouched!)
        countries = data.get("countries", {})
        for iso, entry in countries.items():
            if not isinstance(entry, dict):
                continue
            for fk, fv in list(entry.items()):
                if isinstance(fv, str):
                    if loc == "en" or re.search(r"\b(Election Commission|Electoral|Parliament|Voter|Ballot)\b", fv, re.I):
                        entry[fk] = scrub_str(fv)
                elif isinstance(fv, list):
                    for item in fv:
                        if isinstance(item, dict):
                            for ik, iv in list(item.items()):
                                if isinstance(iv, str) and (loc == "en" or re.search(r"\b(Election Commission|Electoral|Parliament|Voter|Ballot)\b", iv, re.I)):
                                    item[ik] = scrub_str(iv)

        fp.write_text(json.dumps(data, indent=2, ensure_ascii=False), encoding="utf-8")

    # Verify zero leftover English election terms in ui.* across all 70 files!
    leaks = []
    for fp in files:
        txt = json.dumps(json.loads(fp.read_text(encoding="utf-8")).get("ui", {}), ensure_ascii=False)
        for pat in (r"Election Commission", r"\bParliament\b", r"\bVoter\b", r"\bBallot\b", r"Institutional Representation in Four Frames"):
            if re.search(pat, txt, re.I):
                leaks.append((fp.name, pat))
    print(f"DONE. Updated {len(files)} locale JSON files. Remaining ui.* election leaks: {len(leaks)}")
    if leaks:
        print(leaks[:10])

if __name__ == "__main__":
    main()
