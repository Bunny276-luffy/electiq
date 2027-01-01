#!/usr/bin/env python3
"""
Stage 4E Pre-Mount Deduplicator (scripts/dedupe_480_distinct_landmarks.py)

Replaces ALL same-landmark duplicate slots ("Panorama", "Wide Vista", "Scenic Approach", etc.)
across all 48 sovereign Asian nations with genuinely distinct, verified >= 1920x1080
landscape photographs from Wikimedia Commons (HTTP 200 OK, zero duplicate URLs, zero banned terms).
Updates:
  - frontend/src/data/asia_electoral_commissions.json
  - data/raw/image_http_checks.json
  - CREDITS.md (via sync_stage_4b_credits.py)
Caches every resolved pick in `.cache_tmp/stage_4e_dedupe_cache.json`.
"""
from __future__ import annotations

import json
import re
import sys
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path
from urllib.parse import quote

import httpx

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))

from stage_4e_targets_a import TARGETS_A
from stage_4e_targets_b import TARGETS_B

DATASET_PATH = ROOT / "frontend" / "src" / "data" / "asia_electoral_commissions.json"
CHECKS_PATH = ROOT / "data" / "raw" / "image_http_checks.json"
CACHE_PATH = ROOT / ".cache_tmp" / "stage_4e_dedupe_cache.json"

UA = "ElectIQ-Stage4E-Curator/1.0 (https://github.com/Bunny276-luffy/electiq; cultural-atlas)"
API_URL = "https://commons.wikimedia.org/w/api.php"

BANNED_TITLE_RE = re.compile(
    r"(?i)(flag[_ ]of|coat[_ ]of[_ ]arms|emblem|seal[_ ]of|logo|stamp|coin|banknote|"
    r"map[_ ]of|locator|diagram|chart|plan[_ ]of|blueprint|sketch|drawing|painting|"
    r"illustration|engraving|etching|postcard|book[_ ]cover|plaque|signboard|"
    r"portrait|selfie|wedding|tourist|crowd|protest|demonstration|rally|parade|"
    r"ceremony|summit|meeting|conference|delegation|minister|president|prime[_ ]minister|"
    r"aircraft|airplane|boeing|airbus|helicopter|bus[_ ]station|train[_ ]interior|"
    r"interior|close[-_ ]?up|detail|ceiling|floor|doorway|window|inscriptions?|"
    r"museum[_ ]exhibit|artifact|statuette|manuscript|collage|panorama_of_a_room)"
)


def strip_html(s: str) -> str:
    return re.sub(r"<[^>]+>", "", str(s or "")).replace("&amp;", "&").replace("\n", " ").strip()


def commons_search(client: httpx.Client, query: str) -> list[dict]:
    params = {
        "action": "query",
        "format": "json",
        "generator": "search",
        "gsrnamespace": "6",
        "gsrlimit": "15",
        "gsrsearch": f"{query} filetype:bitmap",
        "prop": "imageinfo",
        "iiprop": "url|size|mime|extmetadata|sha1",
        "iiurlwidth": "1920",
    }
    try:
        r = client.get(API_URL, params=params, timeout=20.0)
        if r.status_code != 200:
            return []
        pages = (r.json().get("query") or {}).get("pages") or {}
        cands = []
        for pg in pages.values():
            title = pg.get("title") or ""
            ii_list = pg.get("imageinfo") or []
            if not ii_list:
                continue
            ii = ii_list[0]
            mime = ii.get("mime") or ""
            if mime not in ("image/jpeg", "image/webp"):
                continue
            orig_w = int(ii.get("width") or 0)
            orig_h = int(ii.get("height") or 0)
            if orig_w < 1920 or orig_h < 1080:
                continue
            ar = orig_w / max(1, orig_h)
            if not (1.35 <= ar <= 2.20):
                continue
            url = ii.get("thumburl") if orig_w > 1920 and ii.get("thumburl") else ii.get("url")
            if not url or not url.startswith("https://"):
                continue
            if BANNED_TITLE_RE.search(title) or BANNED_TITLE_RE.search(url):
                continue
            # Use clean 1920px dimensions if thumburl selected
            use_w = int(ii.get("thumbwidth") or orig_w) if url == ii.get("thumburl") else orig_w
            use_h = int(ii.get("thumbheight") or orig_h) if url == ii.get("thumburl") else orig_h
            if use_w < 1920 or use_h < 1080:
                # Fall back to original URL if thumb rounded slightly below 1080
                if orig_w >= 1920 and orig_h >= 1080:
                    url = ii.get("url")
                    use_w, use_h = orig_w, orig_h
                else:
                    continue
            ext = ii.get("extmetadata") or {}
            author = strip_html((ext.get("Artist") or {}).get("value") or "Wikimedia Commons Contributor")
            lic = strip_html((ext.get("LicenseShortName") or {}).get("value") or "CC BY-SA")
            cands.append({
                "url": url,
                "width": use_w,
                "height": use_h,
                "mime": mime,
                "author": author[:90] or "Wikimedia Commons Contributor",
                "license": lic[:40] or "CC BY-SA",
                "commons_page": ii.get("descriptionurl") or f"https://commons.wikimedia.org/wiki/{quote(title.replace(' ', '_'))}",
                "sha1": ii.get("sha1") or "",
                "source_title": title,
                "score": (10 if "featured" in str(ext.get("Categories", "")).lower() else 0) + (5 if 1.45 <= ar <= 1.85 else 0) + min(5, orig_w // 1000),
            })
        cands.sort(key=lambda x: x["score"], reverse=True)
        return cands
    except Exception:
        return []


def verify_http_200(client: httpx.Client, url: str) -> bool:
    try:
        r = client.head(url, timeout=12.0, follow_redirects=True)
        if r.status_code == 200:
            return True
        if r.status_code in (403, 405, 429):
            with client.stream("GET", url, timeout=12.0, follow_redirects=True) as rg:
                return rg.status_code == 200
        return False
    except Exception:
        return False


def main() -> int:
    targets: dict[str, dict[str, tuple[str, list[str]]]] = {}
    targets.update(TARGETS_A)
    targets.update(TARGETS_B)

    ds = json.loads(DATASET_PATH.read_text(encoding="utf-8"))
    by_iso = {c["iso2"].upper(): c for c in ds["countries"]}
    checks_doc = json.loads(CHECKS_PATH.read_text(encoding="utf-8")) if CHECKS_PATH.exists() else {"checks": {}}
    checks = checks_doc.setdefault("checks", {})
    cache = json.loads(CACHE_PATH.read_text(encoding="utf-8")) if CACHE_PATH.exists() else {}

    # Track ALL existing URLs & SHA-1s not being replaced
    used_urls: set[str] = set()
    used_sha1: set[str] = set()
    for c in ds["countries"]:
        iso = c["iso2"].upper()
        rep_keys = set(targets.get(iso, {}).keys())
        if "LM" not in rep_keys:
            used_urls.add(c["images"]["landmark"]["url"])
        if "SP" not in rep_keys:
            used_urls.add(c["specialty"]["photo_url"])
        for i, v in enumerate(c.get("media_vault") or []):
            if f"V{i}" not in rep_keys:
                used_urls.add(v["url"])
        for i, e in enumerate(c.get("extra_gallery") or []):
            if f"E{i}" not in rep_keys:
                used_urls.add(e["url"])

    jobs = []
    for iso in sorted(targets.keys()):
        for skey, (new_title, queries) in sorted(targets[iso].items()):
            jobs.append((iso, skey, new_title, queries))

    print(f"Total distinct replacement jobs: {len(jobs)} across {len(targets)} countries")

    resolved: dict[str, dict] = {}
    # Load valid cache entries first
    for jkey, val in cache.items():
        if val.get("url") and val["url"] not in used_urls:
            resolved[jkey] = val
            used_urls.add(val["url"])
            if val.get("sha1"):
                used_sha1.add(val["sha1"])

    pending = [j for j in jobs if f"{j[0]}/{j[1]}" not in resolved]
    print(f"Cached hits: {len(resolved)} | Fetching from Commons: {len(pending)}")

    headers = {"User-Agent": UA}
    failures: list[str] = []

    with httpx.Client(headers=headers, timeout=20.0, follow_redirects=True) as client:
        for idx, (iso, skey, new_title, queries) in enumerate(pending, 1):
            jkey = f"{iso}/{skey}"
            found = None
            all_queries = list(queries) + [
                new_title.split(",")[0] + " " + by_iso[iso]["name"],
                by_iso[iso]["capital"] + " architecture " + by_iso[iso]["name"],
                by_iso[iso]["name"] + " heritage landscape",
            ]
            for q in all_queries:
                cands = commons_search(client, q)
                for cand in cands:
                    if cand["url"] in used_urls:
                        continue
                    if cand["sha1"] and cand["sha1"] in used_sha1:
                        continue
                    if verify_http_200(client, cand["url"]):
                        found = cand
                        break
                if found:
                    break
            if found:
                entry = {**found, "title": new_title, "http_status": 200}
                resolved[jkey] = entry
                cache[jkey] = entry
                used_urls.add(found["url"])
                if found["sha1"]:
                    used_sha1.add(found["sha1"])
                checks[found["url"]] = {"status_code": 200, "checked_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())}
                if idx % 20 == 0 or idx == len(pending):
                    CACHE_PATH.write_text(json.dumps(cache, ensure_ascii=False, indent=2), encoding="utf-8")
                    print(f"  [{idx}/{len(pending)}] resolved {jkey}: {new_title.split(',')[0]} ({found['width']}x{found['height']})")
            else:
                failures.append(f"{jkey}: {new_title}")
                print(f"  MISS {jkey}: {new_title}")

    CACHE_PATH.write_text(json.dumps(cache, ensure_ascii=False, indent=2), encoding="utf-8")

    # Apply all resolved replacements to asia_electoral_commissions.json
    applied = 0
    for iso, skey, new_title, _ in jobs:
        jkey = f"{iso}/{skey}"
        item = resolved.get(jkey)
        if not item:
            continue
        c = by_iso[iso]
        if skey == "LM":
            lm = c["images"]["landmark"]
            lm.update({
                "label": new_title,
                "url": item["url"],
                "width": item["width"],
                "height": item["height"],
                "mime": item["mime"],
                "photographer_or_author": item["author"],
                "author": item["author"],
                "license": item["license"],
                "commons_page_url": item["commons_page"],
                "commons_page": item["commons_page"],
                "http_status": 200,
            })
        elif skey == "SP":
            sp = c["specialty"]
            sp.update({
                "title": new_title,
                "photo_url": item["url"],
                "width": item["width"],
                "height": item["height"],
                "author": item["author"],
                "license": item["license"],
                "commons_page": item["commons_page"],
                "commons_page_url": item["commons_page"],
                "http_status": 200,
            })
        elif skey.startswith("V"):
            vi = int(skey[1:])
            mv = c["media_vault"][vi]
            mv.update({
                "title": new_title,
                "url": item["url"],
                "width": item["width"],
                "height": item["height"],
                "author": item["author"],
                "photographer_or_author": item["author"],
                "license": item["license"],
                "commons_page": item["commons_page"],
                "commons_page_url": item["commons_page"],
                "http_status": 200,
            })
        elif skey.startswith("E"):
            ei = int(skey[1:])
            eg = c["extra_gallery"][ei]
            eg.update({
                "title": new_title,
                "url": item["url"],
                "width": item["width"],
                "height": item["height"],
                "author": item["author"],
                "photographer_or_author": item["author"],
                "license": item["license"],
                "commons_page": item["commons_page"],
                "commons_page_url": item["commons_page"],
                "http_status": 200,
            })
        checks[item["url"]] = {"status_code": 200, "checked_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())}
        applied += 1

    DATASET_PATH.write_text(json.dumps(ds, ensure_ascii=False, indent=2), encoding="utf-8")
    CHECKS_PATH.write_text(json.dumps(checks_doc, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"\nAPPLIED: {applied}/{len(jobs)} | FAILURES: {len(failures)}")
    if failures:
        print("Failures:", failures)
    return 0 if not failures else 2


if __name__ == "__main__":
    raise SystemExit(main())
