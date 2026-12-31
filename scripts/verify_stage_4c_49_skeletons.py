"""
Stage 4C Automated 49-Page Live Playwright Skeleton Audit.
Audits `/` AND all 48 country pages (`/country/AF` .. `/country/YE`) at BOTH
desktop (`1440x900`) and mobile (`360x800`), spot-checks RTL (`ar`, `ur`, `fa`)
and CJK/Indic (`hi`, `te`, `ja`, `ko`, `zh`), saves 5 proof screenshots
(`IN`, `JP`, `SA`, `QA`, `UZ`) to `docs/screenshots/`, and writes
`.cache_tmp/stage_4c_verified_slots.json`.
"""
from __future__ import annotations

import json
import math
import os
import re
import subprocess
import sys
import time
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
SHOTS_DIR = ROOT / "docs" / "screenshots"
CACHE_DIR = ROOT / ".cache_tmp"
OUT_JSON = CACHE_DIR / "stage_4c_verified_slots.json"
DIST_DIR = ROOT / "frontend" / "dist"
BASE_URL = os.environ.get("STAGE4C_URL", "http://127.0.0.1:5173")

SLOT_SUFFIXES = [
    "AUDIO-01",
    "HERO-IMAGE-01",
    "HERO-VIDEO-01",
    "VISITED-01",
    "VISITED-02",
    "VISITED-03",
    "VISITED-04",
    "VISITED-05",
    "HERITAGE-01",
    "HERITAGE-02",
    "HERITAGE-03",
    "HERITAGE-04",
    "HERITAGE-05",
]

PROOF_ISOS = ["IN", "JP", "SA", "QA", "UZ"]


def parse_rgb(s: str) -> tuple[int, int, int] | None:
    m = re.match(r"rgba?\(\s*(\d+),\s*(\d+),\s*(\d+)", s or "")
    if not m:
        return None
    return int(m.group(1)), int(m.group(2)), int(m.group(3))


def rel_lum(rgb: tuple[int, int, int]) -> float:
    def ch(v: int) -> float:
        x = v / 255.0
        return x / 12.92 if x <= 0.03928 else ((x + 0.055) / 1.055) ** 2.4

    return 0.2126 * ch(rgb[0]) + 0.7152 * ch(rgb[1]) + 0.0722 * ch(rgb[2])


def contrast(fg: tuple[int, int, int], bg: tuple[int, int, int]) -> float:
    la, lb = rel_lum(fg), rel_lum(bg)
    hi, lo = max(la, lb), min(la, lb)
    return (hi + 0.05) / (lo + 0.05)


def rgb_to_hex(rgb: tuple[int, int, int]) -> str:
    return "#{:02X}{:02X}{:02X}".format(*rgb)


def get_all_48_isos() -> list[str]:
    data_path = ROOT / "frontend" / "src" / "data" / "asia_electoral_commissions.json"
    raw = json.loads(data_path.read_text(encoding="utf-8"))
    countries = raw.get("countries", raw) if isinstance(raw, dict) else raw
    isos = sorted(c["iso2"].upper() for c in countries)
    assert len(isos) == 48, f"Expected 48 countries, got {len(isos)}"
    return isos


def wait_for_server(url: str, timeout: float = 20.0) -> bool:
    import socket
    from urllib.parse import urlparse

    parsed = urlparse(url)
    host = parsed.hostname or "127.0.0.1"
    port = parsed.port or 5173
    deadline = time.time() + timeout
    while time.time() < deadline:
        try:
            with socket.create_connection((host, port), timeout=1.5):
                return True
        except Exception:
            time.sleep(0.3)
    return False


def audit_country(page, iso: str, viewport_name: str, is_desktop: bool) -> dict:
    errors: list[str] = []
    console_errors: list[str] = []
    page_errors: list[str] = []

    def on_console(msg):
        if msg.type == "error":
            txt = msg.text
            # Ignore external network/font load failures in offline sandbox
            if "fonts.googleapis.com" in txt or "fonts.gstatic.com" in txt or "ERR_NAME_NOT_RESOLVED" in txt or "ERR_INTERNET_DISCONNECTED" in txt or "Failed to load resource" in txt:
                return
            console_errors.append(txt)

    def on_pageerror(err):
        page_errors.append(str(err))

    page.on("console", on_console)
    page.on("pageerror", on_pageerror)

    try:
        url = f"{BASE_URL}/country/{iso}?nopreloader=1"
        page.goto(url, wait_until="domcontentloaded", timeout=30000)
        page.wait_for_selector(f'.sc-root.sc-iso-{iso.lower()}', timeout=15000)
        page.wait_for_timeout(320)

        probe = page.evaluate(
            """(expectedIso) => {
              const root = document.querySelector('.sc-root');
              const cs = root ? getComputedStyle(root) : null;
              const sections = Array.from(document.querySelectorAll('[data-section]')).map(el => el.getAttribute('data-section'));
              const mapEls = Array.from(document.querySelectorAll('[data-country-outline-map="true"], .sgs-geo-ltr-wrap'));
              const mapOutsideS1 = mapEls.filter(el => !el.closest('[data-section="1"]')).length;
              const mapDirOk = mapEls.every(el => el.getAttribute('dir') === 'ltr' || el.querySelector('[dir="ltr"]') !== null);

              const slotEls = Array.from(document.querySelectorAll('[data-slot-id]'));
              const slots = slotEls.map(el => {
                const r = el.getBoundingClientRect();
                return {
                  id: el.getAttribute('data-slot-id'),
                  kind: el.getAttribute('data-slot-kind'),
                  w: Math.round(r.width),
                  h: Math.round(r.height),
                };
              });

              const mediaTags = document.querySelectorAll('video, audio').length;
              const textContent = document.body.innerText || '';
              const hasZeroUnesco = /\\b0\\s+UNESCO\\b/i.test(textContent);
              const overflow = document.documentElement.scrollWidth - window.innerWidth;

              // Check heading text contrast inside sc-root
              const h1 = root ? root.querySelector('h1') : null;
              const h1Color = h1 ? getComputedStyle(h1).color : (cs ? cs.color : '');
              const bgColor = cs ? cs.backgroundColor : '';

              return {
                sections,
                mapCount: mapEls.length,
                mapOutsideS1,
                mapDirOk,
                slots,
                mediaTags,
                hasZeroUnesco,
                overflow,
                scrollWidth: document.documentElement.scrollWidth,
                innerWidth: window.innerWidth,
                h1Color,
                bgColor,
                layoutId: root ? root.getAttribute('data-country-layout') : '',
                shellKind: root ? root.getAttribute('data-shell-kind') : '',
                visitedLayout: root ? root.getAttribute('data-visited-layout') : '',
                heritageLayout: root ? root.getAttribute('data-heritage-layout') : '',
              };
            }""",
            iso,
        )

        if console_errors:
            errors.append(f"console_errors({len(console_errors)}): {console_errors[:2]}")
        if page_errors:
            errors.append(f"page_errors({len(page_errors)}): {page_errors[:2]}")
        if probe["overflow"] > 1:
            errors.append(f"overflow={probe['overflow']}px ({probe['scrollWidth']}>{probe['innerWidth']})")
        if probe["sections"] != ["1", "2", "3", "4", "5"]:
            errors.append(f"sections={probe['sections']}")
        if probe["mapCount"] < 1:
            errors.append("missing_country_map_outline")
        if probe["mapOutsideS1"] > 0:
            errors.append(f"mid_page_map_outlines={probe['mapOutsideS1']}")
        if not probe["mapDirOk"]:
            errors.append("map_not_ltr_isolated")
        if probe["mediaTags"] > 0:
            errors.append(f"live_media_tags={probe['mediaTags']}")
        if probe["hasZeroUnesco"]:
            errors.append("found_0_unesco_counter")

        expected_ids = [f"{iso}-{sfx}" for sfx in SLOT_SUFFIXES]
        seen_ids = [s["id"] for s in probe["slots"]]
        if len(seen_ids) != 13 or set(seen_ids) != set(expected_ids):
            missing = sorted(set(expected_ids) - set(seen_ids))
            extra = sorted(set(seen_ids) - set(expected_ids))
            errors.append(f"slots_mismatch count={len(seen_ids)} missing={missing} extra={extra}")

        for s in probe["slots"]:
            if s["w"] < 120 or s["h"] < 40:
                errors.append(f"slot_too_small {s['id']}={s['w']}x{s['h']}")

        fg_rgb = parse_rgb(probe["h1Color"])
        bg_rgb = parse_rgb(probe["bgColor"])
        ratio = None
        bg_hex = None
        if fg_rgb and bg_rgb:
            ratio = round(contrast(fg_rgb, bg_rgb), 2)
            bg_hex = rgb_to_hex(bg_rgb)
            if ratio < 4.5:
                errors.append(f"contrast_fail={ratio} fg={probe['h1Color']} bg={probe['bgColor']}")
            if bg_hex == "#FAF9F6" and iso != "TM":
                errors.append(f"unauthorized_pure_white={bg_hex}")
            if bg_hex == "#050507" and iso != "KP":
                errors.append(f"unauthorized_pure_black={bg_hex}")

        return {
            "iso2": iso,
            "viewport": viewport_name,
            "ok": len(errors) == 0,
            "errors": errors,
            "layoutId": probe["layoutId"],
            "shellKind": probe["shellKind"],
            "visitedLayout": probe["visitedLayout"],
            "heritageLayout": probe["heritageLayout"],
            "bgHex": bg_hex,
            "contrast": ratio,
            "overflow": probe["overflow"],
            "slots": sorted(set(seen_ids)),
        }
    finally:
        page.remove_listener("console", on_console)
        page.remove_listener("pageerror", on_pageerror)


def audit_global(page, viewport_name: str) -> dict:
    errors: list[str] = []
    console_errors: list[str] = []
    page_errors: list[str] = []

    def on_console(msg):
        if msg.type == "error":
            txt = msg.text
            if "fonts.googleapis.com" in txt or "fonts.gstatic.com" in txt or "ERR_NAME_NOT_RESOLVED" in txt or "ERR_INTERNET_DISCONNECTED" in txt or "Failed to load resource" in txt:
                return
            console_errors.append(txt)

    def on_pageerror(err):
        page_errors.append(str(err))

    page.on("console", on_console)
    page.on("pageerror", on_pageerror)
    try:
        page.goto(f"{BASE_URL}/", wait_until="domcontentloaded", timeout=30000)
        page.wait_for_selector('[data-slot-id="GLOBAL-AUDIO-00"]', timeout=15000)
        page.wait_for_timeout(450)

        # Skip preloader cleanly if active
        skip_btn = page.locator('[data-skip-showreel="true"]')
        if skip_btn.count() > 0 and skip_btn.first.is_visible():
            skip_btn.first.click()
            page.wait_for_timeout(500)

        probe = page.evaluate(
            """() => {
              const slot = document.querySelector('[data-slot-id="GLOBAL-AUDIO-00"]');
              const r = slot ? slot.getBoundingClientRect() : {width: 0, height: 0};
              return {
                overflow: document.documentElement.scrollWidth - window.innerWidth,
                slotFound: Boolean(slot),
                slotKind: slot ? slot.getAttribute('data-slot-kind') : null,
                slotW: Math.round(r.width),
                slotH: Math.round(r.height),
                hasFlagRibbon: Boolean(document.querySelector('[data-single-flag-ribbon="true"]')),
                hasRing: Boolean(document.querySelector('[data-cylindrical-ring="true"]')),
                has2DMap: document.querySelectorAll('.asia-map-country').length,
                realmPills: document.querySelectorAll('.legend-pill[data-model-color]').length,
              };
            }"""
        )

        if console_errors:
            errors.append(f"console_errors({len(console_errors)}): {console_errors[:2]}")
        if page_errors:
            errors.append(f"page_errors({len(page_errors)}): {page_errors[:2]}")
        if probe["overflow"] > 1:
            errors.append(f"overflow={probe['overflow']}px")
        if not probe["slotFound"] or probe["slotKind"] != "audio":
            errors.append("missing_GLOBAL_AUDIO_00")
        if probe["slotW"] < 120 or probe["slotH"] < 40:
            errors.append(f"global_audio_too_small={probe['slotW']}x{probe['slotH']}")
        if not probe["hasFlagRibbon"] or not probe["hasRing"] or probe["has2DMap"] != 48:
            errors.append(f"global_widgets_incomplete={probe}")

        return {
            "route": "/",
            "viewport": viewport_name,
            "ok": len(errors) == 0,
            "errors": errors,
            "probe": probe,
        }
    finally:
        page.remove_listener("console", on_console)
        page.remove_listener("pageerror", on_pageerror)


def switch_locale_check(page, iso: str, locale: str, expect_rtl: bool) -> dict:
    errors: list[str] = []
    page.goto(f"{BASE_URL}/country/{iso}?nopreloader=1", wait_until="domcontentloaded", timeout=30000)
    page.wait_for_selector(f'.sc-root.sc-iso-{iso.lower()}', timeout=15000)
    page.wait_for_timeout(200)

    # Prefer CountryLanguageBar inline pill, else fallback to LanguageMenuPopover
    pill = page.locator(f'.country-lang-bar [data-clb-locale="{locale}"]')
    if pill.count() > 0:
        pill.first.click()
    else:
        page.locator('button[aria-label="Select UI language"]').first.click()
        page.wait_for_selector(f'[data-locale-option="{locale}"]', timeout=5000)
        page.locator(f'[data-locale-option="{locale}"]').first.click()

    page.wait_for_timeout(350)
    res = page.evaluate(
        """() => ({
          lang: document.documentElement.lang,
          dir: document.documentElement.dir,
          overflow: document.documentElement.scrollWidth - window.innerWidth,
          mapDir: document.querySelector('.sgs-geo-ltr-wrap')?.getAttribute('dir') || null,
        })"""
    )
    if res["lang"] != locale:
        errors.append(f"lang={res['lang']} expected={locale}")
    expected_dir = "rtl" if expect_rtl else "ltr"
    if res["dir"] != expected_dir:
        errors.append(f"dir={res['dir']} expected={expected_dir}")
    if res["overflow"] > 1:
        errors.append(f"overflow={res['overflow']}px")
    if res["mapDir"] != "ltr":
        errors.append(f"map_dir={res['mapDir']} expected=ltr")

    # Reset back to en
    en_pill = page.locator('.country-lang-bar [data-clb-locale="en"]')
    if en_pill.count() > 0:
        en_pill.first.click()
        page.wait_for_timeout(150)

    return {"iso2": iso, "locale": locale, "ok": len(errors) == 0, "errors": errors, "state": res}


def main() -> int:
    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    SHOTS_DIR.mkdir(parents=True, exist_ok=True)

    isos = get_all_48_isos()

    server_proc = None
    if not wait_for_server(BASE_URL, timeout=1.2):
        print(f"Starting Vite dev server at {BASE_URL}...")
        vite_bin = str(ROOT / "frontend" / "node_modules" / "vite" / "bin" / "vite.js")
        server_proc = subprocess.Popen(
            ["node", vite_bin, "--host", "127.0.0.1", "--port", "5173", "--strictPort"],
            cwd=str(ROOT / "frontend"),
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        if not wait_for_server(BASE_URL, timeout=25.0):
            print("ERROR: Dev server failed to start on 5173", file=sys.stderr)
            if server_proc:
                server_proc.terminate()
            return 1

    chrome_args = [
        "--use-gl=angle",
        "--use-angle=swiftshader",
        "--enable-unsafe-swiftshader",
        "--ignore-gpu-blocklist",
    ]

    desktop_results = []
    mobile_results = []
    locale_checks = []
    verified_slots = {"global": ["GLOBAL-AUDIO-00"], "countries": {}}

    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(channel="chrome", headless=True, args=chrome_args)

            # ── 1. Desktop 1440x900 ──
            dctx = browser.new_context(viewport={"width": 1440, "height": 900}, device_scale_factor=1)
            dpage = dctx.new_page()

            print("[1/3] Auditing Global Page (/) on Desktop 1440x900...")
            g_desktop = audit_global(dpage, "1440x900")
            print(f"  / desktop: {'PASS' if g_desktop['ok'] else 'FAIL'} {g_desktop['errors']}")

            print("[2/3] Auditing all 48 Country Pages on Desktop 1440x900...")
            for iso in isos:
                r = audit_country(dpage, iso, "1440x900", True)
                desktop_results.append(r)
                verified_slots["countries"][iso] = r["slots"]
                if not r["ok"]:
                    print(f"  FAIL {iso} (desktop): {r['errors']}")
                if iso in PROOF_ISOS:
                    # Trigger scroll-reveals down the page so KineticText is visible in full-page proof screenshots
                    total_h = dpage.evaluate("() => document.body.scrollHeight")
                    for y in range(0, total_h + 600, 650):
                        dpage.evaluate(f"() => window.scrollTo(0, {y})")
                        dpage.wait_for_timeout(120)
                    dpage.evaluate("() => window.scrollTo(0, 0)")
                    dpage.wait_for_timeout(550)
                    shot_path = SHOTS_DIR / f"stage4c-skeleton-{iso}-1440.png"
                    dpage.screenshot(path=str(shot_path), full_page=True)
                    print(f"  Saved screenshot: {shot_path.relative_to(ROOT)}")

            # Spot-check RTL (ar, ur, fa) + CJK/Indic (hi, te, ja, ko, zh)
            print("[2b/3] Spot-checking RTL & CJK/Indic locales on Desktop...")
            for iso, loc, is_rtl in [
                ("SA", "ar", True),
                ("PK", "ur", True),
                ("IR", "fa", True),
                ("IN", "hi", False),
                ("IN", "te", False),
                ("JP", "ja", False),
                ("KR", "ko", False),
                ("CN", "zh", False),
            ]:
                lr = switch_locale_check(dpage, iso, loc, is_rtl)
                locale_checks.append(lr)
                print(f"  locale {iso}->{loc} ({'RTL' if is_rtl else 'LTR'}): {'PASS' if lr['ok'] else 'FAIL'} {lr['errors']}")

            dctx.close()

            # ── 2. Mobile 360x800 ──
            mctx = browser.new_context(viewport={"width": 360, "height": 800}, device_scale_factor=1)
            mpage = mctx.new_page()

            print("[3/3] Auditing Global Page (/) + all 48 Countries on Mobile 360x800...")
            g_mobile = audit_global(mpage, "360x800")
            print(f"  / mobile: {'PASS' if g_mobile['ok'] else 'FAIL'} {g_mobile['errors']}")

            for iso in isos:
                r = audit_country(mpage, iso, "360x800", False)
                mobile_results.append(r)
                if not r["ok"]:
                    print(f"  FAIL {iso} (mobile): {r['errors']}")

            mctx.close()
            browser.close()
    finally:
        if server_proc:
            # Leave dev server running only if started externally; stop temporary child if we spawned it?
            # Actually user asked to "leave http://localhost:5173/ running!" — we will verify/start cleanly in final step.
            server_proc.terminate()

    d_pass = sum(1 for r in desktop_results if r["ok"])
    m_pass = sum(1 for r in mobile_results if r["ok"])
    l_pass = sum(1 for r in locale_checks if r["ok"])
    all_ok = g_desktop["ok"] and g_mobile["ok"] and d_pass == 48 and m_pass == 48 and l_pass == len(locale_checks)

    payload = {
        "stage": "4C",
        "timestamp": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "summary": {
            "all_ok": all_ok,
            "global_desktop_ok": g_desktop["ok"],
            "global_mobile_ok": g_mobile["ok"],
            "countries_desktop_passed": f"{d_pass}/48",
            "countries_mobile_passed": f"{m_pass}/48",
            "locale_checks_passed": f"{l_pass}/{len(locale_checks)}",
            "total_verified_slots": 1 + sum(len(v) for v in verified_slots["countries"].values()),
            "unique_visited_layouts": sorted({r["visitedLayout"] for r in desktop_results}),
            "unique_heritage_layouts": sorted({r["heritageLayout"] for r in desktop_results}),
            "unique_shell_kinds": len({r["shellKind"] for r in desktop_results}),
            "pure_white_owners": sorted(r["iso2"] for r in desktop_results if r["bgHex"] == "#FAF9F6"),
            "pure_black_owners": sorted(r["iso2"] for r in desktop_results if r["bgHex"] == "#050507"),
        },
        "verified_slots": verified_slots,
        "global_desktop": g_desktop,
        "global_mobile": g_mobile,
        "locale_checks": locale_checks,
        "desktop_failures": [r for r in desktop_results if not r["ok"]],
        "mobile_failures": [r for r in mobile_results if not r["ok"]],
    }
    OUT_JSON.write_text(json.dumps(payload, indent=2), encoding="utf-8")

    print("\n=== STAGE 4C AUDIT SUMMARY ===")
    print(json.dumps(payload["summary"], indent=2))
    print(f"Saved report: {OUT_JSON.relative_to(ROOT)}")
    return 0 if all_ok else 2


if __name__ == "__main__":
    raise SystemExit(main())
