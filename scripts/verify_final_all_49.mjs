import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

process.env.TEMP = 'F:\\FIXPROJECT\\electiq-main\\.cache_tmp'
process.env.TMP = 'F:\\FIXPROJECT\\electiq-main\\.cache_tmp'
process.env.PLAYWRIGHT_BROWSERS_PATH = 'F:\\FIXPROJECT\\electiq-main\\.cache_tmp\\playwright-browsers'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const cache = resolve(root, '.cache_tmp')
const shotsDir = resolve(root, 'docs', 'screenshots')
mkdirSync(cache, { recursive: true })
mkdirSync(shotsDir, { recursive: true })

// Delete stale files in docs/screenshots/
for (const entry of readdirSync(shotsDir)) {
  rmSync(resolve(shotsDir, entry), { recursive: true, force: true })
}

const python = String.raw`
import json, os, time
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(r"F:\FIXPROJECT\electiq-main")
CACHE = ROOT / ".cache_tmp"
SHOTS = ROOT / "docs" / "screenshots"
REPORT = CACHE / "final_49_audit.json"
BASE = os.environ.get("ELECTIQ_URL", "http://localhost:5173")

ISOS = "AF AE AM AZ BD BH BN BT CN CY GE ID IL IN IQ IR JO JP KG KH KP KR KW KZ LA LB LK MM MN MV MY NP OM PH PK PS QA SA SG SY TH TJ TL TM TR UZ VN YE".split()
ROUTES = [("/", "ROOT")] + [(f"/country/{iso}", iso) for iso in ISOS]
SHOT_TARGETS = {"ROOT": "home-1440.png", "IN": "country-IN-1440.png", "JP": "country-JP-1440.png", "SA": "country-SA-1440.png", "UZ": "country-UZ-1440.png"}

def scroll_full(page):
    height = page.evaluate("() => document.documentElement.scrollHeight")
    y = 0
    while y < height:
        page.evaluate("(y) => window.scrollTo(0, y)", y)
        page.wait_for_timeout(85)
        y += 650
        height = page.evaluate("() => document.documentElement.scrollHeight")
    page.evaluate("() => window.scrollTo(0, document.documentElement.scrollHeight)")
    page.wait_for_timeout(450)
    page.evaluate("() => window.scrollTo(0, 0)")
    page.wait_for_timeout(200)

def audit_page(page, route, code, desktop=True):
    errs = []
    console_errors = []
    page_errors = []

    def console_handler(msg):
        if msg.type == "error":
            text = msg.text
            if "favicon" not in text.lower():
                console_errors.append(text[:180])
    def page_handler(exc):
        page_errors.append(str(exc)[:180])
    page.on("console", console_handler)
    page.on("pageerror", page_handler)

    url = BASE + route + ("?nopreloader=1" if route.startswith("/country/") else "")
    page.goto(url, wait_until="domcontentloaded", timeout=35000)
    page.wait_for_timeout(500)

    if code == "ROOT":
        # Verify GlobalAtlasPreloader scroll lock before skipping
        pre = page.locator('[data-global-opening="true"]')
        if pre.count() == 0:
            errs.append("preloader_missing")
        else:
            page.mouse.wheel(0, 200)
            page.wait_for_timeout(120)
            sy = page.evaluate("() => window.scrollY")
            if sy != 0:
                errs.append(f"preloader_scroll_lock_failed_scrollY={sy}")
            skip = page.locator('[data-skip-showreel="true"]')
            if skip.count():
                skip.first.click(timeout=2000, force=True)
                page.wait_for_timeout(750)
        scroll_full(page)
        page.wait_for_timeout(400)

        root_info = page.evaluate("""() => {
          const audio = document.querySelector('audio[data-sound-engine="true"]');
          const lmfCount = document.querySelectorAll('[data-living-motion-film], .lmf-root').length;
          const globe = document.querySelector('.globe-editorial-wrap');
          const pauseBtn = document.querySelector('.ll-pause-tab');
          const mapVec = document.querySelector('#asia-map');
          const flagRib = document.querySelector('[data-single-flag-ribbon="true"]');
          const ring = document.querySelector('[data-cylindrical-ring="true"]');
          const counter = document.querySelector('[data-explorer-counter], .gallery-counter');
          const footer = document.querySelector('footer.site-footer');
          return {
            overflow: document.documentElement.scrollWidth - window.innerWidth,
            lmfCount,
            audioSrc: audio ? audio.getAttribute('src') : 'missing',
            audioPaused: audio ? audio.paused : true,
            globePresent: !!globe,
            pinsRemoved: globe ? globe.getAttribute('data-pins-removed') : null,
            hasPauseBtn: !!pauseBtn,
            hasMap: !!mapVec,
            hasRibbon: !!flagRib,
            hasRing: !!ring,
            hasCounter: !!counter,
            hasFooter: !!footer,
          };
        }""")
        if root_info["overflow"] > 1:
            errs.append(f"horizontal_overflow={root_info['overflow']}px")
        if root_info["lmfCount"] != 0:
            errs.append(f"root_has_living_motion_stage={root_info['lmfCount']}")
        if root_info["audioSrc"] not in (None, ""):
            errs.append(f"root_audio_src_not_empty={root_info['audioSrc']}")
        if not root_info["audioPaused"]:
            errs.append("root_audio_playing")
        if not root_info["globePresent"] or root_info["pinsRemoved"] != "true" or root_info["hasPauseBtn"]:
            errs.append(f"globe_check_failed={root_info}")
        if not root_info["hasMap"] or not root_info["hasRibbon"] or not root_info["hasRing"] or root_info["hasCounter"] or not root_info["hasFooter"]:
            errs.append(f"root_sections_failed={root_info}")
        if desktop and code in SHOT_TARGETS:
            page.screenshot(path=str(SHOTS / SHOT_TARGETS[code]), full_page=True)
        info = root_info
    else:
        page.wait_for_timeout(600)
        scroll_full(page)
        deadline = time.time() + 25
        while time.time() < deadline:
            pending = page.evaluate("""() => Array.from(document.querySelectorAll('.as-long-article img')).filter(img => {
              const r = img.getBoundingClientRect();
              return r.width > 0 && r.height > 0 && (!img.complete || img.naturalWidth === 0);
            }).length""")
            if pending == 0:
                break
            page.wait_for_timeout(400)

        info = page.evaluate("""() => {
          const shell = document.querySelector('[data-long-scroll-portal="true"]');
          const bgHex = shell ? getComputedStyle(shell).getPropertyValue('--as-bg').trim().toUpperCase() : '';
          const heroImg = document.querySelector('.as-long-hero-frame img');
          const heroSrc = heroImg ? (heroImg.currentSrc || heroImg.src || '') : '';
          const capImg = document.querySelector('[data-capital-photo] img');
          const capRect = capImg ? capImg.getBoundingClientRect() : null;
          const capStyle = capImg ? getComputedStyle(capImg) : null;
          const capParentFigure = capImg ? capImg.closest('figure') : null;
          const capParentOpacity = capParentFigure ? getComputedStyle(capParentFigure).opacity : '1';

          const stage = document.querySelector('.lmf-root');
          const stageRect = stage ? stage.getBoundingClientRect() : null;
          const stageMode = stage ? stage.getAttribute('data-film-mode') : null;
          const stageImg = stage ? stage.querySelector('img') : null;
          const stageSrc = stageImg ? (stageImg.currentSrc || stageImg.src || '') : '';
          const stageVid = stage ? stage.querySelector('video') : null;

          const allImgs = Array.from(document.querySelectorAll('.as-long-article img')).filter(img => {
            if (img.classList.contains('as-flag')) return false;
            const r = img.getBoundingClientRect();
            const cs = getComputedStyle(img);
            return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none';
          });

          const srcCounts = {};
          const goodPlates = [];
          const badPlates = [];
          for (const img of allImgs) {
            const src = img.currentSrc || img.src || '';
            if (src) srcCounts[src] = (srcCounts[src] || 0) + 1;
            const r = img.getBoundingClientRect();
            const cs = getComputedStyle(img);
            const art = img.closest('article, figure, section');
            const artOp = art ? getComputedStyle(art).opacity : '1';
            const ok = img.complete && img.naturalWidth >= 600 && r.width >= 220 && r.height >= 140 && cs.opacity === '1' && artOp === '1';
            if (ok) {
              goodPlates.push(src);
            } else {
              badPlates.push({
                src: src.slice(-60),
                complete: img.complete,
                nw: img.naturalWidth,
                w: Math.round(r.width),
                h: Math.round(r.height),
                op: cs.opacity,
                artOp,
              });
            }
          }

          const invisibleSections = Array.from(document.querySelectorAll('.as-long-section, .ex-grid-card, .ex-monograph-plate, .ex-zigzag-row, .ex-museum-card, .ex-stepped-card, .ex-reel-card')).filter(el => {
            return Number(getComputedStyle(el).opacity) < 0.99;
          }).length;

          const audio = document.querySelector('audio[data-sound-engine="true"]');
          const audioIso = audio ? audio.getAttribute('data-track-iso2') : '';
          const audioUrl = audio ? audio.getAttribute('data-track-url') : '';

          return {
            overflow: document.documentElement.scrollWidth - window.innerWidth,
            bgHex,
            heroSrc,
            capPresent: !!capImg,
            capW: capRect ? Math.round(capRect.width) : 0,
            capH: capRect ? Math.round(capRect.height) : 0,
            capOp: capStyle ? capStyle.opacity : '0',
            capParentOp: capParentOpacity,
            capNW: capImg ? capImg.naturalWidth : 0,
            stagePresent: !!stage,
            stageMode,
            stageW: stageRect ? Math.round(stageRect.width) : 0,
            stageH: stageRect ? Math.round(stageRect.height) : 0,
            stageSrc,
            stageVidReady: stageVid ? stageVid.readyState : null,
            goodPlateCount: new Set(goodPlates).size,
            badPlates,
            invisibleSections,
            duplicateSrcs: Object.entries(srcCounts).filter(([,n]) => n > 1).map(([s,n]) => ({src: s.slice(-60), n})),
            audioIso,
            audioUrl,
          };
        }""")

        if info["overflow"] > 1:
            errs.append(f"horizontal_overflow={info['overflow']}px")
        if not info["stagePresent"]:
            errs.append("living_motion_stage_missing")
        elif info["stageW"] < 300 or info["stageH"] < 165:
            errs.append(f"living_motion_stage_small={info['stageW']}x{info['stageH']}")
        if info["stageMode"] == "optical-cinema-stage" and info["stageSrc"] == info["heroSrc"]:
            errs.append("living_motion_repeats_hero")
        if not info["capPresent"] or info["capNW"] < 600 or info["capOp"] != "1" or info["capParentOp"] != "1":
            errs.append(f"capital_photo_invalid={info['capW']}x{info['capH']} op={info['capOp']}/{info['capParentOp']} nw={info['capNW']}")
        if desktop and (info["capW"] < 400 or info["capH"] < 240):
            errs.append(f"capital_photo_too_small_desktop={info['capW']}x{info['capH']}")
        if info["goodPlateCount"] < 12:
            errs.append(f"too_few_good_plates={info['goodPlateCount']}")
        if info["badPlates"]:
            errs.append(f"bad_plates={json.dumps(info['badPlates'][:4], ensure_ascii=False)}")
        if info["invisibleSections"] > 0:
            errs.append(f"invisible_sections={info['invisibleSections']}")
        if info["duplicateSrcs"]:
            errs.append(f"duplicate_srcs={json.dumps(info['duplicateSrcs'][:4], ensure_ascii=False)}")
        if info["audioIso"] != code or not info["audioUrl"]:
            errs.append(f"audio_mismatch={info['audioIso']}:{info['audioUrl']}")
        if code == "TM" and info["bgHex"] != "#FAF9F6":
            errs.append(f"TM_bg_not_FAF9F6={info['bgHex']}")
        if code != "TM" and info["bgHex"] == "#FAF9F6":
            errs.append(f"non_TM_uses_FAF9F6")
        if code == "KP" and info["bgHex"] != "#050507":
            errs.append(f"KP_bg_not_050507={info['bgHex']}")
        if code != "KP" and info["bgHex"] == "#050507":
            errs.append(f"non_KP_uses_050507")

        if desktop and code in SHOT_TARGETS:
            page.screenshot(path=str(SHOTS / SHOT_TARGETS[code]), full_page=True)

    if console_errors:
        errs.append(f"console_errors={json.dumps(console_errors[:3], ensure_ascii=False)}")
    if page_errors:
        errs.append(f"page_errors={json.dumps(page_errors[:3], ensure_ascii=False)}")

    page.remove_listener("console", console_handler)
    page.remove_listener("pageerror", page_handler)
    return {"route": route, "iso2": code, "viewport": "1440x900" if desktop else "360x800", "ok": len(errs) == 0, "errors": errs, "metrics": info}

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    failures = {}
    results = []

    for batch in range(4):
        country_routes = ROUTES[1:]
        start = batch * 12
        batch_routes = [ROUTES[0]] if batch == 0 else []
        batch_routes += country_routes[start:start+12]
        ctx = browser.new_context(viewport={"width": 1440, "height": 900})
        page = ctx.new_page()
        for route, code in batch_routes:
            result = audit_page(page, route, code, True)
            results.append(result)
            if not result["ok"]:
                failures.setdefault(code, []).extend(result["errors"])
            print(("PASS" if result["ok"] else "FAIL"), code, route, flush=True)
        ctx.close()

    mobile_routes = [("/", "ROOT"), ("/country/IN", "IN"), ("/country/JP", "JP"), ("/country/SA", "SA"), ("/country/UZ", "UZ")]
    ctx = browser.new_context(viewport={"width": 360, "height": 800})
    page = ctx.new_page()
    for route, code in mobile_routes:
        result = audit_page(page, route, code, False)
        results.append(result)
        if not result["ok"]:
            failures.setdefault(f"{code}_MOBILE", []).extend(result["errors"])
        print(("PASS" if result["ok"] else "FAIL"), f"{code}_MOBILE", route, flush=True)
    ctx.close()
    browser.close()

payload = {
    "total": len(ROUTES),
    "desktop_passed": sum(1 for r in results if r["viewport"] == "1440x900" and r["ok"]),
    "mobile_passed": sum(1 for r in results if r["viewport"] == "360x800" and r["ok"]),
    "failed": {k: sorted(set(v)) for k,v in failures.items()},
}
REPORT.write_text(json.dumps(payload, indent=2, ensure_ascii=False), encoding="utf-8")
print(json.dumps(payload, ensure_ascii=False))
`

writeFileSync(resolve(cache, 'final_49_verify.py'), python, 'utf8')
const run = spawnSync('python', [resolve(cache, 'final_49_verify.py')], {
  cwd: root,
  env: process.env,
  encoding: 'utf8',
  maxBuffer: 2 * 1024 * 1024,
})
process.stdout.write(run.stdout || '')
process.stderr.write(run.stderr || '')
process.exit(run.status ?? 1)
