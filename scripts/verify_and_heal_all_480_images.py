#!/usr/bin/env python3
"""
Audit ALL 480 image URLs across all 48 Asian countries (AF..YE):
- Verify HTTP status (using proper Wikimedia User-Agent)
- Verify content-type, file size, actual decoded dimensions (PIL)
- Detect duplicates, 404/403/429 failures, tiny/corrupted images
- Report full summary into .cache_tmp/all_480_audit.json (never dumps >80KB to stdout)
"""
import concurrent.futures
import io
import json
import sys
import time
from collections import Counter
from pathlib import Path

import httpx
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
DATASET_PATH = ROOT / "frontend" / "src" / "data" / "asia_electoral_commissions.json"
CACHE_DIR = ROOT / ".cache_tmp"
CACHE_DIR.mkdir(parents=True, exist_ok=True)
OUT_JSON = CACHE_DIR / "all_480_audit.json"

HEADERS = {
    "User-Agent": "ElectIQ-Atlas-Audit/2.0 (https://github.com/Bunny276-luffy/electiq; civic-education) python-httpx"
}


def collect_slots():
    data = json.loads(DATASET_PATH.read_text(encoding="utf-8"))
    slots = []
    for c in data["countries"]:
        iso = c["iso2"]
        lm = c["images"]["landmark"]
        sp = c["specialty"]
        slots.append({
            "iso2": iso, "country": c["name"], "slot": "landmark",
            "title": lm.get("label", ""), "url": lm.get("url", ""),
            "meta_w": lm.get("width", 0), "meta_h": lm.get("height", 0),
        })
        slots.append({
            "iso2": iso, "country": c["name"], "slot": "specialty",
            "title": sp.get("title", ""), "url": sp.get("photo_url", ""),
            "meta_w": sp.get("width", 0), "meta_h": sp.get("height", 0),
        })
        for i, v in enumerate(c.get("media_vault") or []):
            slots.append({
                "iso2": iso, "country": c["name"], "slot": f"vault_{i}",
                "title": v.get("title", ""), "url": v.get("url", ""),
                "meta_w": v.get("width", 0), "meta_h": v.get("height", 0),
            })
        for i, e in enumerate(c.get("extra_gallery") or []):
            slots.append({
                "iso2": iso, "country": c["name"], "slot": f"extra_{i}",
                "title": e.get("title", ""), "url": e.get("url", ""),
                "meta_w": e.get("width", 0), "meta_h": e.get("height", 0),
            })
    return slots


def check_one(item):
    url = item["url"]
    res = dict(item)
    if not url or not url.startswith("https://"):
        res.update({"ok": False, "status": 0, "error": "invalid_url"})
        return res
    for attempt in range(3):
        try:
            with httpx.Client(headers=HEADERS, follow_redirects=True, timeout=20.0) as client:
                r = client.get(url)
                res["status"] = r.status_code
                res["content_type"] = r.headers.get("content-type", "")
                res["bytes"] = len(r.content)
                if r.status_code == 429:
                    time.sleep(1.5 * (attempt + 1))
                    continue
                if r.status_code == 200:
                    try:
                        img = Image.open(io.BytesIO(r.content))
                        w, h = img.size
                        res["actual_w"] = w
                        res["actual_h"] = h
                        res["ar"] = round(w / max(1, h), 3)
                        res["ok"] = w >= 1000 and h >= 550
                        if not res["ok"]:
                            res["error"] = f"low_res_{w}x{h}"
                    except Exception as ex:
                        res["ok"] = False
                        res["error"] = f"decode_err:{ex}"
                else:
                    res["ok"] = False
                    res["error"] = f"http_{r.status_code}"
                return res
        except Exception as ex:
            res["status"] = 0
            res["error"] = str(ex)[:120]
            res["ok"] = False
            time.sleep(0.8 * (attempt + 1))
    return res


def main():
    slots = collect_slots()
    print(f"Checking {len(slots)} image slots across 48 countries...")
    url_counts = Counter(s["url"] for s in slots)
    dups = {u: c for u, c in url_counts.items() if c > 1}

    # Check if we even have network access in sandbox first with 1 probe
    probe = check_one(slots[0])
    if probe.get("status") == 0:
        print(f"NETWORK_PROBE_FAILED: {probe.get('error')}")
        OUT_JSON.write_text(json.dumps({"network_ok": False, "probe": probe, "total": len(slots), "duplicates": dups}, indent=2), encoding="utf-8")
        sys.exit(2)

    results = []
    # Gentle concurrency (6 workers) to avoid hammering Wikimedia 429
    with concurrent.futures.ThreadPoolExecutor(max_workers=6) as ex:
        for idx, res in enumerate(ex.map(check_one, slots), 1):
            results.append(res)
            if idx % 60 == 0 or idx == len(slots):
                ok_so_far = sum(1 for r in results if r.get("ok"))
                print(f"  progress {idx}/{len(slots)} (ok={ok_so_far})")

    failed = [r for r in results if not r.get("ok")]
    status_counts = Counter(r.get("status") for r in results)
    summary = {
        "network_ok": True,
        "total": len(results),
        "ok_count": len(results) - len(failed),
        "failed_count": len(failed),
        "status_counts": dict(status_counts),
        "duplicate_urls": dups,
        "failed": failed,
        "all": results,
    }
    OUT_JSON.write_text(json.dumps(summary, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"DONE: ok={summary['ok_count']}/{summary['total']} failed={len(failed)} dups={len(dups)} statuses={dict(status_counts)}")
    for f in failed[:40]:
        print(f"  FAIL {f['iso2']} {f['slot']:9s} st={f.get('status')} err={f.get('error')} url={f['url'][:95]}")


if __name__ == "__main__":
    main()
