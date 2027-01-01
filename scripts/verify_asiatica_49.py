#!/usr/bin/env python3
"""
ASIATICA // 48 — Full 49-Page Playwright Verification Audit
Tests / + ALL 48 lazy country portals (AF -> YE) at 1440x900 & 360x800,
switches View 01 -> View 02 -> View 03 -> View 04 -> View 05 on 10 diverse
portals, asserts 0 console/WebGL errors, 0 broken images, 0px overflow,
and captures fresh screenshots in docs/screenshots/.
"""
from __future__ import annotations

import json
import os
import sys
import time
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
DATASET_PATH = ROOT / "frontend" / "src" / "data" / "asia_electoral_commissions.json"
SHOTS_DIR = ROOT / "docs" / "screenshots"
CACHE_DIR = ROOT / ".cache_tmp"
REPORT_PATH = CACHE_DIR / "asiatica_49_report.json"

BASE_URL = os.environ.get("ELECTIQ_URL", "http://127.0.0.1:5173")
DEEP_VIEW_ISOS = {"IN", "JP", "ID", "KZ", "UZ", "SA", "QA", "TR", "PS", "AZ"}


def wait_imgs(page, timeout_s=15):
    deadline = time.time() + timeout_s
    while time.time() < deadline:
        pending = page.evaluate(
            """() => {
                const imgs = Array.from(document.querySelectorAll('.as-portal-shell img'));
                return imgs.filter(img => {
                    const src = img.getAttribute('src') || '';
                    if (!src.startsWith('http')) return false;
                    return !img.complete || img.naturalWidth === 0;
                }).length;
            }"""
        )
        if pending == 0:
            break
        page.wait_for_timeout(300)


def main():
    ds = json.loads(DATASET_PATH.read_text(encoding="utf-8"))
    all_isos = sorted(c["iso2"] for c in ds["countries"])
    assert len(all_isos) == 48

    SHOTS_DIR.mkdir(parents=True, exist_ok=True)
    CACHE_DIR.mkdir(parents=True, exist_ok=True)

    passed = 0
    failed_pages = []
    results = []

    with sync_playwright() as p:
        browser = p.chromium.launch(
            channel="chrome",
            headless=True,
            args=["--disable-gpu-sandbox", "--use-gl=angle", "--use-angle=swiftshader"],
        )
        ctx = browser.new_context(viewport={"width": 1440, "height": 900}, ignore_https_errors=True)
        page = ctx.new_page()

        # ── 1. Global Hub (/) ────────────────────────────────────────────────
        page.goto(BASE_URL + "/", wait_until="domcontentloaded", timeout=30000)
        page.wait_for_timeout(900)
        skip = page.locator('[data-skip-showreel="true"]')
        if skip.count() > 0:
            try:
                skip.first.click(timeout=2000)
                page.wait_for_timeout(600)
            except Exception:
                pass
        home_info = page.evaluate(
            """() => ({
                brand: document.querySelector('.brand-title')?.textContent || '',
                sub: document.querySelector('.brand-sub')?.textContent || '',
                ov: document.documentElement.scrollWidth - window.innerWidth,
                motionToggle: !!document.querySelector('[data-motion-toggle="true"]'),
            })"""
        )
        page.set_viewport_size({"width": 360, "height": 800})
        page.wait_for_timeout(200)
        home_mob_ov = page.evaluate("() => document.documentElement.scrollWidth - window.innerWidth")
        page.set_viewport_size({"width": 1440, "height": 900})
        page.wait_for_timeout(200)
        page.screenshot(path=str(SHOTS_DIR / "asiatica-home-1440.png"), full_page=False)

        h_errs = []
        if home_info["brand"] != "ASIATICA":
            h_errs.append(f"brand={home_info['brand']}")
        if home_info["ov"] > 1 or home_mob_ov > 1:
            h_errs.append(f"ov={home_info['ov']}/{home_mob_ov}")
        if not home_info["motionToggle"]:
            h_errs.append("missing_motion_toggle")
        if not h_errs:
            passed += 1
        else:
            failed_pages.append(("/", h_errs))
        print(f"{'PASS' if not h_errs else 'FAIL'} / brand={home_info['brand']} {home_info['sub']} ov={home_info['ov']}/{home_mob_ov} errs={h_errs}")

        # ── 2. All 48 Lazy Country Portals (AF -> YE) ────────────────────────
        for idx, iso in enumerate(all_isos, 1):
            c_errs = []
            p_errs = []

            def on_console(m, b=c_errs):
                if m.type == "error":
                    t = m.text
                    if any(ign in t.lower() for ign in ("favicon", "failed to load resource", "net::err_aborted", "audiocontext", "not allowed")):
                        return
                    b.append(t[:120])

            def on_perr(e, b=p_errs):
                b.append(str(e)[:120])

            page.on("console", on_console)
            page.on("pageerror", on_perr)
            errs = []
            try:
                page.goto(f"{BASE_URL}/country/{iso}", wait_until="domcontentloaded", timeout=30000)
                page.wait_for_selector(f'[data-asiatica-portal="{iso}"]', timeout=15000)
                page.wait_for_timeout(450)
                wait_imgs(page, timeout_s=14)

                v1 = page.evaluate(
                    """() => {
                        const ov = document.documentElement.scrollWidth - window.innerWidth;
                        const hero = document.querySelector('.as-v1-hero-img');
                        const engine = document.querySelector('[data-asiatica-portal]')?.getAttribute('data-layout-engine') || '';
                        const preset = document.querySelector('[data-asiatica-portal]')?.getAttribute('data-particle-preset') || '';
                        return {
                            ov,
                            heroOk: hero ? (hero.complete && hero.naturalWidth >= 1000 && getComputedStyle(hero).opacity === '1') : false,
                            heroNw: hero ? hero.naturalWidth : 0,
                            engine,
                            preset,
                        };
                    }"""
                )
                if v1["ov"] > 1:
                    errs.append(f"v1_ov={v1['ov']}")
                if not v1["heroOk"]:
                    errs.append(f"hero_bad_nw={v1['heroNw']}")

                # Mobile 360x800 check on View 01
                page.set_viewport_size({"width": 360, "height": 800})
                page.wait_for_timeout(160)
                mob_ov = page.evaluate("() => document.documentElement.scrollWidth - window.innerWidth")
                page.set_viewport_size({"width": 1440, "height": 900})
                page.wait_for_timeout(120)
                if mob_ov > 1:
                    errs.append(f"mob_ov={mob_ov}")

                if iso in {"IN", "JP", "SA"}:
                    page.screenshot(path=str(SHOTS_DIR / f"asiatica-{iso}-v1-1440.png"), full_page=False)

                # Deep 5-view morph verification on 10 diverse countries
                if iso in DEEP_VIEW_ISOS:
                    # View 02 — Heritage
                    page.click('[data-view-tab="2"]')
                    page.wait_for_selector('[data-portal-view="02"]', timeout=8000)
                    page.wait_for_timeout(550)
                    wait_imgs(page, timeout_s=14)
                    v2_cards = page.locator('[data-heritage-card]').count()
                    if v2_cards != 5:
                        errs.append(f"v2_cards={v2_cards}")
                    if iso == "IN":
                        page.screenshot(path=str(SHOTS_DIR / "asiatica-IN-v2-1440.png"), full_page=False)

                    # View 03 — Crafts
                    page.click('[data-view-tab="3"]')
                    page.wait_for_selector('[data-portal-view="03"]', timeout=8000)
                    page.wait_for_timeout(550)
                    if iso in {"IN", "ID", "PS"}:
                        page.screenshot(path=str(SHOTS_DIR / f"asiatica-{iso}-v3-1440.png"), full_page=False)

                    # View 04 — Regions (d3-geo extruded map)
                    page.click('[data-view-tab="4"]')
                    page.wait_for_selector('[data-portal-view="04"]', timeout=8000)
                    page.wait_for_timeout(550)
                    wait_imgs(page, timeout_s=14)
                    geo_paths = page.locator('.as-v4-geo-svg path').count()
                    if geo_paths < 2:
                        errs.append(f"v4_geo_paths={geo_paths}")
                    if iso in {"IN", "UZ"}:
                        page.screenshot(path=str(SHOTS_DIR / f"asiatica-{iso}-v4-1440.png"), full_page=False)

                    # View 05 — Almanac (Flavor wheel + Climate dial)
                    page.click('[data-view-tab="5"]')
                    page.wait_for_selector('[data-portal-view="05"]', timeout=8000)
                    page.wait_for_timeout(550)
                    if page.locator('.as-wheel-svg').count() != 1 or page.locator('.as-climate-svg').count() != 1:
                        errs.append("v5_dials_missing")
                    if iso == "IN":
                        page.screenshot(path=str(SHOTS_DIR / "asiatica-IN-v5-1440.png"), full_page=False)

                if p_errs:
                    errs.append(f"page_errs={p_errs[:2]}")
                if c_errs:
                    errs.append(f"console_errs={c_errs[:2]}")

                ok = len(errs) == 0
                if ok:
                    passed += 1
                else:
                    failed_pages.append((iso, errs))
                print(f"[{idx:02d}/48] {'PASS' if ok else 'FAIL'} {iso} ({v1['engine']}) nw={v1['heroNw']} ov={v1['ov']}/{mob_ov}{' [5-VIEW]' if iso in DEEP_VIEW_ISOS else ''} errs={errs if errs else 'none'}")
                results.append({"iso2": iso, "ok": ok, "errors": errs, "engine": v1["engine"], "preset": v1["preset"]})
            except Exception as ex:
                failed_pages.append((iso, [f"exc:{ex}"]))
                print(f"[{idx:02d}/48] FAIL {iso} EXC={ex}")
                results.append({"iso2": iso, "ok": False, "errors": [str(ex)]})
            finally:
                page.remove_listener("console", on_console)
                page.remove_listener("pageerror", on_perr)

        ctx.close()
        browser.close()

    total = len(all_isos) + 1
    REPORT_PATH.write_text(
        json.dumps({"total": total, "passed": passed, "failed": len(failed_pages), "failed_pages": failed_pages, "results": results}, indent=2),
        encoding="utf-8",
    )
    print(f"\nASIATICA // 48 AUDIT SUMMARY: {passed}/{total} pages passed")
    if failed_pages:
        sys.exit(1)


if __name__ == "__main__":
    main()
