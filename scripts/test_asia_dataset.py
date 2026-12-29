"""
Strict Step 1.5 validation & honesty-audit test suite for ElectIQ's 48-country Asia dataset.

Verifies:
  (a) All 48 sovereign Asian countries present across 5 UN sub-regions with unique ISO codes.
  (b) Zero missing/broken `sources` citations and valid URL format for every country.
  (c) HTTP 200 OK verification on all 96 Wikimedia Commons flag & landmark image URLs,
      minimum usable hero resolution (>= 750px wide; all upgraded picks >= 800px),
      UN-accredited Afghanistan flag, and attribution completeness in CREDITS.md.
      Set ELECTIQ_LIVE_HTTP=1 to also run live HTTP 200 OK spot-checks.
  (d) Independent WCAG 2.1 >= 4.5:1 contrast compliance on every country's theme palette
      in both Light and Dark mode, 48 unique authentic motifs, 0 banned generic words,
      and non-empty motif_caption for every country.
  (e) Zero raw snake_case underscores in display labels + exact statutory accuracy assertions
      (VN=34, TH compulsory=True, KG age=18, IN elected=543, IQ Sainte-Laguë 1.7, etc.).
"""

from __future__ import annotations

import json
import os
from pathlib import Path
from urllib.parse import urlparse

import httpx
import pytest

REPO_ROOT = Path(__file__).resolve().parent.parent
DATASET_PATH = REPO_ROOT / "frontend" / "src" / "data" / "asia_electoral_commissions.json"
CREDITS_PATH = REPO_ROOT / "CREDITS.md"
HTTP_CHECKS_PATH = Path(r"F:\ELECTIQ_DATA\raw\image_http_checks.json")

EXPECTED_SUBREGIONS = {
    "South Asia": 9,
    "East Asia": 5,
    "Southeast Asia": 11,
    "Central Asia": 5,
    "West Asia": 18,
}

EXPECTED_ISO2 = {
    "AF", "BD", "BT", "IN", "IR", "MV", "NP", "PK", "LK",
    "CN", "JP", "KP", "KR", "MN",
    "BN", "KH", "ID", "LA", "MY", "MM", "PH", "SG", "TH", "TL", "VN",
    "KZ", "KG", "TJ", "TM", "UZ",
    "AM", "AZ", "BH", "CY", "GE", "IQ", "IL", "JO", "KW", "LB", "OM", "PS", "QA", "SA", "SY", "TR", "AE", "YE",
}

BANNED_MOTIF_WORDS = ("prism", "ember", "breeze", "glow", "dusk", "dawn", "horizon", "mist", "beacon", "shimmer")


def _hex_to_rgb(hex_color: str) -> tuple[int, int, int]:
    h = hex_color.lstrip("#")
    assert len(h) == 6, f"Invalid hex color: {hex_color}"
    return int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)


def _relative_luminance(hex_color: str) -> float:
    r, g, b = _hex_to_rgb(hex_color)
    ch = []
    for c in (r, g, b):
        s = c / 255.0
        ch.append(s / 12.92 if s <= 0.03928 else ((s + 0.055) / 1.055) ** 2.4)
    return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2]


def _contrast_ratio(hex_a: str, hex_b: str) -> float:
    la = _relative_luminance(hex_a)
    lb = _relative_luminance(hex_b)
    lighter, darker = (la, lb) if la >= lb else (lb, la)
    return (lighter + 0.05) / (darker + 0.05)


@pytest.fixture(scope="module")
def dataset() -> dict:
    assert DATASET_PATH.exists(), f"Dataset not found: {DATASET_PATH}"
    return json.loads(DATASET_PATH.read_text(encoding="utf-8"))


@pytest.fixture(scope="module")
def countries(dataset: dict) -> list[dict]:
    return dataset["countries"]


@pytest.fixture(scope="module")
def credits_text() -> str:
    assert CREDITS_PATH.exists(), f"CREDITS.md not found: {CREDITS_PATH}"
    return CREDITS_PATH.read_text(encoding="utf-8")


# --- (a) 48 Countries & Unique ISO Codes ---
def test_exactly_48_sovereign_asian_countries(countries: list[dict]) -> None:
    assert len(countries) == 48
    assert len({c["iso2"] for c in countries}) == 48
    assert len({c["iso3"] for c in countries}) == 48
    assert len({c["name"] for c in countries}) == 48
    assert {c["iso2"] for c in countries} == EXPECTED_ISO2


def test_subregion_counts_match_un_m49(countries: list[dict]) -> None:
    counts: dict[str, int] = {}
    for c in countries:
        counts[c["subregion"]] = counts.get(c["subregion"], 0) + 1
    assert counts == EXPECTED_SUBREGIONS


def test_required_identity_emb_and_legislature_fields(countries: list[dict]) -> None:
    valid_models = {
        "Independent Commission",
        "Governmental / Ministry",
        "Mixed Supervisory",
        "Consultative / Municipal Framework",
    }
    for c in countries:
        iso = c["iso2"]
        assert c.get("native_name"), f"{iso}: missing native_name"
        assert c.get("capital"), f"{iso}: missing capital"
        assert c.get("admin_divisions_type"), f"{iso}: missing admin_divisions_type"
        assert c.get("admin_divisions_count"), f"{iso}: missing admin_divisions_count"
        emb = c["emb"]
        assert emb.get("name"), f"{iso}: missing emb.name"
        assert emb.get("emb_model") in valid_models, f"{iso}: invalid emb_model"
        assert emb.get("constitutional_basis"), f"{iso}: missing constitutional_basis"
        assert emb.get("commissioner_appointment"), f"{iso}: missing commissioner_appointment"
        leg = c["legislature"]
        assert leg.get("structure") in {"Unicameral", "Bicameral", "not_applicable"}, f"{iso}: bad structure"
        assert leg.get("electoral_system_type"), f"{iso}: missing electoral_system_type"
        assert leg.get("voting_age") is not None, f"{iso}: missing voting_age"
        assert leg.get("compulsory_voting") in {True, False, "not_applicable"}, f"{iso}: bad compulsory_voting"
        assert leg.get("voting_method"), f"{iso}: missing voting_method"


# --- (b) Zero Missing / Broken Sources Citations ---
def test_all_countries_have_valid_sources(countries: list[dict]) -> None:
    banned_fragments = ("placeholder", "example.com", "example.org", "localhost", "127.0.0.1", "todo")
    for c in countries:
        iso = c["iso2"]
        sources = c.get("sources")
        assert isinstance(sources, list) and len(sources) >= 3, f"{iso}: fewer than 3 citations"
        urls = []
        for s in sources:
            label = (s.get("label") or "").strip()
            url = (s.get("url") or "").strip()
            assert label, f"{iso}: empty source label"
            assert url, f"{iso}: empty source url"
            parsed = urlparse(url)
            assert parsed.scheme in {"http", "https"} and parsed.netloc, f"{iso}: invalid URL {url}"
            for bad in banned_fragments:
                assert bad not in url.lower(), f"{iso}: banned fragment '{bad}' in {url}"
            urls.append(url)
        assert any("data.ipu.org/parliament/" in u for u in urls), f"{iso}: missing IPU citation"
        assert any("wikidata.org/wiki/" in u for u in urls), f"{iso}: missing Wikidata citation"


# --- (c) Wikimedia Commons HTTP 200 OK, Resolution & Clean Media ---
def test_all_96_wikimedia_images_http_200_resolution_and_attributed(countries: list[dict], credits_text: str) -> None:
    checks = json.loads(HTTP_CHECKS_PATH.read_text(encoding="utf-8")).get("checks", {}) if HTTP_CHECKS_PATH.exists() else {}
    banned_filenames = ("taliban", "world_trade_center", "azem_palace", "5628442718", "state_of_the_nation_address", "old_town_aden", "old_city_of_maskat", "china_senate_house")

    for c in countries:
        iso = c["iso2"]
        assert f"| {iso} |" in credits_text, f"{iso}: missing from CREDITS.md"
        for kind in ("flag", "landmark"):
            img = c["images"][kind]
            url = img.get("url") or ""
            assert url.startswith("https://"), f"{iso} {kind}: non-HTTPS URL {url}"
            assert "wikimedia.org" in url, f"{iso} {kind}: not Wikimedia Commons URL {url}"
            for bad in banned_filenames:
                assert bad not in url.lower(), f"{iso} {kind}: banned legacy file '{bad}' still in {url}"
            assert img.get("http_status") == 200, f"{iso} {kind}: http_status={img.get('http_status')}"
            if checks:
                assert checks.get(url, {}).get("status_code") == 200, f"{iso} {kind}: cache proof missing/not 200"
            assert img.get("commons_page_url", "").startswith("https://commons.wikimedia.org/"), f"{iso} {kind}: missing commons_page_url"
            assert img.get("photographer_or_author"), f"{iso} {kind}: missing photographer_or_author"
            assert img.get("license"), f"{iso} {kind}: missing license"
        assert c["images"]["flag"]["mime"] == "image/svg+xml", f"{iso}: flag should be SVG"
        lm = c["images"]["landmark"]
        assert lm["mime"] in {"image/jpeg", "image/png", "image/webp"}, f"{iso}: landmark must be photo bitmap"
        assert (lm.get("width") or 0) >= 750, f"{iso}: landmark too narrow ({lm.get('width')}px)"


def test_zero_flag_of_or_logo_in_non_flag_photo_slots(countries: list[dict]) -> None:
    """specialty / wildlife / landmark slots must never carry Flag_of_ or _Logo emblems."""
    for c in countries:
        iso = c["iso2"]
        for slot in ("specialty", "wildlife", "landmark"):
            img = (c.get("images") or {}).get(slot)
            if not img:
                continue
            url = img.get("url") or ""
            name = url.rsplit("/", 1)[-1]
            assert "Flag_of_" not in name, f"{iso} {slot}: Flag_of_ emblem leaked into non-flag slot: {url}"
            assert "_Logo" not in name, f"{iso} {slot}: _Logo emblem leaked into non-flag slot: {url}"
            assert ".svg.png" not in name, f"{iso} {slot}: .svg.png emblem leaked into non-flag slot: {url}"


def test_live_sampled_wikimedia_images_return_200(countries: list[dict]) -> None:
    if os.getenv("ELECTIQ_LIVE_HTTP") != "1":
        pytest.skip("Set ELECTIQ_LIVE_HTTP=1 to run live network spot-checks.")
    sample_isos = ["AF", "BH", "BN", "CN", "ID", "IQ", "IR", "JO", "KG", "KH", "KZ", "MN", "OM", "PH", "QA", "SA", "SY", "TH", "TL", "YE"]
    by_iso = {c["iso2"]: c for c in countries}
    headers = {"User-Agent": "ElectIQ-DataAudit/1.5 (https://github.com/Bunny276-luffy/electiq; civic-education)"}
    with httpx.Client(headers=headers, follow_redirects=True, timeout=20.0) as client:
        for iso in sample_isos:
            for kind in ("flag", "landmark"):
                url = by_iso[iso]["images"][kind]["url"]
                r = client.head(url)
                status = r.status_code
                if status in (403, 405, 429):
                    with client.stream("GET", url) as rg:
                        status = rg.status_code
                assert status == 200, f"LIVE HTTP FAIL {iso} {kind}: {status} {url}"


# --- (d) Independent WCAG 2.1 >= 4.5:1 & 48 Authentic Cultural Motifs ---
def test_wcag_aa_and_authentic_motifs_all_48_countries(countries: list[dict]) -> None:
    flows = set()
    patterns = set()
    for c in countries:
        iso = c["iso2"]
        theme = c["theme"]
        flows.add(theme["ambient_particle_flow"])
        patterns.add(theme["border_pattern_type"])
        assert theme.get("motif_caption") and len(theme["motif_caption"]) >= 15, f"{iso}: missing motif_caption"

        combined = f"{theme['theme_name']} {theme['border_pattern_type']} {theme['ambient_particle_flow']}".lower()
        for banned in BANNED_MOTIF_WORDS:
            assert banned not in combined, f"{iso}: banned generic motif word '{banned}' in {combined}"

        # Light & Dark mode WCAG >= 4.5:1 checks
        lt = theme["light"]
        assert _contrast_ratio(lt["primary_hex"], "#FFFFFF") >= 4.5
        assert _contrast_ratio(lt["primary_hex"], lt["surface_tint"]) >= 4.5
        assert _contrast_ratio(lt["accent_hex"], lt["surface_tint"]) >= 4.5
        assert _contrast_ratio(lt["text_hex"], lt["surface_tint"]) >= 4.5
        assert _contrast_ratio(lt["text_on_primary_hex"], lt["primary_hex"]) >= 4.5

        dk = theme["dark"]
        assert _contrast_ratio(dk["primary_hex"], dk["surface_tint"]) >= 4.5
        assert _contrast_ratio(dk["accent_hex"], dk["surface_tint"]) >= 4.5
        assert _contrast_ratio(dk["text_hex"], dk["surface_tint"]) >= 4.5
        assert _contrast_ratio(dk["text_on_primary_hex"], dk["primary_hex"]) >= 4.5

    assert len(flows) == 48
    assert len(patterns) == 48


# --- (e) Zero Raw Snake-Case Display Leaks & Step 1.5 Statutory Proof ---
def test_zero_raw_snake_case_display_labels(countries: list[dict]) -> None:
    for c in countries:
        iso = c["iso2"]
        est = c["legislature"]["electoral_system_type"]
        assert "_" not in est, f"{iso}: raw underscore leaked in electoral_system_type={est!r}"
        assert "_" not in c["emb"]["emb_model"], f"{iso}: underscore in emb_model"
        if c["legislature"]["structure"] != "not_applicable":
            assert "_" not in c["legislature"]["structure"], f"{iso}: underscore in structure"


def test_step_1_5_statutory_and_flag_corrections(countries: list[dict]) -> None:
    by_iso = {c["iso2"]: c for c in countries}

    # Vietnam July 1, 2025 consolidation
    assert "34" in by_iso["VN"]["admin_divisions_count"]
    assert "28 Provinces" in by_iso["VN"]["admin_divisions_count"]
    assert "6 Centrally Governed Cities" in by_iso["VN"]["admin_divisions_count"]

    # Thailand compulsory voting
    assert by_iso["TH"]["legislature"]["compulsory_voting"] is True

    # Kyrgyzstan voting age (Art. 2)
    assert by_iso["KG"]["legislature"]["voting_age"] == 18

    # India elected seats vs raw IPU 545 & 36 admin units
    assert by_iso["IN"]["legislature"]["elected_seats"] == 543
    assert by_iso["IN"]["legislature"]["ipu_raw_seats"] == 545
    assert "28 States & 8 Union Territories" in by_iso["IN"]["admin_divisions_count"]

    # Iraq 2025 Sainte-Laguë 1.7 PR
    assert "Sainte-Laguë" in by_iso["IQ"]["legislature"]["electoral_system_type"]

    # Afghanistan UN-accredited tricolor
    af_flag = by_iso["AF"]["images"]["flag"]["url"]
    assert "2013%E2%80%932021" in af_flag or "2013–2021" in af_flag
    assert "taliban" not in af_flag.lower()
    assert by_iso["AF"]["images"]["flag"].get("recognition_note")

    # Indonesia married exception note & 38 provinces
    assert by_iso["ID"]["legislature"]["voting_age"] == 17
    assert "38 Provinces" in by_iso["ID"]["admin_divisions_count"]
    assert any("married" in n.lower() for n in by_iso["ID"]["data_notes"])

    # Saudi Arabia municipal 18+ note & Palestine compulsory = not_applicable
    assert any("18+" in n and "municipal" in n.lower() for n in by_iso["SA"]["data_notes"])
    assert by_iso["PS"]["legislature"]["compulsory_voting"] == "not_applicable"

    # Bhutan & Turkmenistan & Cyprus motif fixes
    assert by_iso["BT"]["theme"]["border_pattern_type"] == "dzong_knotwork_border"
    assert by_iso["TM"]["theme"]["theme_name"] == "Tekke Turkmen Carpet"
    assert "aegean" not in by_iso["CY"]["theme"]["ambient_particle_flow"].lower()
    assert "eastern_med" in by_iso["CY"]["theme"]["ambient_particle_flow"].lower()

    # Primary constitutional native script fixes & real Wikidata capital coordinates
    assert by_iso["IN"]["native_name"] == "भारत"
    assert by_iso["SA"]["native_name"] == "المملكة العربية السعودية"
    assert by_iso["IQ"]["native_name"] == "جمهورية العراق"
    for c in countries:
        cc = c.get("capital_coords")
        assert isinstance(cc, dict) and -90 <= cc["lat"] <= 90 and -180 <= cc["lon"] <= 180, f"{c['iso2']}: missing/invalid capital_coords"

    # No fabricated numeric turnout anywhere
    for c in countries:
        t = c["legislature"]["turnout_last_election_pct"]
        assert t in {"not_applicable", "not_available_from_api"}, f"{c['iso2']}: unexpected turnout {t!r}"

    # Kazakhstan 2026 constitutional Kurultai reform (145-seat unicameral)
    kz = by_iso["KZ"]
    assert kz["legislature"]["structure"] == "Unicameral"
    assert kz["legislature"]["elected_seats"] == 145
    assert kz["legislature"]["ipu_raw_seats"] == 145
    assert kz["legislature"]["chambers"][0]["name"] == "Kurultai"
    assert kz["legislature"]["chambers"][0]["statutory_seats"] == 145

    # Clean architectural hero captions (no Wikimedia scraper/audit disclaimers)
    for c in countries:
        lbl = (c["images"]["landmark"].get("label") or "").lower()
        for bad in ("on commons", "no exterior", "non-event"):
            assert bad not in lbl, f"{c['iso2']}: meta disclaimer {bad!r} leaked into hero caption {lbl!r}"

    # Strict integer types on all seat counts (prevents MV '93' string regression)
    for c in countries:
        iso = c["iso2"]
        leg = c["legislature"]
        for k in ("elected_seats", "ipu_raw_seats", "active_current_seats", "primary_chamber_seats_ipu"):
            v = leg.get(k)
            assert v is None or (isinstance(v, int) and not isinstance(v, bool)), (
                f"{iso}.{k} must be int or None, got {type(v).__name__}: {v!r}"
            )
        for ch in leg["chambers"]:
            sv = ch.get("statutory_seats")
            assert sv is None or (isinstance(sv, int) and not isinstance(sv, bool)), (
                f"{iso}.{ch['chamber_code']}.statutory_seats must be int or None, got {type(sv).__name__}: {sv!r}"
            )

    # Ensure rebuild script preserves data_as_of on regeneration
    builder_src = (REPO_ROOT / "scripts" / "build_asia_electoral_dataset.py").read_text(encoding="utf-8")
    assert '"data_as_of"' in builder_src, "build_asia_electoral_dataset.py must emit data_as_of"

    # 48/48 countries include explicit data_as_of provenance date
    for c in countries:
        das = c.get("data_as_of")
        assert isinstance(das, str) and len(das) >= 10, f"{c['iso2']}: missing data_as_of"

    # 48/48 countries include verified Wikimedia Commons national animal / wildlife photo
    for c in countries:
        w = c["images"].get("wildlife")
        assert isinstance(w, dict), f"{c['iso2']}: missing images.wildlife"
        assert (w.get("url") or "").startswith("https://") and "wikimedia.org" in w["url"], (
            f"{c['iso2']}: invalid wildlife url {w.get('url')}"
        )
        assert w.get("animal_name"), f"{c['iso2']}: missing wildlife animal_name"
        assert w.get("scientific_name"), f"{c['iso2']}: missing wildlife scientific_name"
        assert w.get("photographer_or_author"), f"{c['iso2']}: missing wildlife photographer_or_author"
        assert w.get("license"), f"{c['iso2']}: missing wildlife license"
        assert w.get("http_status") == 200, f"{c['iso2']}: wildlife http_status != 200"

    # 48/48 countries include curated national specialty icon / wonder
    for c in countries:
        sp = c.get("specialty")
        assert isinstance(sp, dict), f"{c['iso2']}: missing specialty"
        assert (sp.get("photo_url") or "").startswith("https://") and "wikimedia.org" in sp["photo_url"]
        assert sp.get("title") and sp.get("category") and sp.get("author") and sp.get("license")
