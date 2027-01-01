import { mkdirSync, writeFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

process.env.TEMP = 'F:\\FIXPROJECT\\electiq-main\\.cache_tmp'
process.env.TMP = 'F:\\FIXPROJECT\\electiq-main\\.cache_tmp'
process.env.PLAYWRIGHT_BROWSERS_PATH = 'F:\\FIXPROJECT\\electiq-main\\.cache_tmp\\playwright-browsers'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const cache = resolve(root, '.cache_tmp')
const report = resolve(cache, 'turn3_audit.json')
mkdirSync(cache, { recursive: true })

const python = String.raw`
import json, os, time
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(r"F:\FIXPROJECT\electiq-main")
CACHE = ROOT / ".cache_tmp"
REPORT = CACHE / "turn3_audit.json"
BASE = os.environ.get("ELECTIQ_URL", "http://localhost:5173")
ISOS = "AE AF AM AZ BD BH BN BT CN CY GE ID IL IN IQ IR JO JP KG KH KP KR KW KZ LA LB LK MM MN MV MY NP OM PH PK PS QA SA SG SY TH TJ TL TM TR UZ VN YE".split()
ROUTES = [("/", "ROOT")] + [(f"/country/{iso}", iso) for iso in ISOS]
if os.environ.get("TURN3_ONLY") == "ROOT":
    ROUTES = [("/", "ROOT")]

def dismiss(page):
    skip = page.locator('[data-skip-showreel="true"]')
    if skip.count():
        try:
            skip.first.click(timeout=2500)
            page.wait_for_timeout(700)
        except Exception:
            pass

def scroll_full(page):
    height = page.evaluate("() => document.documentElement.scrollHeight")
    y = 0
    while y < height:
        page.evaluate("(y) => window.scrollTo(0, y)", y)
        page.wait_for_timeout(95)
        y += 650
        height = page.evaluate("() => document.documentElement.scrollHeight")
    page.evaluate("() => window.scrollTo(0, document.documentElement.scrollHeight)")
    page.wait_for_timeout(550)
    page.evaluate("() => window.scrollTo(0, 0)")
    page.wait_for_timeout(180)

def visible_bad_images(page):
    return page.evaluate("""() => Array.from(document.querySelectorAll('.sc-root [data-slot-id] img, .lmf-root img, .as-s1-media img')).filter(img => {
      const r = img.getBoundingClientRect();
      const cs = getComputedStyle(img);
      if (r.width <= 0 || r.height <= 0 || cs.visibility === 'hidden' || cs.display === 'none' || img.closest('[aria-hidden=\"true\"]')) return false;
      return r.width < 120 || r.height < 120 || !img.complete || img.naturalWidth < 600;
    }).map(img => {
      const r = img.getBoundingClientRect();
      return {
        src: img.currentSrc || img.src || '',
        complete: img.complete,
        naturalWidth: img.naturalWidth,
        width: Math.round(r.width),
        height: Math.round(r.height)
      };
    })""")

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
    dismiss(page)
    page.wait_for_timeout(900)
    scroll_full(page)
    deadline = time.time() + 20
    while time.time() < deadline:
        pending = page.evaluate("""() => Array.from(document.querySelectorAll('.sc-root [data-slot-id] img, .lmf-root img, .as-s1-media img')).filter(img => {
          const r = img.getBoundingClientRect();
          return r.width > 0 && r.height > 0 && (!img.complete || img.naturalWidth === 0);
        }).length""")
        if pending == 0:
            break
        page.wait_for_timeout(500)

    info = page.evaluate("""() => {
      const stage = document.querySelector('.lmf-root');
      const sr = stage ? stage.getBoundingClientRect() : null;
      const rootRect = sr ? sr : (stage ? stage.getBoundingClientRect() : null);
      const videos = Array.from(document.querySelectorAll('video[data-verified-video]'));
      const imgs = Array.from(document.querySelectorAll('.sc-root [data-slot-id] img, .lmf-root img, .as-s1-media img')).filter(img => {
        const r = img.getBoundingClientRect();
        const cs = getComputedStyle(img);
        return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && !img.closest('[aria-hidden="true"]');
      });
      const srcCounts = {};
      for (const img of imgs) {
        const src = img.currentSrc || img.src || '';
        if (src) srcCounts[src] = (srcCounts[src] || 0) + 1;
      }
      return {
        overflow: document.documentElement.scrollWidth - window.innerWidth,
        stagePresent: !!stage,
        stageWidth: rootRect ? Math.round(rootRect.width) : 0,
        stageHeight: rootRect ? Math.round(rootRect.height) : 0,
        videos: videos.map(v => ({ readyState: v.readyState, src: v.currentSrc || v.src || '' })),
        duplicateSrcs: Object.entries(srcCounts).filter(([,n]) => n > 1).map(([src,n]) => ({src: src.slice(0,180), count:n}))
      };
    }""")

    bad = visible_bad_images(page)
    if info["overflow"] > 1:
        errs.append(f"horizontal_overflow={info['overflow']}px")
    if not info["stagePresent"]:
        errs.append("living_motion_stage_missing")
    elif info["stageWidth"] < 300 or info["stageHeight"] < 165:
        errs.append(f"living_motion_stage_smol={info['stageWidth']}x{info['stageHeight']}")
    if bad:
        errs.append(f"bad_visible_images={json.dumps(bad[:4], ensure_ascii=False)}")
    if info["duplicateSrcs"]:
        errs.append(f"duplicate_srcs={json.dumps(info['duplicateSrcs'][:4], ensure_ascii=False)}")
    if console_errors:
        errs.append(f"console_errors={json.dumps(console_errors[:4], ensure_ascii=False)}")
    if page_errors:
        errs.append(f"page_errors={json.dumps(page_errors[:4], ensure_ascii=False)}")
    for video in info["videos"]:
        if video["readyState"] < 2:
            errs.append(f"video_not_ready={video['readyState']}")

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
            print(("PASS" if result["ok"] else "FAIL"), code, route)
        ctx.close()

    mobile_codes = ["ROOT", "IN", "JP", "UZ"]
    mobile_routes = [("/", "ROOT"),("/country/IN","IN"),("/country/JP","JP"),("/country/UZ","UZ")]
    if os.environ.get("TURN3_ONLY") == "ROOT":
        mobile_routes = [("/", "ROOT")]
    ctx = browser.new_context(viewport={"width": 360, "height": 800})
    page = ctx.new_page()
    for route, code in mobile_routes:
        result = audit_page(page, route, code, False)
        results.append(result)
        if not result["ok"]:
            failures.setdefault(code, []).extend(result["errors"])
    ctx.close()
    browser.close()

payload = {
    "total": len(ROUTES),
    "desktop_passed": sum(1 for r in results if r["viewport"] == "1440x900" and r["ok"]),
    "mobile_passed": sum(1 for r in results if r["viewport"] == "360x800" and r["ok"]),
    "failed": {k: sorted(set(v)) for k,v in failures.items()},
    "results": results,
}
CACHE.mkdir(parents=True, exist_ok=True)
REPORT.write_text(json.dumps(payload, indent=2, ensure_ascii=False), encoding="utf-8")
print(json.dumps({"desktop_passed": payload["desktop_passed"], "desktop_total": 49, "mobile_passed": payload["mobile_passed"], "mobile_total": 4, "failed_codes": sorted(failures.keys())}))
`

writeFileSync(resolve(cache, 'turn3_verify.py'), python, 'utf8')
const run = spawnSync('python', [resolve(cache, 'turn3_verify.py')], {
  cwd: root,
  env: process.env,
  encoding: 'utf8',
  maxBuffer: 1024 * 1024,
})
process.stdout.write(run.stdout || '')
process.stderr.write(run.stderr || '')
process.exit(run.status ?? 1)
