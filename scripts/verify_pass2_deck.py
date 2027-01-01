#!/usr/bin/env python3
"""
PASS 2 FULL-VIEWPORT 6-STAGE PRESENTATION SWEEP (scripts/verify_pass2_deck.py)
Audits `/` and 12 diverse countries at 1440x900 and 360x800:
  - `/` is 100% silent (no audio src, no TopNav audio button)
  - Discrete 1-scroll = 1 full-screen 100vh stage transition (Stage 01 -> 06)
  - Zero 2D charts, zero studio toys, zero radar wheels, zero azimuth sliders
  - Visible ambient <video> elements mounted where available
  - 100% loaded landmark, festival, and cuisine photography
  - 0px horizontal overflow at 1440x900 and 360x800
"""
from __future__ import annotations

import json
import time
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(r"F:\FIXPROJECT\electiq-main")
SHOTS = ROOT / "docs" / "screenshots"
BASE_URL = "http://localhost:5173"
COUNTRIES = ["IN", "JP", "SA", "TH", "UZ", "QA", "KR", "CN", "TR", "ID", "AZ", "VN"]


def wait_imgs(page, timeout_s=9.0):
    t0 = time.time()
    while time.time() - t0 < timeout_s:
        pending = page.evaluate(
            "() => Array.from(document.querySelectorAll('img')).filter(i => !i.complete).length"
        )
        if pending == 0:
            break
        page.wait_for_timeout(200)


def main():
    SHOTS.mkdir(parents=True, exist_ok=True)
    for old in SHOTS.glob("*.png"):
        old.unlink()

    report = {"home": {}, "countries": {}, "errors": []}

    with sync_playwright() as p:
        browser = p.chromium.launch(
            channel="chrome",
            headless=True,
            args=["--disable-gpu-sandbox", "--use-gl=angle", "--use-angle=swiftshader"],
        )
        ctx = browser.new_context(viewport={"width": 1440, "height": 900})
        page = ctx.new_page()

        # ── 1. GLOBAL PAGE SILENCE CHECK ─────────────────────────────────────
        print("Auditing / (Global Page — Must Be Silent) ...")
        page.goto(BASE_URL, wait_until="domcontentloaded", timeout=30000)
        page.wait_for_timeout(900)
        home_audio = page.evaluate(
            """() => {
                const a = document.querySelector('audio[data-sound-engine="true"]');
                return {
                    hasAudioEl: !!a,
                    src: a ? a.getAttribute('src') : null,
                    globalSilent: a ? a.getAttribute('data-global-silent') : null,
                    hasTopNavBtn: !!document.querySelector('[data-topnav-audio="true"]'),
                    ov1440: document.documentElement.scrollWidth - window.innerWidth,
                };
            }"""
        )
        report["home"] = home_audio
        print("  Home:", home_audio)
        if home_audio["src"] or home_audio["hasTopNavBtn"]:
            report["errors"].append(f"Global page NOT silent: {home_audio}")

        # ── 2. 12 DIVERSE COUNTRIES — FULL 6-STAGE PRESENTATION SWEEP ────────
        for iso in COUNTRIES:
            print(f"Auditing /country/{iso} ...")
            page.set_viewport_size({"width": 1440, "height": 900})
            page.goto(f"{BASE_URL}/country/{iso}", wait_until="domcontentloaded", timeout=30000)
            page.wait_for_selector(f'[data-asiatica-portal="{iso}"]', timeout=15000)
            page.wait_for_timeout(700)
            wait_imgs(page, 8.0)

            lock_info = page.evaluate(
                """() => ({
                    sh: document.documentElement.scrollHeight,
                    ih: window.innerHeight,
                    ov: document.documentElement.scrollWidth - window.innerWidth,
                    arch: document.querySelector('[data-archetype]')?.getAttribute('data-archetype'),
                    audioIso: document.querySelector('audio[data-sound-engine="true"]')?.getAttribute('data-track-iso2'),
                    vol: document.querySelector('audio[data-sound-engine="true"]')?.getAttribute('data-default-volume'),
                    hasVideo: document.querySelectorAll('video').length,
                    toys: document.querySelectorAll('.as-craft-canvas, .as-v4-geo-svg, .as-climate-svg, .as-flavor-bars').length,
                })"""
            )

            stages_visited = [1]
            broken_total = 0

            if iso in ("IN", "JP", "SA", "QA", "UZ"):
                page.screenshot(path=str(SHOTS / f"deck-{iso}-s1-1440.png"))

            # Wheel-scroll cleanly through Stages 02 -> 06
            for expected in (2, 3, 4, 5, 6):
                page.mouse.move(720, 450)
                page.mouse.wheel(0, 120)
                page.wait_for_timeout(950)
                wait_imgs(page, 7.0)
                cur = page.evaluate(
                    "() => Number(document.querySelector('[data-active-stage]')?.getAttribute('data-active-stage') || 0)"
                )
                stages_visited.append(cur)
                broken = page.evaluate(
                    "() => Array.from(document.querySelectorAll('img')).filter(i => !i.complete || i.naturalWidth === 0).length"
                )
                broken_total += broken

                if iso == "IN" and expected in (2, 3, 4, 5, 6):
                    page.screenshot(path=str(SHOTS / f"deck-IN-s{expected}-1440.png"))
                elif iso == "JP" and expected in (3, 5, 6):
                    page.screenshot(path=str(SHOTS / f"deck-JP-s{expected}-1440.png"))
                elif iso == "SA" and expected in (2, 4, 6):
                    page.screenshot(path=str(SHOTS / f"deck-SA-s{expected}-1440.png"))
                elif iso == "TH" and expected in (3, 5):
                    page.screenshot(path=str(SHOTS / f"deck-TH-s{expected}-1440.png"))
                elif iso == "UZ" and expected == 4:
                    page.screenshot(path=str(SHOTS / f"deck-UZ-s4-1440.png"))

            # Check mobile 360x800 zero horizontal overflow
            page.set_viewport_size({"width": 360, "height": 800})
            page.wait_for_timeout(250)
            ov_360 = page.evaluate("() => document.documentElement.scrollWidth - window.innerWidth")
            if iso == "IN":
                page.screenshot(path=str(SHOTS / "deck-IN-s6-mobile-360.png"))

            ok_stages = stages_visited == [1, 2, 3, 4, 5, 6]
            locked_ok = lock_info["sh"] <= lock_info["ih"] + 4
            print(
                f"  {iso} [{lock_info['arch']}]: stages={stages_visited} lock={locked_ok} "
                f"video={lock_info['hasVideo']} toys={lock_info['toys']} "
                f"broken={broken_total} ov1440={lock_info['ov']}px ov360={ov_360}px"
            )
            report["countries"][iso] = {
                **lock_info,
                "stages_visited": stages_visited,
                "broken_total": broken_total,
                "ov_360": ov_360,
            }
            if not ok_stages:
                report["errors"].append(f"{iso} stages={stages_visited}")
            if not locked_ok:
                report["errors"].append(f"{iso} not locked: sh={lock_info['sh']} ih={lock_info['ih']}")
            if lock_info["toys"] > 0:
                report["errors"].append(f"{iso} found {lock_info['toys']} 2D charts/toys!")
            if broken_total > 0:
                report["errors"].append(f"{iso} broken imgs={broken_total}")
            if lock_info["ov"] > 1 or ov_360 > 1:
                report["errors"].append(f"{iso} overflow 1440={lock_info['ov']} 360={ov_360}")

        browser.close()

    out = ROOT / ".cache_tmp" / "pass2_deck_report.json"
    out.write_text(json.dumps(report, indent=2), encoding="utf-8")
    print(f"\nSaved report -> {out}")
    print(f"Total errors: {len(report['errors'])}")
    for e in report["errors"]:
        print("  ERROR:", e)


if __name__ == "__main__":
    main()
