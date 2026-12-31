#!/usr/bin/env python3
"""
Stage 4D Comprehensive Content, Source Purity, Typo, 625-Slot & 49-Page Frame Audit.
Supports `--pass 1` and `--pass 2` (with `--screenshots` to capture 5 fresh proof PNGs).
"""
from __future__ import annotations

import argparse
import json
import os
import re
import subprocess
import sys
import time
from collections import Counter
from pathlib import Path
from urllib.parse import urlparse

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
PORTALS_PATH = ROOT / "frontend" / "src" / "data" / "asiaCulturalPortals48.json"
DATASET_PATH = ROOT / "frontend" / "src" / "data" / "asia_electoral_commissions.json"
CLIPS_PATH = ROOT / "frontend" / "src" / "data" / "mediaClipsManifest.json"
AUDIO_PATH = ROOT / "frontend" / "src" / "data" / "culturalAudio48.json"
LOCALES_DIR = ROOT / "frontend" / "src" / "i18n" / "locales"
SHOTS_DIR = ROOT / "docs" / "screenshots"
CACHE_DIR = ROOT / ".cache_tmp"

BASE_URL = os.environ.get("STAGE4D_URL", "http://127.0.0.1:5173")
PROOF_ISOS = ["IN", "JP", "SA", "QA", "UZ"]

FORBIDDEN_SRC_RE = re.compile(r"(wikipedia\.org|wikimedia\.org|wikidata\.org)", re.I)
RAW_UNDERSCORE_RE = re.compile(r"\w_\w")
DOUBLE_SPACE_RE = re.compile(r"  +")
BAD_PUNCT_RE = re.compile(r"(\s[,.;:!?]|[,;:]{2}|\.\.(?!\.))")
COMMON_TYPO_RE = re.compile(
    r"\b(teh|hte|adn|wiht|recieve|seperate|occured|untill|alot|buidling|archeological|"
    r"ampitheater|ampitheaters|floward|accomodate|begining|beleive|calender|commitee|"
    r"enviroment|goverment|independance|millenium|neccessary|occassion|peoples|"
    r"prominant|religous|succesful|tommorow|traditonal|villagese|a Independent)\b",
    re.I,
)
DUP_WORD_RE = re.compile(r"\b([a-z]{3,})\s+\1\b", re.I)


def parse_rgb(s: str) -> tuple[int, int, int] | None:
    m = re.match(r"rgba?\(\s*(\d+),\s*(\d+),\s*(\d+)", s or "")
    return (int(m.group(1)), int(m.group(2)), int(m.group(3))) if m else None


def rel_lum(rgb: tuple[int, int, int]) -> float:
    def ch(v: int) -> float:
        x = v / 255.0
        return x / 12.92 if x <= 0.03928 else ((x + 0.055) / 1.055) ** 2.4
    return 0.2126 * ch(rgb[0]) + 0.7152 * ch(rgb[1]) + 0.0722 * ch(rgb[2])


def contrast(fg: tuple[int, int, int], bg: tuple[int, int, int]) -> float:
    la, lb = rel_lum(fg), rel_lum(bg)
    hi, lo = max(la, lb), min(la, lb)
    return (hi + 0.05) / (lo + 0.05)


def wait_for_server(url: str, timeout: float = 20.0) -> bool:
    import socket
    parsed = urlparse(url)
    host = parsed.hostname or "127.0.0.1"
    port = parsed.port or 5173
    deadline = time.time() + timeout
    while time.time() < deadline:
        try:
            with socket.create_connection((host, port), timeout=1.5):
                return True
        except Exception:
            time.sleep(0.25)
    return False


def audit_prose_and_data() -> dict:
    portals_doc = json.loads(PORTALS_PATH.read_text(encoding="utf-8"))
    ds = json.loads(DATASET_PATH.read_text(encoding="utf-8"))
    clips_doc = json.loads(CLIPS_PATH.read_text(encoding="utf-8"))
    audio_doc = json.loads(AUDIO_PATH.read_text(encoding="utf-8"))

    countries = portals_doc["countries"]
    ds_by_iso = {c["iso2"].upper(): c for c in ds["countries"]}
    clip_isos = {cl["iso2"].upper(): cl["title"].strip() for cl in clips_doc["clips"]}
    audio_by_iso = {a["iso2"].upper(): a for a in audio_doc["countries"]}

    issues: list[str] = []
    sentence_counts: Counter[str] = Counter()
    wiki_hits: list[str] = []
    typo_hits: list[str] = []
    naming_hits: list[str] = []
    dup_section_hits: list[str] = []
    stage4c_leftovers: list[str] = []
    expected_bindings: dict[str, str] = {
        portals_doc["globalAudio"]["slotId"]: portals_doc["globalAudio"]["title"],
    }

    # Check frontend/src TS/TSX for forbidden Wikipedia links (excluding test assertions)
    for fp in sorted((ROOT / "frontend" / "src").rglob("*.ts*")):
        if "__tests__" in fp.parts:
            continue
        txt = fp.read_text(encoding="utf-8")
        if FORBIDDEN_SRC_RE.search(txt):
            wiki_hits.append(f"src:{fp.relative_to(ROOT)}")

    # Check all 70 locale JSONs for forbidden wiki links & English UI leaks
    locale_files = sorted(LOCALES_DIR.glob("*.json"))
    if len(locale_files) != 70:
        issues.append(f"expected 70 locales, found {len(locale_files)}")
    locale_leaks: list[str] = []
    required_stage4d_ui = [
        "s1_map_kicker", "s1_capital_kicker", "s1_official_sources",
        "s2_kicker", "s2_origin_lineages", "s2_festivals_kicker",
        "s3_kicker", "s4_kicker", "s5_kicker", "s5_official_portals", "s5_neighbors_title",
    ]
    en_ref = json.loads((LOCALES_DIR / "en.json").read_text(encoding="utf-8"))["ui"]
    for lp in locale_files:
        txt = lp.read_text(encoding="utf-8")
        if FORBIDDEN_SRC_RE.search(txt):
            wiki_hits.append(f"locale:{lp.name}")
        data = json.loads(txt)
        ui = data.get("ui") or {}
        if lp.stem != "en":
            for k in required_stage4d_ui:
                val = str(ui.get(k, "")).strip()
                if not val:
                    locale_leaks.append(f"{lp.stem}:missing:{k}")
                elif val == en_ref.get(k):
                    locale_leaks.append(f"{lp.stem}:en_leak:{k}={val!r}")

    def scan_text(iso: str, field: str, text: str) -> None:
        if not text or not isinstance(text, str):
            issues.append(f"{iso}.{field}: empty text")
            return
        if FORBIDDEN_SRC_RE.search(text):
            wiki_hits.append(f"{iso}.{field}: {text[:80]}")
        if RAW_UNDERSCORE_RE.search(text):
            typo_hits.append(f"{iso}.{field}: underscore in {text[:80]!r}")
        if DOUBLE_SPACE_RE.search(text):
            typo_hits.append(f"{iso}.{field}: double_space in {text[:80]!r}")
        if BAD_PUNCT_RE.search(text):
            typo_hits.append(f"{iso}.{field}: bad_punct in {text[:80]!r}")
        m = COMMON_TYPO_RE.search(text)
        if m:
            typo_hits.append(f"{iso}.{field}: typo '{m.group(0)}' in {text[:80]!r}")
        dm = DUP_WORD_RE.search(text)
        if dm and dm.group(1).lower() not in {"that", "had", "very"}:
            typo_hits.append(f"{iso}.{field}: dup_word '{dm.group(0)}' in {text[:80]!r}")
        if re.search(r"awaiting Stage 4D|STAGE 4D PROSE SLOT|Structural skeleton verified", text, re.I):
            stage4c_leftovers.append(f"{iso}.{field}: {text[:80]!r}")
        for sent in re.split(r"(?<=[.!?])\s+", text.strip()):
            if len(sent) >= 40:
                sentence_counts[sent.strip()] += 1

    # Audit every single one of the 48 countries
    if len(countries) != 48:
        issues.append(f"expected 48 countries, got {len(countries)}")

    for iso in sorted(countries.keys()):
        p = countries[iso]
        c = ds_by_iso[iso]

        # Official sources check
        srcs = p.get("officialSources") or []
        if len(srcs) < 2:
            issues.append(f"{iso}: fewer than 2 officialSources")
        for s in srcs:
            u = s.get("url", "")
            parsed = urlparse(u)
            if parsed.scheme != "https" or not parsed.netloc:
                issues.append(f"{iso}: invalid official source URL {u!r}")
            if FORBIDDEN_SRC_RE.search(u):
                wiki_hits.append(f"{iso}:source:{u}")

        # Prose checks across all 5 sections
        scan_text(iso, "tagline", p["tagline"])
        scan_text(iso, "overview", p["overview"])
        scan_text(iso, "capitalStory", p["capitalStory"])
        scan_text(iso, "livingCrafts.name", p["livingCrafts"]["name"])
        scan_text(iso, "livingCrafts.summary", p["livingCrafts"]["summary"])
        scan_text(iso, "literaryVoice", p["literaryVoice"])
        scan_text(iso, "conclusion.quote", p["conclusion"]["quote"])
        scan_text(iso, "conclusion.reflection", p["conclusion"]["reflection"])

        if len(p["rootCultures"]) != 3:
            issues.append(f"{iso}: expected 3 rootCultures")
        for i, rc in enumerate(p["rootCultures"]):
            scan_text(iso, f"rootCultures[{i}].title", rc["title"])
            scan_text(iso, f"rootCultures[{i}].detail", rc["detail"])

        if len(p["festivals"]) != 3:
            issues.append(f"{iso}: expected 3 festivals")
        seen_fests = set()
        for i, f in enumerate(p["festivals"]):
            fn = f["name"].strip().lower()
            if fn in seen_fests:
                dup_section_hits.append(f"{iso}: duplicate festival {f['name']}")
            seen_fests.add(fn)
            scan_text(iso, f"festivals[{i}].name", f["name"])
            scan_text(iso, f"festivals[{i}].celebration", f["celebration"])

        # Hero media bindings
        hm = p["heroMedia"]
        pool_titles = {
            c["images"]["landmark"]["label"].strip(),
            c["specialty"]["title"].strip(),
            *[x["title"].strip() for x in c.get("media_vault") or []],
            *[x["title"].strip() for x in c.get("extra_gallery") or []],
        }

        if hm["imageTitle"] not in pool_titles:
            naming_hits.append(f"{iso}: HERO-IMAGE-01 not in Stage 4B pool: {hm['imageTitle']!r}")
        if len([x.strip() for x in hm["imageTitle"].split(",") if x.strip()]) != 4:
            naming_hits.append(f"{iso}: HERO-IMAGE-01 not 4-part: {hm['imageTitle']!r}")
        expected_bindings[hm["imageSlotId"]] = hm["imageTitle"]

        if iso in clip_isos and hm["videoTitle"] != clip_isos[iso]:
            naming_hits.append(f"{iso}: HERO-VIDEO-01 mismatch {hm['videoTitle']!r} vs {clip_isos[iso]!r}")
        expected_bindings[hm["videoSlotId"]] = hm["videoTitle"]

        if " — " not in hm["audioTitle"] or not hm["audioTitle"].endswith(f", {c['name']}"):
            naming_hits.append(f"{iso}: AUDIO-01 format invalid: {hm['audioTitle']!r}")
        if audio_by_iso[iso]["instrument"] not in hm["audioTitle"]:
            naming_hits.append(f"{iso}: AUDIO-01 missing instrument {audio_by_iso[iso]['instrument']!r}")
        expected_bindings[hm["audioSlotId"]] = hm["audioTitle"]

        # Section 3: Top 5 Most-Visited
        v_titles = set()
        if len(p["mostVisited5"]) != 5:
            issues.append(f"{iso}: expected 5 mostVisited5")
        for i, v in enumerate(p["mostVisited5"]):
            t = v["photoTitle"]
            if len([x.strip() for x in t.split(",") if x.strip()]) != 4:
                naming_hits.append(f"{iso}: {v['slotId']} not 4-part: {t!r}")
            if t not in pool_titles:
                naming_hits.append(f"{iso}: {v['slotId']} not in Stage 4B pool: {t!r}")
            if t.lower() in v_titles:
                dup_section_hits.append(f"{iso}: duplicate in Section 3: {t!r}")
            v_titles.add(t.lower())
            scan_text(iso, f"mostVisited5[{i}].insight", v["insight"])
            expected_bindings[v["slotId"]] = t

        # Section 4: 5 Heritage Sites
        h_titles = set()
        if len(p["heritageSites5"]) != 5:
            issues.append(f"{iso}: expected 5 heritageSites5")
        for i, h in enumerate(p["heritageSites5"]):
            t = h["photoTitle"]
            if len([x.strip() for x in t.split(",") if x.strip()]) != 4:
                naming_hits.append(f"{iso}: {h['slotId']} not 4-part: {t!r}")
            if t not in pool_titles:
                naming_hits.append(f"{iso}: {h['slotId']} not in Stage 4B pool: {t!r}")
            if t.lower() in h_titles:
                dup_section_hits.append(f"{iso}: duplicate in Section 4: {t!r}")
            if t.lower() in v_titles:
                dup_section_hits.append(f"{iso}: overlap Section 3 & 4: {t!r}")
            if p["unescoCount"] == 0 and h["isUnesco"]:
                issues.append(f"{iso}: isUnesco=True despite unescoCount=0")
            h_titles.add(t.lower())
            scan_text(iso, f"heritageSites5[{i}].significance", h["significance"])
            expected_bindings[h["slotId"]] = t

    repeated_boilerplate = [s for s, cnt in sentence_counts.items() if cnt > 1]

    # Verify Stage 4B assets remain intact on disk
    clips_dir = ROOT / "frontend" / "public" / "media" / "clips"
    audio_dir = ROOT / "frontend" / "public" / "media" / "audio"
    clip_files = [f for f in clips_dir.glob("*.webm") if f.stat().st_size > 50_000]
    audio_files = [f for f in audio_dir.iterdir() if f.is_file() and f.stat().st_size > 10_000]
    if len(clip_files) < 16:
        issues.append(f"Stage 4B clips missing: {len(clip_files)}")
    if len(audio_files) < 49:
        issues.append(f"Stage 4B audio missing: {len(audio_files)}")

    ok = (
        not issues
        and not wiki_hits
        and not typo_hits
        and not naming_hits
        and not dup_section_hits
        and not stage4c_leftovers
        and not repeated_boilerplate
        and not locale_leaks
        and len(expected_bindings) == 625
    )

    return {
        "ok": ok,
        "total_expected_slots": len(expected_bindings),
        "stage4b_clips_on_disk": len(clip_files),
        "stage4b_audio_on_disk": len(audio_files),
        "issues": issues,
        "wiki_hits": wiki_hits,
        "typo_hits": typo_hits,
        "naming_hits": naming_hits,
        "dup_section_hits": dup_section_hits,
        "stage4c_leftovers": stage4c_leftovers,
        "repeated_boilerplate": repeated_boilerplate,
        "locale_leaks": locale_leaks,
        "expected_bindings": expected_bindings,
    }


def audit_country_page(page, iso: str, vp_name: str, expected_bindings: dict[str, str]) -> dict:
    errors: list[str] = []
    console_errors: list[str] = []
    page_errors: list[str] = []

    def on_console(msg):
        if msg.type == "error":
            t = msg.text
            if any(x in t for x in ("fonts.googleapis.com", "fonts.gstatic.com", "ERR_NAME_NOT_RESOLVED", "ERR_INTERNET_DISCONNECTED", "Failed to load resource")):
                return
            console_errors.append(t)

    def on_pageerror(err):
        page_errors.append(str(err))

    page.on("console", on_console)
    page.on("pageerror", on_pageerror)
    try:
        page.goto(f"{BASE_URL}/country/{iso}?nopreloader=1", wait_until="domcontentloaded", timeout=30000)
        page.wait_for_selector(f".sc-root.sc-iso-{iso.lower()}", timeout=15000)
        page.wait_for_timeout(240)

        probe = page.evaluate(
            """() => {
              const root = document.querySelector('.sc-root');
              const cs = root ? getComputedStyle(root) : null;
              const h1 = root ? root.querySelector('h1') : null;
              const sections = Array.from(document.querySelectorAll('[data-section]')).map(el => el.getAttribute('data-section'));
              const slots = Array.from(document.querySelectorAll('[data-slot-id]')).map(el => {
                const r = el.getBoundingClientRect();
                return {
                  id: el.getAttribute('data-slot-id'),
                  kind: el.getAttribute('data-slot-kind'),
                  target: el.getAttribute('data-target-label') || '',
                  w: Math.round(r.width),
                  h: Math.round(r.height),
                };
              });
              const wikiLinks = document.querySelectorAll('a[href*="wikipedia.org"], a[href*="wikimedia.org"], a[href*="wikidata.org"]').length;
              const officialContainers = document.querySelectorAll('[data-official-sources="true"]').length;
              const officialAnchors = document.querySelectorAll('[data-official-source-url^="https://"]').length;
              const mediaTags = document.querySelectorAll('video, audio').length;
              const bodyTxt = document.body.innerText || '';
              const hasZeroUnesco = /\\b0\\s+UNESCO\\b/i.test(bodyTxt);
              const has4cLeftover = /awaiting Stage 4D|STAGE 4D PROSE SLOT/i.test(bodyTxt);
              const mapEls = Array.from(document.querySelectorAll('[data-country-outline-map="true"], .sgs-geo-ltr-wrap'));
              const mapOutsideS1 = mapEls.filter(el => !el.closest('[data-section="1"]')).length;
              return {
                sections,
                slots,
                wikiLinks,
                officialContainers,
                officialAnchors,
                mediaTags,
                hasZeroUnesco,
                has4cLeftover,
                mapCount: mapEls.length,
                mapOutsideS1,
                overflow: document.documentElement.scrollWidth - window.innerWidth,
                h1Color: h1 ? getComputedStyle(h1).color : '',
                bgColor: cs ? cs.backgroundColor : '',
              };
            }"""
        )

        if console_errors:
            errors.append(f"console_errors={console_errors[:2]}")
        if page_errors:
            errors.append(f"page_errors={page_errors[:2]}")
        if probe["overflow"] > 1:
            errors.append(f"overflow={probe['overflow']}px")
        if probe["sections"] != ["1", "2", "3", "4", "5"]:
            errors.append(f"sections={probe['sections']}")
        if probe["wikiLinks"] > 0:
            errors.append(f"wiki_links={probe['wikiLinks']}")
        if probe["officialContainers"] < 2 or probe["officialAnchors"] < 4:
            errors.append(f"official_sources_low containers={probe['officialContainers']} anchors={probe['officialAnchors']}")
        if probe["mediaTags"] > 0:
            errors.append(f"live_media_tags={probe['mediaTags']}")
        if probe["hasZeroUnesco"]:
            errors.append("found_0_unesco")
        if probe["has4cLeftover"]:
            errors.append("found_stage4c_leftover_text")
        if probe["mapCount"] < 1 or probe["mapOutsideS1"] > 0:
            errors.append(f"map_err count={probe['mapCount']} outside={probe['mapOutsideS1']}")

        if len(probe["slots"]) != 13:
            errors.append(f"slot_count={len(probe['slots'])}")
        for s in probe["slots"]:
            want = expected_bindings.get(s["id"])
            if want is None:
                errors.append(f"unexpected_slot={s['id']}")
            elif s["target"] != want:
                errors.append(f"label_mismatch {s['id']} got={s['target']!r} want={want!r}")
            if s["w"] < 120 or s["h"] < 40:
                errors.append(f"slot_too_small {s['id']}={s['w']}x{s['h']}")

        fg = parse_rgb(probe["h1Color"])
        bg = parse_rgb(probe["bgColor"])
        ratio = round(contrast(fg, bg), 2) if (fg and bg) else None
        if ratio is not None and ratio < 4.5:
            errors.append(f"contrast_fail={ratio}")

        return {"iso2": iso, "viewport": vp_name, "ok": len(errors) == 0, "errors": errors, "contrast": ratio, "overflow": probe["overflow"]}
    finally:
        page.remove_listener("console", on_console)
        page.remove_listener("pageerror", on_pageerror)


def audit_global_page(page, vp_name: str, want_global_audio: str) -> dict:
    errors: list[str] = []
    page.goto(f"{BASE_URL}/", wait_until="domcontentloaded", timeout=30000)
    page.wait_for_selector('[data-slot-id="GLOBAL-AUDIO-00"]', timeout=15000)
    page.wait_for_timeout(350)
    skip = page.locator('[data-skip-showreel="true"]')
    if skip.count() > 0 and skip.first.is_visible():
        skip.first.click()
        page.wait_for_timeout(450)
    probe = page.evaluate(
        """() => {
          const el = document.querySelector('[data-slot-id="GLOBAL-AUDIO-00"]');
          const r = el ? el.getBoundingClientRect() : {width: 0, height: 0};
          return {
            found: Boolean(el),
            target: el ? (el.getAttribute('data-target-label') || '') : '',
            w: Math.round(r.width),
            h: Math.round(r.height),
            overflow: document.documentElement.scrollWidth - window.innerWidth,
            wikiLinks: document.querySelectorAll('a[href*="wikipedia.org"], a[href*="wikimedia.org"], a[href*="wikidata.org"]').length,
          };
        }"""
    )
    if not probe["found"] or probe["target"] != want_global_audio:
        errors.append(f"global_audio_mismatch got={probe['target']!r} want={want_global_audio!r}")
    if probe["overflow"] > 1:
        errors.append(f"overflow={probe['overflow']}px")
    if probe["wikiLinks"] > 0:
        errors.append(f"wiki_links={probe['wikiLinks']}")
    return {"route": "/", "viewport": vp_name, "ok": len(errors) == 0, "errors": errors, "probe": probe}


def locale_switch_check(page, iso: str, locale: str, is_rtl: bool) -> dict:
    errors: list[str] = []
    page.goto(f"{BASE_URL}/country/{iso}?nopreloader=1", wait_until="domcontentloaded", timeout=30000)
    page.wait_for_selector(f".sc-root.sc-iso-{iso.lower()}", timeout=15000)
    page.wait_for_timeout(160)
    pill = page.locator(f'.country-lang-bar [data-clb-locale="{locale}"]')
    if pill.count() > 0:
        pill.first.click()
    else:
        page.locator('button[aria-label="Select UI language"]').first.click()
        page.wait_for_selector(f'[data-locale-option="{locale}"]', timeout=5000)
        page.locator(f'[data-locale-option="{locale}"]').first.click()
    page.wait_for_timeout(300)
    res = page.evaluate(
        """() => ({
          lang: document.documentElement.lang,
          dir: document.documentElement.dir,
          overflow: document.documentElement.scrollWidth - window.innerWidth,
          mapDir: document.querySelector('.sgs-geo-ltr-wrap')?.getAttribute('dir') || null,
        })"""
    )
    if res["lang"] != locale:
        errors.append(f"lang={res['lang']} want={locale}")
    want_dir = "rtl" if is_rtl else "ltr"
    if res["dir"] != want_dir:
        errors.append(f"dir={res['dir']} want={want_dir}")
    if res["overflow"] > 1:
        errors.append(f"overflow={res['overflow']}px")
    if res["mapDir"] != "ltr":
        errors.append(f"map_dir={res['mapDir']} want=ltr")
    en_pill = page.locator('.country-lang-bar [data-clb-locale="en"]')
    if en_pill.count() > 0:
        en_pill.first.click()
        page.wait_for_timeout(120)
    return {"iso2": iso, "locale": locale, "ok": len(errors) == 0, "errors": errors, "state": res}


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--pass", dest="pass_num", type=int, default=1)
    parser.add_argument("--screenshots", action="store_true")
    args = parser.parse_args()

    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    SHOTS_DIR.mkdir(parents=True, exist_ok=True)

    print(f"=== STAGE 4D VERIFICATION PASS {args.pass_num} ===")
    print("[1/4] Auditing prose, typos, source purity, 70 locales & 625 slot bindings...")
    data_audit = audit_prose_and_data()
    expected_bindings = data_audit.pop("expected_bindings")
    print(json.dumps(data_audit, indent=2))

    server_proc = None
    if not wait_for_server(BASE_URL, timeout=1.2):
        vite_bin = str(ROOT / "frontend" / "node_modules" / "vite" / "bin" / "vite.js")
        server_proc = subprocess.Popen(
            ["node", vite_bin, "--host", "127.0.0.1", "--port", "5173", "--strictPort"],
            cwd=str(ROOT / "frontend"),
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        if not wait_for_server(BASE_URL, timeout=25.0):
            print("ERROR: Vite dev server failed to start", file=sys.stderr)
            if server_proc:
                server_proc.terminate()
            return 1

    desktop_res = []
    mobile_res = []
    locale_res = []
    isos = sorted(json.loads(PORTALS_PATH.read_text(encoding="utf-8"))["countries"].keys())
    want_global_audio = expected_bindings["GLOBAL-AUDIO-00"]

    chrome_args = [
        "--use-gl=angle",
        "--use-angle=swiftshader",
        "--enable-unsafe-swiftshader",
        "--ignore-gpu-blocklist",
    ]
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(channel="chrome", headless=True, args=chrome_args)

            dctx = browser.new_context(viewport={"width": 1440, "height": 900}, device_scale_factor=1)
            dpage = dctx.new_page()
            print("[2/4] Crawling / + all 48 country pages on Desktop (1440x900)...")
            g_desktop = audit_global_page(dpage, "1440x900", want_global_audio)
            print(f"  / desktop: {'PASS' if g_desktop['ok'] else 'FAIL'} {g_desktop['errors']}")
            for iso in isos:
                r = audit_country_page(dpage, iso, "1440x900", expected_bindings)
                desktop_res.append(r)
                if not r["ok"]:
                    print(f"  FAIL {iso} (1440): {r['errors']}")
                if args.screenshots and iso in PROOF_ISOS:
                    total_h = dpage.evaluate("() => document.body.scrollHeight")
                    for y in range(0, total_h + 600, 700):
                        dpage.evaluate(f"() => window.scrollTo(0, {y})")
                        dpage.wait_for_timeout(110)
                    dpage.evaluate("() => window.scrollTo(0, 0)")
                    dpage.wait_for_timeout(500)
                    shot_path = SHOTS_DIR / f"stage4d-portal-{iso}-1440.png"
                    dpage.screenshot(path=str(shot_path), full_page=True)
                    print(f"  Saved screenshot: {shot_path.relative_to(ROOT)}")

            print("[3/4] Testing RTL & Indic/CJK locale switching on Desktop...")
            for iso, loc, is_rtl in [
                ("SA", "ar", True),
                ("PK", "ur", True),
                ("IR", "fa", True),
                ("AF", "ps", True),
                ("IL", "he", True),
                ("MV", "dv", True),
                ("IN", "hi", False),
                ("IN", "te", False),
                ("JP", "ja", False),
                ("KR", "ko", False),
                ("CN", "zh", False),
            ]:
                lr = locale_switch_check(dpage, iso, loc, is_rtl)
                locale_res.append(lr)
                if not lr["ok"]:
                    print(f"  FAIL locale {iso}->{loc}: {lr['errors']}")
            dctx.close()

            mctx = browser.new_context(viewport={"width": 360, "height": 800}, device_scale_factor=1)
            mpage = mctx.new_page()
            print("[4/4] Crawling / + all 48 country pages on Mobile (360x800)...")
            g_mobile = audit_global_page(mpage, "360x800", want_global_audio)
            print(f"  / mobile: {'PASS' if g_mobile['ok'] else 'FAIL'} {g_mobile['errors']}")
            for iso in isos:
                r = audit_country_page(mpage, iso, "360x800", expected_bindings)
                mobile_res.append(r)
                if not r["ok"]:
                    print(f"  FAIL {iso} (360): {r['errors']}")
            mctx.close()
            browser.close()
    finally:
        if server_proc:
            server_proc.terminate()

    d_pass = sum(1 for r in desktop_res if r["ok"])
    m_pass = sum(1 for r in mobile_res if r["ok"])
    l_pass = sum(1 for r in locale_res if r["ok"])
    all_ok = (
        data_audit["ok"]
        and g_desktop["ok"]
        and g_mobile["ok"]
        and d_pass == 48
        and m_pass == 48
        and l_pass == len(locale_res)
    )

    report = {
        "stage": "4D",
        "pass": args.pass_num,
        "timestamp": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "summary": {
            "all_ok": all_ok,
            "data_audit_ok": data_audit["ok"],
            "global_desktop_ok": g_desktop["ok"],
            "global_mobile_ok": g_mobile["ok"],
            "countries_desktop_passed": f"{d_pass}/48",
            "countries_mobile_passed": f"{m_pass}/48",
            "locale_checks_passed": f"{l_pass}/{len(locale_res)}",
            "total_verified_slots": data_audit["total_expected_slots"],
            "wiki_hits": len(data_audit["wiki_hits"]),
            "typo_hits": len(data_audit["typo_hits"]),
            "naming_hits": len(data_audit["naming_hits"]),
            "dup_section_hits": len(data_audit["dup_section_hits"]),
            "boilerplate_hits": len(data_audit["repeated_boilerplate"]),
            "locale_leaks": len(data_audit["locale_leaks"]),
        },
        "data_audit": data_audit,
        "global_desktop": g_desktop,
        "global_mobile": g_mobile,
        "locale_checks": locale_res,
        "desktop_failures": [r for r in desktop_res if not r["ok"]],
        "mobile_failures": [r for r in mobile_res if not r["ok"]],
    }

    out_path = CACHE_DIR / f"stage_4d_pass{args.pass_num}_report.json"
    out_path.write_text(json.dumps(report, indent=2), encoding="utf-8")
    print("\n=== PASS", args.pass_num, "SUMMARY ===")
    print(json.dumps(report["summary"], indent=2))
    print(f"Saved: {out_path.relative_to(ROOT)}")
    return 0 if all_ok else 2


if __name__ == "__main__":
    raise SystemExit(main())
