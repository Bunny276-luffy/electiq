#!/usr/bin/env python3
"""
Stage 4E Comprehensive Live Media, Video, Audio, Dedupe & Frame Verification.
Supports `--pass 1|2|3` and `--screenshots` (saves fresh PNGs for IN, JP, QA, SA, UZ, ID, KR, TR).
"""
from __future__ import annotations

import argparse
import json
import os
import re
import subprocess
import sys
import time
from collections import defaultdict
from pathlib import Path
from urllib.parse import urlparse

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
DATASET_PATH = ROOT / "frontend" / "src" / "data" / "asia_electoral_commissions.json"
PORTALS_PATH = ROOT / "frontend" / "src" / "data" / "asiaCulturalPortals48.json"
AUDIO_PATH = ROOT / "frontend" / "src" / "data" / "culturalAudio48.json"
CLIPS_PATH = ROOT / "frontend" / "src" / "data" / "mediaClipsManifest.json"
SHOTS_DIR = ROOT / "docs" / "screenshots"
CACHE_DIR = ROOT / ".cache_tmp"

BASE_URL = os.environ.get("STAGE4E_URL", "http://127.0.0.1:5173")
PROOF_ISOS = ["IN", "JP", "QA", "SA", "UZ", "ID", "KR", "TR"]


def base_landmark_key(title: str) -> str:
    place = title.split(",")[0].strip().lower()
    for _ in range(3):
        place = re.sub(
            r"\s+(panorama|wide vista|wide view|scenic approach|outer horizon|outer bastion|"
            r"outer view|exterior|courtyard exterior|courtyard|cliffside panorama|"
            r"lake view|aerial view|aerial harbor|island panorama|reflection|moat reflection|"
            r"west causeway|central sanctuary|from phnom bakheng|facade|south facade|"
            r"north facade|horizon|at sunset|at sunrise|bay view|view|approach|complex|"
            r"group|main sanctuary|stone terraces|sandstone spires|red cliffs|pavilion|"
            r"misty formations|sea cliffs|limestone isles|mosque view|timber district|"
            r"highland trail|cloud ridge|waterfront skyline|skyline|hall|tower|gate|"
            r"temple reflection|pavilion exterior|stupa terraces|water mills|cascade channels|"
            r"great temple arcade|iwans panorama|river gorge|trail|pass)\s*$",
            "",
            place,
        ).strip()
    m = re.search(r"\bat\s+(.+)$", place)
    if m and len(m.group(1)) >= 6:
        return m.group(1).strip()
    place = re.sub(r"^the\s+", "", place)
    return re.sub(r"\s+", " ", place).strip()


def audit_static_media() -> dict:
    ds = json.loads(DATASET_PATH.read_text(encoding="utf-8"))
    audio_doc = json.loads(AUDIO_PATH.read_text(encoding="utf-8"))
    clips_doc = json.loads(CLIPS_PATH.read_text(encoding="utf-8"))

    all_urls = set()
    dup_urls = []
    dup_bases = {}
    bad_dims = []
    for c in sorted(ds["countries"], key=lambda x: x["iso2"]):
        iso = c["iso2"]
        slots = [
            ("LM", c["images"]["landmark"]["label"], c["images"]["landmark"]["url"], c["images"]["landmark"]["width"], c["images"]["landmark"]["height"]),
            ("SP", c["specialty"]["title"], c["specialty"]["photo_url"], c["specialty"]["width"], c["specialty"]["height"]),
            *[(f"V{i}", m["title"], m["url"], m["width"], m["height"]) for i, m in enumerate(c.get("media_vault") or [])],
            *[(f"E{i}", e["title"], e["url"], e["width"], e["height"]) for i, e in enumerate(c.get("extra_gallery") or [])],
        ]
        bases = defaultdict(list)
        for k, t, u, w, h in slots:
            if u in all_urls:
                dup_urls.append(f"{iso}/{k}")
            all_urls.add(u)
            if (w or 0) < 1920 or (h or 0) < 1080:
                bad_dims.append(f"{iso}/{k}={w}x{h}")
            bases[base_landmark_key(t)].append(f"{k}:{t.split(',')[0]}")
        dups = {b: items for b, items in bases.items() if len(items) > 1}
        if dups:
            dup_bases[iso] = dups

    # Verify all 49 audio files exist & > 10 KB
    audio_dir = ROOT / "frontend" / "public" / "media" / "audio"
    all_audio = [audio_doc["global_theme"], *audio_doc["countries"]]
    missing_audio = [a["fileName"] for a in all_audio if not (audio_dir / a["fileName"]).exists() or (audio_dir / a["fileName"]).stat().st_size < 10_000]

    # Verify all 16 video clips exist & > 50 KB
    clips_dir = ROOT / "frontend" / "public" / "media" / "clips"
    missing_clips = [cl["fileName"] for cl in clips_doc["clips"] if not (clips_dir / cl["fileName"]).exists() or (clips_dir / cl["fileName"]).stat().st_size < 50_000]

    ok = (
        len(all_urls) == 480
        and not dup_urls
        and not dup_bases
        and not bad_dims
        and not missing_audio
        and not missing_clips
    )
    return {
        "ok": ok,
        "unique_urls": len(all_urls),
        "dup_urls": dup_urls,
        "dup_base_countries": len(dup_bases),
        "dup_bases": dup_bases,
        "bad_dims": bad_dims,
        "audio_tracks_valid": len(all_audio) - len(missing_audio),
        "missing_audio": missing_audio,
        "video_clips_valid": len(clips_doc["clips"]) - len(missing_clips),
        "missing_clips": missing_clips,
    }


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


def audit_country_live(page, iso: str, vp_name: str, skip_img_load: bool = False) -> dict:
    errors: list[str] = []
    console_errors: list[str] = []
    page_errors: list[str] = []

    def on_console(msg):
        if msg.type == "error":
            t = msg.text
            if any(x in t for x in ("fonts.googleapis.com", "fonts.gstatic.com")):
                return
            if "ERR_NAME_NOT_RESOLVED" in t or "ERR_INTERNET_DISCONNECTED" in t:
                return
            console_errors.append(t)

    def on_pageerror(err):
        page_errors.append(str(err))

    page.on("console", on_console)
    page.on("pageerror", on_pageerror)
    try:
        page.goto(f"{BASE_URL}/country/{iso}?nopreloader=1", wait_until="domcontentloaded", timeout=30000)
        page.wait_for_selector(f".sc-root.sc-iso-{iso.lower()}", timeout=15000)
        page.wait_for_timeout(350)

        # Scroll down to trigger lazy images + reveal animations
        total_h = page.evaluate("() => document.body.scrollHeight")
        for y in range(0, total_h + 700, 750):
            page.evaluate(f"() => window.scrollTo(0, {y})")
            page.wait_for_timeout(90)
        page.evaluate("() => window.scrollTo(0, 0)")
        page.wait_for_timeout(550)

        # Wait briefly for visible slot images to finish loading if online
        if not skip_img_load:
            page.evaluate(
                """() => {
                  const reel = document.querySelector('.sc-visited-grid.is-horizontal_reel');
                  if (reel) { reel.scrollLeft = reel.scrollWidth; reel.scrollLeft = 0; }
                }"""
            )
            try:
                page.wait_for_function(
                    """() => {
                      const imgs = Array.from(document.querySelectorAll('.msm-media-frame img'));
                      return imgs.length > 0 && imgs.every(i => i.complete && i.naturalWidth > 0);
                    }""",
                    timeout=25000,
                )
            except Exception:
                pass

        probe = page.evaluate(
            """() => {
              const slots = Array.from(document.querySelectorAll('[data-slot-id]'));
              const wireframes = document.querySelectorAll('.msp-frame').length;
              const imgSlots = Array.from(document.querySelectorAll('[data-slot-kind="image"]'));
              const imgs = imgSlots.map(el => {
                const img = el.querySelector('img');
                return {
                  id: el.getAttribute('data-slot-id'),
                  src: img ? img.currentSrc || img.src : '',
                  complete: img ? img.complete : false,
                  natW: img ? img.naturalWidth : 0,
                  natH: img ? img.naturalHeight : 0,
                  target: el.getAttribute('data-target-label') || '',
                };
              });
              const audioSlot = document.querySelector('[data-slot-kind="audio"]');
              const videoSlot = document.querySelector('[data-slot-kind="video"]');
              const vid = videoSlot ? videoSlot.querySelector('video') : null;
              const galleryUrls = imgs
                .filter(i => i.id.includes('-VISITED-') || i.id.includes('-HERITAGE-'))
                .map(i => i.src);
              const reelBtns = document.querySelectorAll('.sc-reel-btn').length;
              const isReel = document.querySelector('.sc-visited-grid.is-horizontal_reel') !== null;
              const audioEngine = document.querySelector('audio[data-sound-engine="true"]');
              const wikiLinks = document.querySelectorAll('a[href*="wikipedia.org"], a[href*="wikimedia.org"], a[href*="wikidata.org"]').length;
              return {
                slotCount: slots.length,
                wireframes,
                imgs,
                galleryUniqueCount: new Set(galleryUrls.filter(Boolean)).size,
                galleryCount: galleryUrls.length,
                audioSrc: audioSlot ? audioSlot.getAttribute('data-audio-src') : '',
                audioEnginePresent: Boolean(audioEngine),
                videoSrc: vid ? (vid.getAttribute('src') || '') : '',
                videoPoster: videoSlot?.querySelector('img')?.src || '',
                isReel,
                reelBtns,
                wikiLinks,
                overflow: document.documentElement.scrollWidth - window.innerWidth,
              };
            }"""
        )

        if console_errors:
            errors.append(f"console_errors={console_errors[:2]}")
        if page_errors:
            errors.append(f"page_errors={page_errors[:2]}")
        if probe["slotCount"] != 13:
            errors.append(f"slot_count={probe['slotCount']}")
        if probe["wireframes"] > 0:
            errors.append(f"leftover_wireframes={probe['wireframes']}")
        if probe["wikiLinks"] > 0:
            errors.append(f"wiki_links={probe['wikiLinks']}")
        if not probe["audioEnginePresent"] or not probe["audioSrc"]:
            errors.append("missing_audio_binding")
        if probe["overflow"] > 1:
            errors.append(f"overflow={probe['overflow']}px")
        if probe["galleryCount"] != 10 or probe["galleryUniqueCount"] != 10:
            errors.append(f"gallery_dups unique={probe['galleryUniqueCount']}/{probe['galleryCount']}")
        if vp_name == "1440x900" and probe["isReel"] and probe["reelBtns"] < 2:
            errors.append("missing_reel_arrow_buttons")

        # Verify loaded images
        broken = [i["id"] for i in probe["imgs"] if not i["src"] or (not skip_img_load and (not i["complete"] or i["natW"] < 1000))]
        if broken:
            errors.append(f"broken_or_lowres_imgs={broken}")

        # Verify local audio & video URLs return HTTP 200 inside browser context
        media_status = page.evaluate(
            """async ({audioSrc, videoSrc}) => {
              const out = {};
              if (audioSrc) {
                try { const r = await fetch(audioSrc, {method: 'HEAD'}); out.audio = r.status; } catch { out.audio = 0; }
              }
              if (videoSrc) {
                try { const r = await fetch(videoSrc, {method: 'HEAD'}); out.video = r.status; } catch { out.video = 0; }
              }
              return out;
            }""",
            {"audioSrc": probe["audioSrc"], "videoSrc": probe["videoSrc"]},
        )
        if media_status.get("audio") != 200:
            errors.append(f"audio_http={media_status.get('audio')} src={probe['audioSrc']}")
        if probe["videoSrc"] and media_status.get("video") != 200:
            errors.append(f"video_http={media_status.get('video')} src={probe['videoSrc']}")

        return {
            "iso2": iso,
            "viewport": vp_name,
            "ok": len(errors) == 0,
            "errors": errors,
            "overflow": probe["overflow"],
            "hasVideo": bool(probe["videoSrc"]),
            "mediaStatus": media_status,
        }
    finally:
        page.remove_listener("console", on_console)
        page.remove_listener("pageerror", on_pageerror)


def audit_global(page, vp_name: str) -> dict:
    errors: list[str] = []
    page.goto(f"{BASE_URL}/", wait_until="domcontentloaded", timeout=30000)
    page.wait_for_selector('[data-slot-id="GLOBAL-AUDIO-00"]', state="attached", timeout=15000)
    skip = page.locator('[data-skip-showreel="true"]')
    if skip.count() > 0 and skip.first.is_visible():
        skip.first.click()
        page.wait_for_timeout(450)
    probe = page.evaluate(
        """async () => {
          const el = document.querySelector('[data-slot-id="GLOBAL-AUDIO-00"]');
          const audioSrc = el ? el.getAttribute('data-audio-src') : '';
          let audioStatus = 0;
          if (audioSrc) {
            try { const r = await fetch(audioSrc, {method: 'HEAD'}); audioStatus = r.status; } catch {}
          }
          return {
            found: Boolean(el),
            audioSrc,
            audioStatus,
            overflow: document.documentElement.scrollWidth - window.innerWidth,
            wireframes: document.querySelectorAll('.msp-frame').length,
          };
        }"""
    )
    if not probe["found"] or probe["audioStatus"] != 200:
        errors.append(f"global_audio_err={probe}")
    if probe["overflow"] > 1:
        errors.append(f"overflow={probe['overflow']}px")
    if probe["wireframes"] > 0:
        errors.append(f"wireframes={probe['wireframes']}")
    return {"route": "/", "viewport": vp_name, "ok": len(errors) == 0, "errors": errors, "probe": probe}


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--pass", dest="pass_num", type=int, default=1)
    parser.add_argument("--screenshots", action="store_true")
    parser.add_argument("--quick-isos", default="")
    args = parser.parse_args()

    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    SHOTS_DIR.mkdir(parents=True, exist_ok=True)

    print(f"=== STAGE 4E LIVE MEDIA VERIFICATION PASS {args.pass_num} ===")
    static_audit = audit_static_media()
    print("[1/3] Static media & dedupe audit:", json.dumps({k: static_audit[k] for k in ("ok", "unique_urls", "dup_base_countries", "bad_dims", "audio_tracks_valid", "video_clips_valid")}, indent=2))
    if static_audit["dup_bases"]:
        print("  Remaining dup bases:", list(static_audit["dup_bases"].items())[:8])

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

    all_isos = sorted(json.loads(PORTALS_PATH.read_text(encoding="utf-8"))["countries"].keys())
    target_isos = [x.strip().upper() for x in args.quick_isos.split(",") if x.strip()] or all_isos

    d_res = []
    m_res = []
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
            print(f"[2/3] Crawling / + {len(target_isos)} country pages at 1440x900...")
            g_desk = audit_global(dpage, "1440x900")
            print(f"  / desktop: {'PASS' if g_desk['ok'] else 'FAIL'} {g_desk['errors']}")
            for iso in target_isos:
                r = audit_country_live(dpage, iso, "1440x900")
                d_res.append(r)
                if not r["ok"]:
                    print(f"  FAIL {iso} (1440): {r['errors']}")
                if args.screenshots and iso in PROOF_ISOS:
                    # Ensure clean scroll-settled capture
                    dpage.evaluate("() => window.scrollTo(0, 0)")
                    dpage.wait_for_timeout(400)
                    shot_path = SHOTS_DIR / f"stage4e-live-{iso}-1440.png"
                    dpage.screenshot(path=str(shot_path), full_page=True)
                    print(f"  Saved screenshot: {shot_path.relative_to(ROOT)}")

            # Spot-check lightbox click on IN
            lb_ok = False
            if "IN" in target_isos:
                dpage.goto(f"{BASE_URL}/country/IN?nopreloader=1", wait_until="domcontentloaded", timeout=30000)
                dpage.wait_for_selector('[data-slot-id="IN-HERO-IMAGE-01"]', timeout=15000)
                dpage.locator('[data-slot-id="IN-HERO-IMAGE-01"]').first.click()
                dpage.wait_for_timeout(250)
                lb_ok = dpage.locator('[data-slot-lightbox="true"]').count() > 0
                dpage.keyboard.press("Escape")
            dctx.close()

            mctx = browser.new_context(viewport={"width": 360, "height": 800}, device_scale_factor=1)
            mpage = mctx.new_page()
            print(f"[3/3] Crawling / + {len(target_isos)} country pages at 360x800...")
            g_mob = audit_global(mpage, "360x800")
            print(f"  / mobile: {'PASS' if g_mob['ok'] else 'FAIL'} {g_mob['errors']}")
            for iso in target_isos:
                r = audit_country_live(mpage, iso, "360x800", skip_img_load=True)
                m_res.append(r)
                if not r["ok"]:
                    print(f"  FAIL {iso} (360): {r['errors']}")
            mctx.close()
            browser.close()
    finally:
        if server_proc:
            server_proc.terminate()

    d_pass = sum(1 for r in d_res if r["ok"])
    m_pass = sum(1 for r in m_res if r["ok"])
    all_ok = static_audit["ok"] and g_desk["ok"] and g_mob["ok"] and d_pass == len(target_isos) and m_pass == len(target_isos)
    report = {
        "stage": "4E",
        "pass": args.pass_num,
        "timestamp": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "summary": {
            "all_ok": all_ok,
            "static_media_ok": static_audit["ok"],
            "unique_photo_urls": static_audit["unique_urls"],
            "dup_base_countries": static_audit["dup_base_countries"],
            "audio_tracks_valid": f"{static_audit['audio_tracks_valid']}/49",
            "video_clips_valid": f"{static_audit['video_clips_valid']}/16",
            "global_desktop_ok": g_desk["ok"],
            "global_mobile_ok": g_mob["ok"],
            "countries_desktop_passed": f"{d_pass}/{len(target_isos)}",
            "countries_mobile_passed": f"{m_pass}/{len(target_isos)}",
            "lightbox_spot_check": lb_ok,
        },
        "static_audit": static_audit,
        "desktop_failures": [r for r in d_res if not r["ok"]],
        "mobile_failures": [r for r in m_res if not r["ok"]],
    }
    out_path = CACHE_DIR / f"stage_4e_pass{args.pass_num}_report.json"
    out_path.write_text(json.dumps(report, indent=2), encoding="utf-8")
    print(f"\n=== STAGE 4E PASS {args.pass_num} SUMMARY ===")
    print(json.dumps(report["summary"], indent=2))
    print(f"Saved: {out_path.relative_to(ROOT)}")
    return 0 if all_ok else 2


if __name__ == "__main__":
    raise SystemExit(main())
