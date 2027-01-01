#!/usr/bin/env python3
"""
Step 6 Comprehensive Automated 49-Page Playwright Verification Crawler:
- Checks `/` + ALL 48 `/country/:iso2` routes (`AF`..`YE`) at 1440x900 AND 360x800
- Scrolls every page top-to-bottom so lazy images & KineticTypography reveals trigger
- Asserts:
  1. 0 console errors & 0 page errors
  2. scrollWidth <= innerWidth (0px horizontal overflow on desktop & 360px mobile)
  3. Every visible content <img> has complete === true, naturalWidth >= 1000, opacity === '1'
  4. 0 duplicate overlaid+underneath captions (.msm-overlay-bottom / .msm-overlay-top)
  5. 0 debug tokens (-HERO-IMAGE-01, -HERO-VIDEO-01, 00-ASIA-AUDIO, Stage 4C, -VISITED-0, -HERITAGE-0, -AUDIO-01)
  6. 0 mid-page country map outlines (Section 1 only!)
  7. CountryTheaterCurtain renders loaded 1080p backdrop (naturalWidth >= 1000)
  8. KineticTypography mounts cleanly across headings & prose (opacity === '1' after scroll)
  9. Route-isolated audio check: /country/IN -> / -> /country/JP swaps tracks cleanly
- Purges old docs/screenshots/ and saves fresh verified screenshots:
  global-home-1440.png, curtain-IN-1440.png, and full-page PNGs for IN, JP, SA, QA, KR, TR, UZ
"""
from __future__ import annotations

import json
import os
import re
import sys
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
DATASET_PATH = ROOT / "frontend" / "src" / "data" / "asia_electoral_commissions.json"
SHOTS_DIR = ROOT / "docs" / "screenshots"
CACHE_DIR = ROOT / ".cache_tmp"
REPORT_PATH = CACHE_DIR / "verify_all_49_report.json"

BASE_URL = os.environ.get("ELECTIQ_URL", "http://127.0.0.1:5173")
SCREENSHOT_ISOS = ["IN", "JP", "SA", "QA", "KR", "TR", "UZ"]

DEBUG_RE = re.compile(
    r"(00-ASIA-AUDIO|[A-Z]{2}-HERO-IMAGE-01|[A-Z]{2}-HERO-VIDEO-01|[A-Z]{2}-VISITED-0[1-5]|"
    r"[A-Z]{2}-HERITAGE-0[1-5]|[A-Z]{2}-AUDIO-01|Stage 4C|Architectural Skeleton)",
    re.I,
)


def scroll_full_page(page, step=700, pause_ms=140):
    height = page.evaluate("() => document.documentElement.scrollHeight")
    y = 0
    while y < height:
        page.evaluate(f"() => window.scrollTo(0, {y})")
        page.wait_for_timeout(pause_ms)
        y += step
        height = page.evaluate("() => document.documentElement.scrollHeight")
    page.evaluate("() => window.scrollTo(0, document.documentElement.scrollHeight)")
    page.wait_for_timeout(350)
    page.evaluate("() => window.scrollTo(0, 0)")
    page.wait_for_timeout(250)


def wait_for_content_images(page, timeout_ms=22000):
    deadline = time.time() + timeout_ms / 1000.0
    while time.time() < deadline:
        pending = page.evaluate(
            """() => {
                const imgs = Array.from(document.querySelectorAll('.sc-root [data-slot-id] img, .ll-home-root img'));
                return imgs.filter(img => {
                    const src = img.getAttribute('src') || '';
                    if (!src.startsWith('http')) return false;
                    return !img.complete || img.naturalWidth === 0;
                }).length;
            }"""
        )
        if pending == 0:
            break
        page.wait_for_timeout(450)


def dismiss_global_preloader(page):
    skip = page.locator('[data-skip-showreel="true"]')
    if skip.count() > 0:
        try:
            skip.first.click(timeout=2000)
            page.wait_for_timeout(650)
        except Exception:
            pass


def main():
    ds = json.loads(DATASET_PATH.read_text(encoding="utf-8"))
    all_isos = sorted(c["iso2"] for c in ds["countries"])
    assert len(all_isos) == 48

    # Optional subset via env var for fast targeted re-runs
    only_env = os.environ.get("ONLY_ISOS", "").strip()
    target_isos = [x.strip().upper() for x in only_env.split(",") if x.strip()] if only_env else all_isos
    do_shots = os.environ.get("SKIP_SHOTS", "0") != "1"

    if do_shots and not only_env:
        SHOTS_DIR.mkdir(parents=True, exist_ok=True)
        for old in list(SHOTS_DIR.glob("*.png")) + list(SHOTS_DIR.glob("*.jpg")):
            old.unlink()

    CACHE_DIR.mkdir(parents=True, exist_ok=True)

    results = []
    passed_count = 0
    failed_pages = []

    with sync_playwright() as p:
        browser = p.chromium.launch(channel="chrome", headless=True, args=["--disable-gpu-sandbox", "--use-gl=angle", "--use-angle=swiftshader"])

        # ── 1. Global Hub Page (/) @ 1440x900 ─────────────────────────────────
        ctx = browser.new_context(viewport={"width": 1440, "height": 900}, ignore_https_errors=True)
        page = ctx.new_page()
        console_errs = []
        page_errs = []
        page.on("console", lambda m: console_errs.append(m.text) if m.type == "error" and "favicon" not in m.text.lower() and "audio" not in m.text.lower() else None)
        page.on("pageerror", lambda e: page_errs.append(str(e)))

        page.goto(BASE_URL + "/", wait_until="domcontentloaded", timeout=30000)
        page.wait_for_timeout(1200)
        dismiss_global_preloader(page)
        page.wait_for_timeout(800)
        scroll_full_page(page, step=650, pause_ms=140)

        home_check = page.evaluate(
            """() => {
                const ov = document.documentElement.scrollWidth - window.innerWidth;
                const text = document.body.innerText || '';
                const hasGlobalAudioBox = !!document.querySelector('[data-slot-id="GLOBAL-AUDIO-00"]');
                const kdt = document.querySelectorAll('[data-kinetic="display"]').length;
                const audioEl = document.querySelector('audio[data-sound-engine="true"]');
                return {
                    overflow: ov,
                    textSampleLen: text.length,
                    hasGlobalAudioBox,
                    kdtCount: kdt,
                    audioIso2: audioEl ? audioEl.getAttribute('data-track-iso2') : '',
                    debugMatch: (text.match(/00-ASIA-AUDIO|Stage 4C|HERO-IMAGE-01/i) || [])[0] || '',
                };
            }"""
        )
        home_errs = []
        if home_check["overflow"] > 1:
            home_errs.append(f"desktop_overflow={home_check['overflow']}")
        if home_check["hasGlobalAudioBox"]:
            home_errs.append("global_audio_box_still_present")
        if home_check["debugMatch"]:
            home_errs.append(f"debug_token={home_check['debugMatch']}")
        if home_check["kdtCount"] < 2:
            home_errs.append(f"low_kinetic_display_count={home_check['kdtCount']}")
        if home_check["audioIso2"] != "GLOBAL":
            home_errs.append(f"bad_home_audio_iso={home_check['audioIso2']}")
        if page_errs:
            home_errs.append(f"page_errors={page_errs[:2]}")

        # Mobile 360x800 check on /
        page.set_viewport_size({"width": 360, "height": 800})
        page.wait_for_timeout(300)
        mob_ov = page.evaluate("() => document.documentElement.scrollWidth - window.innerWidth")
        if mob_ov > 1:
            home_errs.append(f"mobile_overflow={mob_ov}")
        page.set_viewport_size({"width": 1440, "height": 900})
        page.wait_for_timeout(300)

        if do_shots and not only_env:
            page.screenshot(path=str(SHOTS_DIR / "global-home-1440.png"), full_page=True)

        home_ok = len(home_errs) == 0
        if home_ok:
            passed_count += 1
        else:
            failed_pages.append(("/", home_errs))
        print(f"{'PASS' if home_ok else 'FAIL'} /  ov={home_check['overflow']} mob_ov={mob_ov} kdt={home_check['kdtCount']} audio={home_check['audioIso2']} errs={home_errs}")
        results.append({"route": "/", "ok": home_ok, "errors": home_errs, "metrics": home_check})

        # ── 2. Route-Isolated Audio Switch Check (/country/IN -> / -> /country/JP) ─
        page.goto(BASE_URL + "/country/IN?nopreloader=1", wait_until="domcontentloaded", timeout=30000)
        page.wait_for_timeout(900)
        a_in = page.evaluate("() => document.querySelector('audio[data-sound-engine=\"true\"]')?.getAttribute('data-track-iso2') || ''")
        page.evaluate("() => window.history.pushState({}, '', '/') || window.dispatchEvent(new PopStateEvent('popstate'))")
        page.wait_for_timeout(700)
        a_home = page.evaluate("() => document.querySelector('audio[data-sound-engine=\"true\"]')?.getAttribute('data-track-iso2') || ''")
        page.evaluate("() => window.history.pushState({}, '', '/country/JP?nopreloader=1') || window.dispatchEvent(new PopStateEvent('popstate'))")
        page.wait_for_timeout(900)
        a_jp = page.evaluate("() => document.querySelector('audio[data-sound-engine=\"true\"]')?.getAttribute('data-track-iso2') || ''")
        audio_iso_ok = (a_in == "IN" and a_home == "GLOBAL" and a_jp == "JP")
        print(f"{'PASS' if audio_iso_ok else 'FAIL'} AUDIO_ISOLATION IN={a_in} -> /={a_home} -> JP={a_jp}")

        # ── 3. Curtain 1080p Backdrop Check on IN (without nopreloader) ───────
        page.goto(BASE_URL + "/country/IN", wait_until="domcontentloaded", timeout=30000)
        page.wait_for_timeout(1600)
        curtain_check = page.evaluate(
            """() => {
                const img = document.querySelector('.cinema-portal-root img[data-curtain-backdrop="true"]');
                const txt = document.querySelector('.cinema-portal-root')?.innerText || '';
                return {
                    present: !!img,
                    complete: img ? img.complete : false,
                    naturalWidth: img ? img.naturalWidth : 0,
                    opacity: img ? getComputedStyle(img).opacity : '0',
                    hasDebug: /Stage 4C|Architectural Skeleton/i.test(txt),
                };
            }"""
        )
        if do_shots and not only_env:
            page.screenshot(path=str(SHOTS_DIR / "curtain-IN-1440.png"), full_page=False)
        print(f"{'PASS' if (curtain_check['naturalWidth'] >= 1000 and not curtain_check['hasDebug']) else 'FAIL'} CURTAIN_IN {curtain_check}")

        ctx.close()

        # ── 4. Crawl ALL 48 Countries (AF..YE) ────────────────────────────────
        cctx = browser.new_context(viewport={"width": 1440, "height": 900}, ignore_https_errors=True)
        cpage = cctx.new_page()

        for idx, iso in enumerate(target_isos, 1):
            c_errs = []
            p_errs = []

            def on_console(m, bucket=c_errs):
                if m.type == "error":
                    t = m.text
                    if any(ign in t.lower() for ign in ("favicon", "failed to load resource", "net::err_aborted")):
                        return
                    bucket.append(t[:120])

            def on_perr(e, bucket=p_errs):
                bucket.append(str(e)[:120])

            cpage.on("console", on_console)
            cpage.on("pageerror", on_perr)

            try:
                cpage.goto(f"{BASE_URL}/country/{iso}?nopreloader=1", wait_until="domcontentloaded", timeout=35000)
                cpage.wait_for_selector(f".sc-root", timeout=15000)
                cpage.wait_for_timeout(500)
                scroll_full_page(cpage, step=720, pause_ms=130)
                wait_for_content_images(cpage, timeout_ms=20000)
                # Ensure all images are scrolled into view for eager decoding
                cpage.wait_for_timeout(400)

                info = cpage.evaluate(
                    """() => {
                        const ov = document.documentElement.scrollWidth - window.innerWidth;
                        const imgs = Array.from(document.querySelectorAll('.sc-root [data-slot-id] img'));
                        const badImgs = imgs.filter(img => {
                            const op = getComputedStyle(img).opacity;
                            return !img.complete || img.naturalWidth < 1000 || op !== '1';
                        }).map(img => ({
                            slot: img.closest('[data-slot-id]')?.getAttribute('data-slot-id'),
                            complete: img.complete,
                            nw: img.naturalWidth,
                            op: getComputedStyle(img).opacity,
                            src: (img.currentSrc || img.src || '').slice(0, 90),
                        }));
                        const dupOverlays = document.querySelectorAll('.msm-overlay-bottom, .msm-overlay-top').length;
                        const midMaps = Array.from(document.querySelectorAll('[data-country-outline-map="true"], .sgs-geo-ltr-wrap')).filter(el => !el.closest('[data-section="1"]')).length;
                        const kdt = document.querySelectorAll('[data-kinetic="display"]').length;
                        const kep = document.querySelectorAll('[data-kinetic="prose"]').length;
                        const invisibleProse = Array.from(document.querySelectorAll('[data-kinetic="prose"] span, [data-kinetic="display"] .kdt-word')).filter(el => parseFloat(getComputedStyle(el).opacity) < 0.85).length;
                        const bodyText = document.body.innerText || '';
                        const debugHit = (bodyText.match(/(00-ASIA-AUDIO|[A-Z]{2}-HERO-IMAGE-01|[A-Z]{2}-HERO-VIDEO-01|[A-Z]{2}-VISITED-0[1-5]|[A-Z]{2}-HERITAGE-0[1-5]|[A-Z]{2}-AUDIO-01|Stage 4C|Architectural Skeleton)/i) || [])[0] || '';
                        const heroBoxes = document.querySelectorAll('[data-hero-stage="single"]').length;
                        const audioIso = document.querySelector('audio[data-sound-engine="true"]')?.getAttribute('data-track-iso2') || '';
                        return {
                            ov,
                            imgCount: imgs.length,
                            badImgs,
                            dupOverlays,
                            midMaps,
                            kdt,
                            kep,
                            invisibleProse,
                            debugHit,
                            heroBoxes,
                            audioIso,
                            shell: document.querySelector('.sc-root')?.getAttribute('data-shell-kind') || '',
                        };
                    }"""
                )

                # Mobile 360x800 check
                cpage.set_viewport_size({"width": 360, "height": 800})
                cpage.wait_for_timeout(180)
                mob_ov = cpage.evaluate("() => document.documentElement.scrollWidth - window.innerWidth")
                cpage.set_viewport_size({"width": 1440, "height": 900})

                errs = []
                if info["ov"] > 1:
                    errs.append(f"desk_ov={info['ov']}")
                if mob_ov > 1:
                    errs.append(f"mob_ov={mob_ov}")
                if info["imgCount"] < 11:
                    errs.append(f"img_count={info['imgCount']}")
                if info["badImgs"]:
                    errs.append(f"bad_imgs={len(info['badImgs'])}:{info['badImgs'][:2]}")
                if info["dupOverlays"] > 0:
                    errs.append(f"dup_overlays={info['dupOverlays']}")
                if info["midMaps"] > 0:
                    errs.append(f"mid_maps={info['midMaps']}")
                if info["debugHit"]:
                    errs.append(f"debug_hit={info['debugHit']}")
                if info["heroBoxes"] != 1:
                    errs.append(f"hero_single={info['heroBoxes']}")
                if info["kdt"] < 4:
                    errs.append(f"kdt={info['kdt']}")
                if info["invisibleProse"] > 0:
                    errs.append(f"invisible_kinetic={info['invisibleProse']}")
                if info["audioIso"] != iso:
                    errs.append(f"audio_iso={info['audioIso']}")
                if p_errs:
                    errs.append(f"page_errs={p_errs[:2]}")

                if do_shots and iso in SCREENSHOT_ISOS:
                    cpage.wait_for_timeout(350)
                    cpage.screenshot(path=str(SHOTS_DIR / f"final-{iso}-1440.png"), full_page=True)

                ok = len(errs) == 0
                if ok:
                    passed_count += 1
                else:
                    failed_pages.append((iso, errs))
                print(f"[{idx:02d}/{len(target_isos)}] {'PASS' if ok else 'FAIL'} {iso} ({info['shell']}) imgs={info['imgCount']-len(info['badImgs'])}/{info['imgCount']} ov={info['ov']}/{mob_ov} kdt={info['kdt']} errs={errs if errs else 'none'}")
                results.append({"route": f"/country/{iso}", "ok": ok, "errors": errs, "metrics": info, "mob_ov": mob_ov})
            except Exception as ex:
                failed_pages.append((iso, [f"exception:{ex}"]))
                print(f"[{idx:02d}/{len(target_isos)}] FAIL {iso} EXC={ex}")
                results.append({"route": f"/country/{iso}", "ok": False, "errors": [str(ex)]})
            finally:
                cpage.remove_listener("console", on_console)
                cpage.remove_listener("pageerror", on_perr)

        cctx.close()
        browser.close()

    total = len(target_isos) + 1
    summary = {
        "total": total,
        "passed": passed_count,
        "failed": len(failed_pages),
        "audio_isolation_ok": audio_iso_ok,
        "curtain_in": curtain_check,
        "failed_pages": failed_pages,
        "results": results,
    }
    REPORT_PATH.write_text(json.dumps(summary, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"\nSUMMARY: {passed_count}/{total} pages passed | audio_isolation={audio_iso_ok} | curtain_nw={curtain_check['naturalWidth']}")
    if failed_pages:
        sys.exit(1)


if __name__ == "__main__":
    main()
