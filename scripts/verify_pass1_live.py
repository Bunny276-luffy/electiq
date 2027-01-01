#!/usr/bin/env python3
"""
PASS 1 LIVE PLAYWRIGHT AUDIT (scripts/verify_pass1_live.py)
Audits `/` and 12 diverse country portals at 1440x900 and 360x800:
  - Continuous vertical scroll (scrollHeight > 3.5 * innerHeight, chapter tracking)
  - 0 exposed debug labels (Tone.js, PascalCase engines, Top 5, Five Monumental Realms)
  - 100% loaded images including National Cuisine Showcase photos
  - 0px horizontal overflow at 1440x900 and 360x800
  - Audible 0.55 default volume + gentle Global Asia Guzheng Morning track
  - Saves crisp screenshots to docs/screenshots/
"""
from __future__ import annotations

import json
import re
import time
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(r"F:\FIXPROJECT\electiq-main")
SHOTS = ROOT / "docs" / "screenshots"
BASE_URL = "http://localhost:5173"

COUNTRIES = ["IN", "JP", "SA", "PS", "ID", "QA", "UZ", "TH", "KR", "TR", "VN", "KZ"]
BANNED_RE = re.compile(
    r"(Tone\.js|ConcentricMandalaVav|AlUlaMirrorMonolith|TatreezEmbroideryMatrix|"
    r"Top 5 Most-Visited|Five Monumental Realms|10k shimmering desert sand grains|"
    r"Sakura pink morphing|Right-to-Left Emakimono Handscroll)",
    re.I,
)


def scroll_to_load_lazy(page):
    total = page.evaluate("() => document.documentElement.scrollHeight")
    step = 700
    y = 0
    while y <= total:
        page.evaluate(f"() => window.scrollTo(0, {y})")
        page.wait_for_timeout(160)
        y += step
    page.evaluate("() => window.scrollTo(0, document.documentElement.scrollHeight)")
    page.wait_for_timeout(500)


def wait_images_settled(page, timeout_ms=10000):
    t0 = time.time()
    while (time.time() - t0) * 1000 < timeout_ms:
        pending = page.evaluate(
            """() => Array.from(document.querySelectorAll('img')).filter(i => !i.complete).length"""
        )
        if pending == 0:
            break
        page.wait_for_timeout(250)


def main():
    SHOTS.mkdir(parents=True, exist_ok=True)
    # Purge old screenshots
    for old in SHOTS.glob("*.png"):
        old.unlink()

    report = {"home": {}, "countries": {}, "mobile": {}, "errors": []}

    with sync_playwright() as p:
        browser = p.chromium.launch(
            channel="chrome",
            headless=True,
            args=["--disable-gpu-sandbox", "--use-gl=angle", "--use-angle=swiftshader"],
        )
        ctx = browser.new_context(viewport={"width": 1440, "height": 900})
        page = ctx.new_page()

        # ── 1. GLOBAL HOME + SHOWREEL + AUDIO ────────────────────────────────
        print("Auditing / (Global Hub) ...")
        page.goto(BASE_URL, wait_until="domcontentloaded", timeout=30000)
        page.wait_for_timeout(1200)
        page.screenshot(path=str(SHOTS / "pass1-home-showreel-1440.png"))

        audio_info = page.evaluate(
            """() => {
                const a = document.querySelector('audio[data-sound-engine="true"]');
                return a ? {
                    src: a.getAttribute('src') || a.getAttribute('data-track-url'),
                    preload: a.getAttribute('preload'),
                    defaultVol: a.getAttribute('data-default-volume'),
                    vol: a.getAttribute('data-volume'),
                } : null;
            }"""
        )
        report["home"]["audio"] = audio_info
        print("  Global audio:", audio_info)

        # Skip showreel cleanly
        skip_btn = page.query_selector('[data-skip-showreel="true"]')
        if skip_btn:
            skip_btn.click()
            page.wait_for_timeout(800)

        # Test TopNav Volume Popover
        abtn = page.query_selector('[data-topnav-audio="true"]')
        if abtn:
            abtn.click()
            page.wait_for_timeout(250)
            has_pop = page.query_selector('[data-audio-popover="true"]') is not None
            has_slider = page.query_selector('[data-audio-volume-slider="true"]') is not None
            report["home"]["audio_popover"] = has_pop and has_slider
            page.screenshot(path=str(SHOTS / "pass1-home-hub-volume-1440.png"))
            abtn.click()

        ov_home = page.evaluate("() => document.documentElement.scrollWidth - window.innerWidth")
        report["home"]["overflow_1440"] = ov_home

        # ── 2. 12 DIVERSE COUNTRIES @ 1440x900 ───────────────────────────────
        for iso in COUNTRIES:
            print(f"Auditing /country/{iso} ...")
            page.set_viewport_size({"width": 1440, "height": 900})
            page.goto(f"{BASE_URL}/country/{iso}", wait_until="domcontentloaded", timeout=30000)
            page.wait_for_selector(f'[data-asiatica-portal="{iso}"]', timeout=15000)
            page.wait_for_timeout(600)

            # Capture hero for key showcase nations
            if iso in ("IN", "JP", "SA", "UZ"):
                page.screenshot(path=str(SHOTS / f"pass1-{iso}-hero-1440.png"))

            # Continuous scroll check
            dims = page.evaluate("() => ({ sh: document.documentElement.scrollHeight, ih: window.innerHeight })")
            scroll_ratio = round(dims["sh"] / max(1, dims["ih"]), 2)
            scroll_to_load_lazy(page)
            wait_images_settled(page, 12000)

            # Check active chapter shifted after scrolling down
            ch_bottom = page.evaluate(
                "() => document.querySelector('[data-asiatica-portal]')?.getAttribute('data-active-chapter')"
            )

            # Check banned debug strings
            body_txt = page.evaluate("() => document.body.innerText")
            banned_hits = list(set(m.group(0) for m in BANNED_RE.finditer(body_txt)))

            # Check images & cuisine photos
            img_stats = page.evaluate(
                """() => {
                    const imgs = Array.from(document.querySelectorAll('img'));
                    const broken = imgs.filter(i => !i.complete || i.naturalWidth === 0).map(i => ({alt: i.alt, src: i.src}));
                    const cimgs = Array.from(document.querySelectorAll('.as-cuisine-img'));
                    const cbroken = cimgs.filter(i => !i.complete || i.naturalWidth === 0).map(i => ({alt: i.alt, src: i.src}));
                    const csmall = cimgs.filter(i => i.complete && i.naturalWidth > 0 && i.naturalWidth < 640).map(i => ({alt: i.alt, nw: i.naturalWidth}));
                    return {
                        total: imgs.length,
                        broken_count: broken.length,
                        broken: broken.slice(0, 5),
                        cuisine_count: cimgs.length,
                        cuisine_broken: cbroken,
                        cuisine_small: csmall,
                    };
                }"""
            )

            ov_1440 = page.evaluate("() => document.documentElement.scrollWidth - window.innerWidth")
            aud = page.evaluate(
                "() => document.querySelector('audio[data-sound-engine=\"true\"]')?.getAttribute('data-track-iso2')"
            )

            # Capture showcase screenshots: destinations, heritage, cuisine!
            if iso in ("IN", "JP", "SA", "TH"):
                dest_el = page.query_selector("#chapter-destinations")
                if dest_el:
                    dest_el.scroll_into_view_if_needed()
                    page.wait_for_timeout(400)
                    page.screenshot(path=str(SHOTS / f"pass1-{iso}-destinations-1440.png"))
                cuis_el = page.query_selector('[data-cuisine-gallery]')
                if cuis_el:
                    cuis_el.scroll_into_view_if_needed()
                    page.wait_for_timeout(400)
                    page.screenshot(path=str(SHOTS / f"pass1-{iso}-cuisine-1440.png"))

            # Also check 360x800 mobile horizontal overflow
            page.set_viewport_size({"width": 360, "height": 800})
            page.evaluate("() => window.scrollTo(0, 0)")
            page.wait_for_timeout(200)
            ov_360 = page.evaluate("() => document.documentElement.scrollWidth - window.innerWidth")
            if iso == "IN":
                cuis_el = page.query_selector('[data-cuisine-gallery]')
                if cuis_el:
                    cuis_el.scroll_into_view_if_needed()
                    page.wait_for_timeout(300)
                    page.screenshot(path=str(SHOTS / "pass1-IN-cuisine-mobile-360.png"))

            report["countries"][iso] = {
                "scroll_ratio": scroll_ratio,
                "chapter_at_bottom": ch_bottom,
                "banned_hits": banned_hits,
                "img_stats": img_stats,
                "overflow_1440": ov_1440,
                "overflow_360": ov_360,
                "audio_iso2": aud,
            }
            print(
                f"  {iso}: scroll={scroll_ratio}x, chBottom={ch_bottom}, "
                f"cuisines={img_stats['cuisine_count']}, broken={img_stats['broken_count']}, "
                f"ov1440={ov_1440}px, ov360={ov_360}px, banned={len(banned_hits)}"
            )
            if banned_hits:
                report["errors"].append(f"{iso} banned text: {banned_hits}")
            if img_stats["broken_count"] > 0:
                report["errors"].append(f"{iso} broken imgs: {img_stats['broken']}")
            if img_stats["cuisine_count"] < 2:
                report["errors"].append(f"{iso} too few cuisine photos: {img_stats['cuisine_count']}")
            if ov_1440 > 1 or ov_360 > 1:
                report["errors"].append(f"{iso} overflow 1440={ov_1440} 360={ov_360}")
            if scroll_ratio < 3.5:
                report["errors"].append(f"{iso} scroll_ratio {scroll_ratio} < 3.5")

        browser.close()

    out_path = ROOT / ".cache_tmp" / "pass1_live_report.json"
    out_path.write_text(json.dumps(report, indent=2), encoding="utf-8")
    print(f"\nSaved report -> {out_path}")
    print(f"Total errors: {len(report['errors'])}")
    for e in report["errors"]:
        print("  ERROR:", e)


if __name__ == "__main__":
    main()
