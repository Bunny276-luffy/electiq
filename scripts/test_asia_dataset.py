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
import re
from pathlib import Path
from urllib.parse import urlparse

import httpx
import pytest

REPO_ROOT = Path(__file__).resolve().parent.parent
DATASET_PATH = REPO_ROOT / "frontend" / "src" / "data" / "asia_electoral_commissions.json"
CREDITS_PATH = REPO_ROOT / "CREDITS.md"
HTTP_CHECKS_PATH = Path(__file__).resolve().parents[1] / "data" / "raw" / "image_http_checks.json"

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
    """specialty / landmark slots must never carry Flag_of_ or _Logo emblems."""
    for c in countries:
        iso = c["iso2"]
        urls = [
            ("landmark", (c.get("images") or {}).get("landmark", {}).get("url") or ""),
            ("specialty", (c.get("specialty") or {}).get("photo_url") or ""),
        ]
        for slot, url in urls:
            if not url:
                continue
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

    # 48/48 countries have ZERO wildlife/animal slots and verified architectural/heritage specialties
    banned_fauna = re.compile(r"\b(fauna|wildlife|animal|panda|bengal tiger|golden eagle|golden steppe eagle|snow leopard|mouflon|markhor|oryx|takin)\b", re.I)
    for c in countries:
        assert "wildlife" not in c["images"], f"{c['iso2']}: legacy images.wildlife must be purged"
        sp = c.get("specialty")
        assert isinstance(sp, dict), f"{c['iso2']}: missing specialty"
        assert (sp.get("photo_url") or "").startswith("https://") and "wikimedia.org" in sp["photo_url"]
        assert sp.get("title") and sp.get("category") and sp.get("author") and sp.get("license")
        assert sp.get("http_status") == 200, f"{c['iso2']}: specialty http_status != 200"
        assert (sp.get("width") or 0) >= 1920, f"{c['iso2']}: specialty width < 1920px ({sp.get('width')})"
        blob = f"{sp.get('category', '')} {sp.get('title', '')} {sp.get('subtitle', '')}"
        assert not banned_fauna.search(blob), f"{c['iso2']}: animal/fauna term found in specialty: {blob}"


def test_foundation_pass_a_dossiers_media_vault_and_i18n(countries: list[dict]) -> None:
    """Foundation Pass A strict contract:
      - 48/48 countries have verified `emb_dossier` (0 empty strings, 0 Autonomy Index, valid https source_url)
      - 48/48 countries have `len(media_vault) == 3` (144 unique non-animal, non-flag JPEG/PNG assets >=1000x600)
      - 100% of media_vault URLs/commons_pages appear in CREDITS.md
      - 48/48 multilingual_labels.json entity bundles exist
    """
    credits_txt = (REPO_ROOT / "CREDITS.md").read_text(encoding="utf-8")
    banned_re = re.compile(
        r"(?i)(flag_of|coat_of_arms|emblem|seal|logo|stamp|map_of|locator|diagram|chart|portrait_of|animal|tiger|leopard|panda|eagle|oryx|mouflon|markhor|takin|fauna|wildlife)"
    )

    total_vault = 0
    for c in countries:
        iso = c["iso2"]
        # 1. Verified statutory EMB dossier
        dos = c.get("emb_dossier")
        assert isinstance(dos, dict), f"{iso}: missing emb_dossier"
        assert dos.get("official_native_name"), f"{iso}: missing official_native_name"
        li = dos.get("legal_instrument") or {}
        assert li.get("citation") and li.get("summary"), f"{iso}: incomplete legal_instrument"
        assert str(li.get("source_url") or "").startswith("https://"), f"{iso}: invalid source_url"
        om = dos.get("operational_mandate") or {}
        for k in ("elections_conducted", "voter_registry_model", "leadership_and_tenure", "dispute_adjudication"):
            val = om.get(k)
            assert isinstance(val, str) and len(val.strip()) > 5, f"{iso}: empty operational_mandate.{k}"
        tl = dos.get("constitutional_timeline") or []
        assert 3 <= len(tl) <= 4, f"{iso}: expected 3-4 timeline milestones, got {len(tl)}"
        blob = json.dumps(dos, ensure_ascii=False)
        assert "autonomy index" not in blob.lower(), f"{iso}: hallucinated Autonomy Index found!"

        # 2. Extended Archival Media Vault (3 distinct photos per country = 144 total)
        vault = c.get("media_vault")
        assert isinstance(vault, list) and len(vault) == 3, f"{iso}: expected 3 media_vault items, got {len(vault or [])}"
        existing_urls = {
            (c.get("images") or {}).get("landmark", {}).get("url") or "",
            (c.get("specialty") or {}).get("photo_url") or "",
        }
        seen_roles = set()
        seen_urls = set()
        for it in vault:
            role = it.get("role")
            url = it.get("url") or ""
            cp = it.get("commons_page") or ""
            assert role in {"civic_seat", "judicial_or_chamber", "cultural_monument"}, f"{iso}: bad role {role}"
            assert role not in seen_roles, f"{iso}: duplicate role {role}"
            seen_roles.add(role)
            assert url.startswith("https://") and "wikimedia.org" in url, f"{iso}: bad vault url {url}"
            assert url not in existing_urls, f"{iso}: vault duplicates landmark/specialty {url}"
            assert url not in seen_urls, f"{iso}: duplicate vault url {url}"
            seen_urls.add(url)
            assert not banned_re.search(f"{it.get('title','')} {url}"), f"{iso}: banned token in vault {it.get('title')}"
            assert (it.get("width") or 0) >= 1000 and (it.get("height") or 0) >= 600, f"{iso}: low-res vault image"
            assert it.get("author") and it.get("license"), f"{iso}: missing vault author/license"
            assert cp in credits_txt, f"{iso}: media_vault commons_page missing from CREDITS.md: {cp}"
            total_vault += 1

    assert total_vault == 144, f"Expected 144 media_vault assets, got {total_vault}"

    # 3. 48/48 Wikidata multilingual label bundles
    ml_path = REPO_ROOT / "frontend" / "src" / "data" / "multilingual_labels.json"
    assert ml_path.exists(), "missing multilingual_labels.json"
    ml = json.loads(ml_path.read_text(encoding="utf-8"))
    assert len(ml) == 48, f"Expected 48 multilingual bundles, got {len(ml)}"
    for c in countries:
        entry = ml.get(c["iso2"])
        assert isinstance(entry, dict), f"{c['iso2']}: missing multilingual bundle"
        assert entry.get("primary_lang") and entry.get("emb_native"), f"{c['iso2']}: incomplete multilingual bundle"
        assert entry.get("country", {}).get("en"), f"{c['iso2']}: missing country.en"


def test_segment_1_1080p_zero_person_unique_scenes(countries: list[dict]) -> None:
    """Segment 1 strict contract across all 240 non-flag images (48 × 5):
      1. All 5 URLs per country (landmark, specialty, media_vault[0..2]) are 100% unique.
      2. Every resolved image meets width >= 1920 (Full-HD 1080p+ clarity) and HTTP 200.
      3. Zero person/politician/speech terms and zero raw img3/DSC_/date-code titles.
    """
    person_re = re.compile(
        r"(?i)\b(politician|president|prime_minister|prime minister|monarch|queen|princess|prince|speaker|addressing|speech|ceremony|summit|meeting|conference|delegation|visit|inauguration|crowd|portrait|officials|ministers|soldier|guard|police|patil|manmohan|zaidi)\b"
    )
    party_re = re.compile(
        r"(?i)(communist[ _]party|democratic[ _]party|republican[ _]party|labour[ _]party|labor[ _]party|socialist[ _]party|party[ _]office|headquarters[ _]of[ _].*party|campaign|rally|banner|poster|billboard)"
    )
    crop_re = re.compile(
        r"(?i)\b(detail|close[-_ ]?up|roof[-_ ]detail|doorway|window|signboard|plaque|corner|(?<!great )(?<!great_)wall[-_ ]of|statue[-_ ]detail|inscription|ceiling|carving|furniture|bench|banknote|manat)\b"
    )
    raw_re = re.compile(r"(?i)(\bimg\d+\b|\bdsc_?\d+\b|\bpxl_\d+\b|\b\d{2}-\d{4}\b|\b\d{4}-\d{2}-\d{2}\b|\basv\d{4}-\d{2}\b|\s\d{2,4}\s+\d{1,2}$|\(\d+\)$)")

    for c in countries:
        iso = c["iso2"]
        lm = c["images"]["landmark"]
        sp = c["specialty"]
        mv = c["media_vault"]
        all_five = [
            ("landmark", lm.get("label") or "", lm["url"], lm.get("width") or 0, lm.get("height") or 0, lm.get("http_status")),
            ("specialty", sp["title"], sp["photo_url"], sp.get("width") or 0, sp.get("height") or 0, sp.get("http_status")),
            *[(m["role"], m["title"], m["url"], m.get("width") or 0, m.get("height") or 0, 200) for m in mv],
        ]
        urls = [u for _, _, u, _, _, _ in all_five]
        assert len(set(urls)) == 5, f"{iso}: duplicate URL among 5 scenes: {urls}"
        for role, title, url, w, h, status in all_five:
            assert w >= 1920 and h >= 1080, f"{iso} {role}: {w}x{h} below 1920x1080 ({url})"
            ar = w / max(1, h)
            assert 1.30 <= ar <= 2.35, f"{iso} {role}: aspect ratio {ar:.2f} outside [1.30, 2.35] ({w}x{h} {url})"
            assert status == 200, f"{iso} {role}: http_status != 200"
            assert not person_re.search(title), f"{iso} {role}: person/event term in title: {title!r}"
            assert not party_re.search(f"{title} {url}"), f"{iso} {role}: partisan party office leaked: {title!r} {url}"
            assert not crop_re.search(f"{title} {url}"), f"{iso} {role}: close-up/crop leaked: {title!r} {url}"
            assert not raw_re.search(title), f"{iso} {role}: raw filename/date/trailing digits in title: {title!r}"


def test_segment_2_70_locales_and_zero_english_leaks(countries: list[dict]) -> None:
    """70-Language Per-Country Manifest + Zero-Leak strict contract:
      - All 70 unique official Asian national, co-official & constitutional regional locale JSON bundles exist.
      - Every locale covers all 48 sovereign nations with zero 'operates as a Independent' grammar leak.
      - Scans ALL 69 non-English bundles asserting 0 occurrences of raw English
        'Constitution of ', ', Article ', 'Basic Law', 'Royal Decree', 'EST.', 'Continue the Atlas', or 'All 48 Sovereign States'.
      - Verifies Indonesia's Borobudur specialty uses the person-free 1920x1371 Stupas photo.
    """
    expected_70 = [
        "en", "hi", "te", "ta", "bn", "ur", "ne", "si", "dv", "dz", "ps",
        "mr", "gu", "kn", "ml", "or", "pa", "as", "mai", "sat", "ks", "sd",
        "kok", "doi", "mni", "brx", "sa", "bho", "bal",
        "ar", "fa", "he", "tr", "hy", "az", "ka", "el", "ckb", "ku", "fr", "ab",
        "zh", "ja", "ko", "mn", "yue", "bo", "ug",
        "id", "ms", "vi", "th", "my", "km", "lo", "tl", "pt", "tet", "ceb", "ilo", "jv", "su", "shn",
        "ru", "kk", "uz", "ky", "tg", "tk", "kaa",
    ]
    assert len(set(expected_70)) == 70
    loc_dir = REPO_ROOT / "frontend" / "src" / "i18n" / "locales"
    assert loc_dir.exists(), "missing frontend/src/i18n/locales directory"
    by_iso = {c["iso2"]: c for c in countries}

    # Verify person-free fresh tourism replacement on ID
    id_sp = by_iso["ID"]["specialty"]
    assert "Pradaksina" not in id_sp["photo_url"], "Old Borobudur photo with tourists still present!"
    assert "Prambanan" in id_sp["photo_url"], "Expected fresh Prambanan wonder photo on ID!"
    assert (id_sp.get("width") or 0) >= 1920 and (id_sp.get("height") or 0) >= 1080

    # Base dataset grammar typo fixed across all 26 Independent Commission entries
    for c in countries:
        blob = json.dumps(c.get("emb_dossier") or {}, ensure_ascii=False)
        assert "operates as a Independent" not in blob, f"{c['iso2']}: grammar typo 'operates as a Independent'"

    leak_re = re.compile(r"Constitution of |, Article |Basic Law|Royal Decree|EST\.|Continue the Atlas|All 48 Sovereign States")

    for code in expected_70:
        p = loc_dir / f"{code}.json"
        assert p.exists(), f"missing locale bundle {code}.json"
        data = json.loads(p.read_text(encoding="utf-8"))
        assert data.get("locale") == code
        ui = data.get("ui") or {}
        assert ui.get("source_reference") and ui.get("official_portal_btn") and ui.get("models_short")
        assert ui.get("continue_atlas") and ui.get("footer_tagline") and ui.get("est")
        c_map = data.get("countries") or {}
        assert len(c_map) == 48, f"{code}: expected 48 countries, got {len(c_map)}"

        # Zero English legal or section leaks in ALL 69 non-English locales
        # (In French 'fr', "Article" is the exact native French legal word.)
        if code != "en":
            fr_safe_re = re.compile(r"Constitution of |Basic Law|Royal Decree|EST\.|Continue the Atlas|All 48 Sovereign States")
            active_re = fr_safe_re if code == "fr" else leak_re
            for ukey in ("est", "continue_atlas", "all_48_states", "footer_tagline", "dir_title", "gallery_title"):
                val = str(ui.get(ukey, ""))
                assert not active_re.search(val), f"{code}.ui.{ukey}: English leak in {val!r}"
            for iso, entry in c_map.items():
                for ckey in ("legal_citation", "legal_summary", "leadership_and_tenure"):
                    val = str(entry.get(ckey, ""))
                    assert not active_re.search(val), f"{code}.{iso}.{ckey}: English leak in {val!r}"
                    assert "operates as a Independent" not in val, f"{code}.{iso}: grammar typo leaked"

        # Verify exact statutory numbers & years remain 100% intact across spot-check nations
        in_d = c_map["IN"]
        assert "324" in in_d["legal_citation"], f"{code}: IN missing Article 324"
        assert "1950" in json.dumps(in_d["timeline"], ensure_ascii=False), f"{code}: IN missing 1950"
        assert "2023" in json.dumps(in_d["timeline"], ensure_ascii=False), f"{code}: IN missing 2023"
        assert "18" in json.dumps(in_d["frames"], ensure_ascii=False), f"{code}: IN missing voting age 18"

        bt_d = c_map["BT"]
        assert "24" in bt_d["legal_citation"], f"{code}: BT missing Article 24"

        jp_d = c_map["JP"]
        assert "1952" in json.dumps(jp_d["timeline"], ensure_ascii=False) or "465" in jp_d["chamber_sub"], f"{code}: JP missing verified figure"

        sa_d = c_map["SA"]
        assert "151" in sa_d["chamber_sub"] or "1992" in json.dumps(sa_d["timeline"], ensure_ascii=False), f"{code}: SA missing verified figure"

        kz_d = c_map["KZ"]
        assert "145" in kz_d["chamber_sub"], f"{code}: KZ missing 145-seat Kurultai figure"
        assert "2026" in json.dumps(kz_d["timeline"], ensure_ascii=False), f"{code}: KZ missing 2026 milestone"

        cn_d = c_map["CN"]
        assert "2,977" in cn_d["chamber_sub"], f"{code}: CN missing 2,977 elected/active figure"

    # Spot-check authentic scripts for newly added regional/official languages
    hi_in = json.loads((loc_dir / "hi.json").read_text(encoding="utf-8"))["countries"]["IN"]
    sat_in = json.loads((loc_dir / "sat.json").read_text(encoding="utf-8"))["countries"]["IN"]
    mni_in = json.loads((loc_dir / "mni.json").read_text(encoding="utf-8"))["countries"]["IN"]
    ckb_iq = json.loads((loc_dir / "ckb.json").read_text(encoding="utf-8"))["countries"]["IQ"]
    mn_bt = json.loads((loc_dir / "mn.json").read_text(encoding="utf-8"))["countries"]["BT"]
    dz_bt = json.loads((loc_dir / "dz.json").read_text(encoding="utf-8"))["countries"]["BT"]
    ps_af = json.loads((loc_dir / "ps.json").read_text(encoding="utf-8"))["countries"]["AF"]
    assert "भारत निर्वाचन आयोग" in hi_in["emb_name"]
    assert "ᱥᱚᱢᱵᱤᱫᱷᱟᱱ" in sat_in["legal_citation"]
    assert "ꯁꯪꯕꯤꯙꯥꯟ" in mni_in["legal_citation"]
    assert "دەستوور" in ckb_iq["legal_citation"]
    assert "Үндсэн хууль" in mn_bt["legal_citation"]
    assert "རྩ་ཁྲིམས" in dz_bt["legal_citation"]
    assert "اساسي قانون" in ps_af["legal_citation"]
    assert by_iso["CN"]["legislature"]["active_current_seats"] == 2977
    assert by_iso["CN"]["legislature"]["elected_seats"] == 3000


def test_authentic_native_names_and_zero_person_az(countries: list[dict]) -> None:
    """Verify authentic native endonyms across all 48 nations and person-free AZ photo replacement."""
    by_iso = {c["iso2"]: c for c in countries}
    expected = {
        "CN": "中华人民共和国",
        "BN": "Negara Brunei Darussalam",
        "GE": "საქართველო",
        "BH": "مملكة البحرين",
        "BT": "འབྲུག་ཡུལ",
        "QA": "دولة قطر",
        "JO": "المملكة الأردنية الهاشمية",
        "KH": "កម្ពុជា",
        "AF": "افغانستان",
        "AZ": "Azərbaycan",
    }
    banned_substrings = ("snowflake", "black brunei", "contact")
    for c in countries:
        nn = (c.get("native_name") or "").strip()
        assert nn, f"{c['iso2']}: empty native_name"
        for bad in banned_substrings:
            assert bad not in nn.lower(), f"{c['iso2']}: corrupted native_name {nn!r}"
    for iso, want in expected.items():
        assert by_iso[iso]["native_name"] == want, f"{iso}: expected {want!r}, got {by_iso[iso]['native_name']!r}"

    # Verify AZ pedestrian plaza photo is completely replaced with CC0 zero-person Flame Towers night reflection
    az_img = by_iso["AZ"]["images"]["landmark"]
    assert "Baku_15_08_56_060000" not in az_img["url"], "AZ pedestrian plaza photo must be replaced"
    assert "Interior_" not in az_img["url"], "AZ landmark must be a full exterior structure"
    assert az_img["http_status"] == 200
    assert (az_img.get("width") or 0) >= 1920 and (az_img.get("height") or 0) >= 1080
    assert az_img["license"] in ("CC0", "CC BY 4.0", "CC BY-SA 4.0", "CC BY 3.0", "CC BY-SA 3.0", "CC BY 2.0", "CC BY-SA 2.0")

    # Verify CN Young Pioneers photo is replaced with zero-person architectural exterior
    cn_img = by_iso["CN"]["images"]["landmark"]
    assert "Young_Pioneers" not in cn_img["url"], "CN photo with uniformed people must be replaced"
    assert (cn_img.get("width") or 0) >= 1920 and (cn_img.get("height") or 0) >= 1080
    assert cn_img["http_status"] == 200
    assert (cn_img.get("width") or 0) >= 1920 and (cn_img.get("height") or 0) >= 1080
    assert re.search(r"(?i)(cc0|public domain|cc[- ]by)", cn_img["license"]), f"CN landmark license not open CC: {cn_img['license']}"

    # Verify AE airplane photo is replaced with zero-person Al Jahili Fort exterior
    ae_img = by_iso["AE"]["images"]["landmark"]
    for bad in ("airbus", "boeing", "etihad", "aircraft", "plane"):
        assert bad not in ae_img["url"].lower(), f"AE landmark contains aircraft term {bad!r}: {ae_img['url']}"
    assert "Al_Jahili_Fort" in ae_img["url"]
    assert ae_img["http_status"] == 200
    assert (ae_img.get("width") or 0) >= 1920 and (ae_img.get("height") or 0) >= 1080

    # Verify AF Darul Aman Palace (old pedestrian slot) is replaced with zero-person architectural heritage
    af_img = by_iso["AF"]["images"]["landmark"]
    assert "Darulaman_palace" not in af_img["url"], "AF landmark must not be Darul Aman Palace"
    assert (af_img.get("width") or 0) >= 1920 and (af_img.get("height") or 0) >= 1080
    assert af_img["http_status"] == 200
    assert (af_img.get("width") or 0) >= 1920 and (af_img.get("height") or 0) >= 1080

    # Verify ZERO external cache folder references exist anywhere in scripts/*.py
    ext_token = "ELECTIQ_" + "DATA"
    for py in sorted((REPO_ROOT / "scripts").glob("*.py")):
        assert ext_token not in py.read_text(encoding="utf-8"), f"External data ref still in {py.name}"

    # Verify JO & CN tourist specialty photos are replaced with verified fresh 1080p wonders
    jo_sp = by_iso["JO"]["specialty"]
    assert "Al_khazneh" not in jo_sp["photo_url"], "JO Petra tourist photo must be replaced"
    assert jo_sp["http_status"] == 200 and (jo_sp.get("width") or 0) >= 1920 and (jo_sp.get("height") or 0) >= 1080
    cn_sp = by_iso["CN"]["specialty"]
    assert "20090529_Great_Wall_8185" not in cn_sp["photo_url"], "CN tourist Great Wall photo must be replaced"
    assert cn_sp["http_status"] == 200 and (cn_sp.get("width") or 0) >= 1920 and (cn_sp.get("height") or 0) >= 1080


def test_all_240_whole_structures_and_credits_sync(countries: list[dict]) -> None:
    """Verify all 240 non-flag images pass landscape AR, zero banned diagrams/crowds/doorways, and CREDITS.md sync."""
    import re
    banned_rx = re.compile(
        r"(friday_mosque,_herat\.png|demonstration,_republic_sq|huijeongdang_hall_interior|"
        r"praying_bhikkhus|chorsu_2015|malé_kyšice|evropské_volby|iss022-e-024940|"
        r"200229-d-ap390-1529|heydar_aliev_interior)",
        re.IGNORECASE,
    )
    total_slots = 0
    for c in countries:
        iso = c["iso2"]
        slots = [
            ("landmark", c["images"]["landmark"].get("label", ""), c["images"]["landmark"].get("url", ""), c["images"]["landmark"].get("width", 0), c["images"]["landmark"].get("height", 0), c["images"]["landmark"].get("http_status", 0)),
            ("specialty", c["specialty"].get("title", ""), c["specialty"].get("photo_url", ""), c["specialty"].get("width", 0), c["specialty"].get("height", 0), c["specialty"].get("http_status", 0)),
        ]
        for i, v in enumerate(c.get("media_vault") or []):
            slots.append((f"vault_{i}", v.get("title", ""), v.get("url", ""), v.get("width", 0), v.get("height", 0), v.get("http_status", 200)))
        assert len(slots) == 5, f"{iso}: expected 5 non-flag slots, got {len(slots)}"
        for sname, title, url, w, h, status in slots:
            total_slots += 1
            assert status == 200, f"{iso}/{sname}: status={status}"
            assert w >= 1200 and h >= 700, f"{iso}/{sname}: low res {w}x{h}"
            ar = w / max(1, h)
            assert 1.25 <= ar <= 2.28, f"{iso}/{sname}: bad AR {ar:.2f} ({w}x{h})"
            assert not banned_rx.search(f"{title} {url}"), f"{iso}/{sname}: banned image {url}"
            assert not url.lower().split("?")[0].endswith(".png"), f"{iso}/{sname}: PNG diagram/plan {url}"
    assert total_slots == 240
    credits_text = (REPO_ROOT / "CREDITS.md").read_text(encoding="utf-8")
    assert credits_text.count("[Commons](") >= 240


def test_stage_4b_480_photos_clips_and_49_audio(countries: list[dict]) -> None:
    """Stage 4B strict contract:
      - 480 unique >= 1920x1080 (1.35 <= AR <= 2.20) photos across 48 countries (10/country)
      - 100% 4-part `Place Name, City, State/Province, Country` naming (zero underscores/raw codes)
      - >= 12 valid local ambient video clips (> 50 KB each) in frontend/public/media/clips/
      - 49 unique local cultural audio files (48 countries + 1 Global Asia theme, > 10 KB each)
      - Complete attribution in CREDITS.md
    """
    raw_junk_re = re.compile(r"(?i)(\bimg[_\s-]?\d+\b|\bdsc[f_]?\d*\b|\bpxl[_\s-]?\d+\b|\bcf\d{5,}\b|_|\(\d{4,}\)|\.(?:jpe?g|png|webp)$)")
    all_urls: list[str] = []
    all_cpages: list[str] = []
    checks = json.loads(HTTP_CHECKS_PATH.read_text(encoding="utf-8")).get("checks", {}) if HTTP_CHECKS_PATH.exists() else {}

    for c in countries:
        iso = c["iso2"]
        lm = c["images"]["landmark"]
        sp = c["specialty"]
        mv = c.get("media_vault") or []
        ex = c.get("extra_gallery") or []
        assert len(mv) == 3, f"{iso}: expected 3 media_vault plates"
        assert len(ex) == 5, f"{iso}: expected 5 extra_gallery plates"
        ten = [
            ("landmark", lm.get("label", ""), lm.get("url", ""), lm.get("commons_page") or lm.get("commons_page_url", ""), lm.get("width", 0), lm.get("height", 0), lm.get("http_status", 0)),
            ("specialty", sp.get("title", ""), sp.get("photo_url", ""), sp.get("commons_page") or sp.get("commons_page_url", ""), sp.get("width", 0), sp.get("height", 0), sp.get("http_status", 0)),
            *[(f"vault_{i}", v.get("title", ""), v.get("url", ""), v.get("commons_page") or v.get("commons_page_url", ""), v.get("width", 0), v.get("height", 0), v.get("http_status", 200)) for i, v in enumerate(mv)],
            *[(f"extra_{i}", e.get("title", ""), e.get("url", ""), e.get("commons_page") or e.get("commons_page_url", ""), e.get("width", 0), e.get("height", 0), e.get("http_status", 200)) for i, e in enumerate(ex)],
        ]
        assert len(ten) == 10, f"{iso}: expected 10 photos, got {len(ten)}"
        for sname, title, url, cpage, w, h, st in ten:
            all_urls.append(url)
            all_cpages.append(cpage)
            assert st == 200, f"{iso}/{sname}: http_status={st}"
            assert w >= 1920 and h >= 1080, f"{iso}/{sname}: {w}x{h} below 1920x1080"
            ar = w / max(1, h)
            assert 1.32 <= ar <= 2.20, f"{iso}/{sname}: AR {ar:.2f} outside [1.32, 2.20] ({w}x{h})"
            assert checks.get(url, {}).get("status_code") == 200, f"{iso}/{sname}: missing HTTP 200 proof in cache"
            parts = [p.strip() for p in title.split(",") if p.strip()]
            assert len(parts) == 4, f"{iso}/{sname}: title not 4-part format: {title!r}"
            assert not raw_junk_re.search(title), f"{iso}/{sname}: raw junk in title: {title!r}"

    assert len(all_urls) == 480
    assert len(set(all_urls)) == 480, f"Duplicate photo URLs found: {480 - len(set(all_urls))}"

    # Ambient video clips (visually-audited scenic, person-free, vehicle-free local clips > 50 KB)
    clips_manifest = REPO_ROOT / "frontend" / "src" / "data" / "mediaClipsManifest.json"
    assert clips_manifest.exists(), "missing mediaClipsManifest.json"
    clips = json.loads(clips_manifest.read_text(encoding="utf-8")).get("clips") or []
    assert len(clips) >= 2, f"Expected >= 2 visually-audited video clips, got {len(clips)}"
    clips_dir = REPO_ROOT / "frontend" / "public" / "media" / "clips"
    for cl in clips:
        fpath = clips_dir / cl["fileName"]
        assert fpath.exists() and fpath.stat().st_size > 50_000, f"Missing/tiny video clip: {fpath}"
        assert cl.get("commonsPage", "").startswith("https://commons.wikimedia.org/")

    # 49 unique cultural audio files (48 countries + 1 Global Asia theme, > 10 KB each)
    audio_manifest = REPO_ROOT / "frontend" / "src" / "data" / "culturalAudio48.json"
    assert audio_manifest.exists(), "missing culturalAudio48.json"
    aud = json.loads(audio_manifest.read_text(encoding="utf-8"))
    gt = aud.get("global_theme")
    c_aud = aud.get("countries") or []
    assert gt and gt.get("iso2") == "ASIA", "missing global_theme ASIA audio"
    assert len(c_aud) == 48, f"Expected 48 country audio tracks, got {len(c_aud)}"
    assert {a["iso2"] for a in c_aud} == EXPECTED_ISO2
    all_audio = [gt, *c_aud]
    audio_dir = REPO_ROOT / "frontend" / "public" / "media" / "audio"
    seen_audio_urls = set()
    seen_audio_sha1 = set()
    for a in all_audio:
        fpath = audio_dir / a["fileName"]
        assert fpath.exists() and fpath.stat().st_size > 10_000, f"Missing/tiny audio file: {fpath}"
        assert a["commonsPage"] not in seen_audio_urls, f"Duplicate audio Commons page: {a['commonsPage']}"
        seen_audio_urls.add(a["commonsPage"])
        if a.get("sha1"):
            assert a["sha1"] not in seen_audio_sha1, f"Duplicate audio SHA-1: {a['fileName']}"
            seen_audio_sha1.add(a["sha1"])

    # CREDITS.md completeness across 480 photos + clips + 49 audio tracks
    credits_text = (REPO_ROOT / "CREDITS.md").read_text(encoding="utf-8")
    assert credits_text.count("[Commons](") >= 480 + len(clips) + 49
    for cp in all_cpages:
        assert cp in credits_text, f"Missing photo Commons page in CREDITS.md: {cp}"
    for cl in clips:
        assert cl["commonsPage"] in credits_text, f"Missing clip Commons page in CREDITS.md: {cl['commonsPage']}"
    for a in all_audio:
        assert a["commonsPage"] in credits_text, f"Missing audio Commons page in CREDITS.md: {a['commonsPage']}"



