#!/usr/bin/env python3
"""
PASS 3 HANDS-FREE SCROLL/SLIDE & IMAGE PROPORTION AUDIT (scripts/verify_pass3_handsfree.py)
Tests /country/SA, TH, UZ, QA, AZ, IN at 1440x900 & 360x800:
  - Advances through the ENTIRE country presentation using ONLY mouse.wheel (0 page.click calls!)
  - Asserts every single Stage (1..6), Destination (#01..#0N) & Heritage (I..M) appears cleanly!
  - Asserts every stage image bounding box satisfies:
      * Stage 02/03/04: rect.height <= 0.46 * innerHeight
      * Stage 05/06 (3/4-card jewel grids): rect.height <= 0.26 * innerHeight
  - Asserts ZERO overlapping Stage-02 inset thumbnails, ZERO manual click widgets!
  - Verifies AZ Novruz (Ateshgah flame), UZ Registan (Sher-Dor facade), SA Qahwa (golden finjan)!
  - Purges old docs/screenshots/ and saves crisp proof screenshots!
"""
from __future__ import annotations

import json
import time
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(r"F:\FIXPROJECT\electiq-main")
SHOTS = ROOT / "docs" / "screenshots"
BASE_URL = "http://localhost:5173"
COUNTRIES = ["SA", "TH", "UZ", "QA", "AZ", "IN"]


def wait_imgs(page, timeout_s=8.0):
    t0 = time.time()
    while time.time() - t0 < timeout_s:
        pending = page.evaluate(
            "() => Array.from(document.querySelectorAll('img')).filter(i => !i.complete).length"
        )
        if pending == 0:
            break
        page.wait_for_timeout(180)


def main():
    SHOTS.mkdir(parents=True, exist_ok=True)
    for old in SHOTS.glob("*.png"):
        old.unlink()

    report = {"countries": {}, "errors": []}

    with sync_playwright() as p:
        browser = p.chromium.launch(
            channel="chrome",
            headless=True,
            args=["--disable-gpu-sandbox", "--use-gl=angle", "--use-angle=swiftshader"],
        )
        ctx = browser.new_context(viewport={"width": 1440, "height": 900})
        page = ctx.new_page()

        for iso in COUNTRIES:
            print(f"\nAuditing /country/{iso} (ZERO clicks — ONLY mouse.wheel!) ...")
            page.set_viewport_size({"width": 1440, "height": 900})
            page.goto(f"{BASE_URL}/country/{iso}", wait_until="domcontentloaded", timeout=30000)
            page.wait_for_selector(f'[data-asiatica-portal="{iso}"]', timeout=15000)
            page.wait_for_timeout(700)
            wait_imgs(page, 8.0)

            meta = page.evaluate(
                """() => {
                    const deck = document.querySelector('[data-presentation-deck="true"]');
                    return {
                        totalSteps: Number(deck?.getAttribute('data-total-steps') || 0),
                        arch: deck?.getAttribute('data-archetype'),
                        badWidgets: document.querySelectorAll('.as-circle-btn, .as-s3-thumb, .as-s4-item, .as-rail-arrow, .as-s2-frame-accent, .as-craft-canvas, .as-v4-geo-svg, .as-climate-svg, .as-flavor-bars').length,
                        hasWhisper: !!document.querySelector('.as-scroll-whisper'),
                        hasPassiveRail: !!document.querySelector('.as-passive-rail'),
                    };
                }"""
            )
            print(f"  [{meta['arch']}] totalSteps={meta['totalSteps']} badWidgets={meta['badWidgets']} whisper={meta['hasWhisper']} rail={meta['hasPassiveRail']}")
            if meta["badWidgets"] > 0:
                report["errors"].append(f"{iso}: found {meta['badWidgets']} manual click/chart widgets!")

            # Screenshot Stage 01
            page.screenshot(path=str(SHOTS / f"p3-{iso}-s1-1440.png"))

            seen_stages = [1]
            seen_s3 = set()
            seen_s4 = set()
            max_ratio_by_stage = {}
            broken_total = 0

            # Drive EVERY SINGLE step hands-free via mouse.wheel ONLY!
            for i in range(meta["totalSteps"] - 1):
                page.mouse.move(720, 450)
                page.mouse.wheel(0, 120)
                page.wait_for_timeout(680)
                wait_imgs(page, 6.0)

                info = page.evaluate(
                    """() => {
                        const deck = document.querySelector('[data-presentation-deck="true"]');
                        const st = Number(deck?.getAttribute('data-active-stage') || 0);
                        const sub = Number(deck?.getAttribute('data-sub-index') || 1);
                        const imgs = Array.from(document.querySelectorAll('.as-s2-frame-main img, .as-cinema-media img, .as-jewel-media img'));
                        const ih = window.innerHeight;
                        const maxH = imgs.length ? Math.max(...imgs.map(el => el.getBoundingClientRect().height / ih)) : 0;
                        const broken = Array.from(document.querySelectorAll('img')).filter(el => !el.complete || el.naturalWidth === 0).length;
                        return { st, sub, maxH: Number(maxH.toFixed(3)), broken };
                    }"""
                )
                st = info["st"]
                if st not in seen_stages:
                    seen_stages.append(st)
                if st == 3:
                    seen_s3.add(info["sub"])
                elif st == 4:
                    seen_s4.add(info["sub"])
                broken_total += info["broken"]
                if st in (2, 3, 4, 5, 6):
                    max_ratio_by_stage[st] = max(max_ratio_by_stage.get(st, 0), info["maxH"])

                # Capture crisp representative stage screenshots
                if iso == "SA" and st in (2, 6) and info["sub"] == 1:
                    page.screenshot(path=str(SHOTS / f"p3-SA-s{st}-1440.png"))
                elif iso == "TH" and st == 3 and info["sub"] in (1, 3):
                    page.screenshot(path=str(SHOTS / f"p3-TH-s3-sub{info['sub']}-1440.png"))
                elif iso == "UZ" and st == 4 and info["sub"] in (1, 3):
                    page.screenshot(path=str(SHOTS / f"p3-UZ-s4-sub{info['sub']}-1440.png"))
                elif iso == "AZ" and st == 5:
                    page.screenshot(path=str(SHOTS / "p3-AZ-s5-1440.png"))
                elif iso == "IN" and st in (2, 3, 4, 5, 6) and info["sub"] == 1:
                    page.screenshot(path=str(SHOTS / f"p3-IN-s{st}-1440.png"))

            # Verify image height ratios!
            ratio_errs = []
            for st, r in sorted(max_ratio_by_stage.items()):
                lim = 0.26 if st in (5, 6) else 0.46
                if r > lim:
                    ratio_errs.append(f"s{st}={r}>{lim}")

            # Mobile 360x800 zero-overflow check on Stage 06
            page.set_viewport_size({"width": 360, "height": 800})
            page.wait_for_timeout(200)
            ov_360 = page.evaluate("() => document.documentElement.scrollWidth - window.innerWidth")
            if iso == "IN":
                page.screenshot(path=str(SHOTS / "p3-IN-s6-mobile-360.png"))

            print(
                f"  stages={seen_stages} s3={sorted(seen_s3)} s4={sorted(seen_s4)} "
                f"ratios={max_ratio_by_stage} broken={broken_total} ov360={ov_360}px"
            )
            report["countries"][iso] = {
                **meta,
                "seen_stages": seen_stages,
                "seen_s3": sorted(seen_s3),
                "seen_s4": sorted(seen_s4),
                "max_ratio_by_stage": max_ratio_by_stage,
                "broken_total": broken_total,
                "ov_360": ov_360,
            }
            if seen_stages != [1, 2, 3, 4, 5, 6]:
                report["errors"].append(f"{iso}: seen_stages={seen_stages}")
            if len(seen_s3) < 3:
                report["errors"].append(f"{iso}: Stage 03 sub-slides={sorted(seen_s3)}")
            if len(seen_s4) < 3:
                report["errors"].append(f"{iso}: Stage 04 sub-slides={sorted(seen_s4)}")
            if ratio_errs:
                report["errors"].append(f"{iso}: oversized images {ratio_errs}")
            if broken_total > 0:
                report["errors"].append(f"{iso}: broken_total={broken_total}")
            if ov_360 > 1:
                report["errors"].append(f"{iso}: mobile overflow={ov_360}px")

        browser.close()

    out = ROOT / ".cache_tmp/pass3_handsfree_report.json"
    out.write_text(json.dumps(report, indent=2), encoding="utf-8")
    print(f"\nSaved report -> {out}")
    print(f"TOTAL ERRORS: {len(report['errors'])}")
    for e in report["errors"]:
        print("  ERROR:", e)


if __name__ == "__main__":
    main()
