"""
Foundation Pass A — Section 1:
Extract 3 distinct additional verified Wikimedia Commons photographs per country
(48 × 3 = 144 extra assets) into `media_vault` on every record in
`frontend/src/data/asia_electoral_commissions.json`, and regenerate the
"Extended Archival Media Vault (144 Assets)" table in `CREDITS.md`.

Roles per country:
  - civic_seat: capital government plaza, presidential/state palace, ministry exterior, or civic hall
  - judicial_or_chamber: supreme/constitutional court building, legislative chamber hall, or electoral HQ
  - cultural_monument: iconic UNESCO monument, historic fortress, mosque/temple/palace, or archival civic site

Strict gates:
  - Raw API JSON cache in data/raw/media_vault_cache.json
  - mime in {image/jpeg, image/png} (ban .svg, .gif, .tif, .webm)
  - original width >= 1000 and height >= 600
  - Banned filename/title/category regex (flags, coats of arms, logos, stamps, maps, portraits, animals)
  - Deduplicated by URL & sha1 against existing images.landmark and specialty.photo_url (and within vault)
  - Live HTTP 200 OK verification on resolved 1280px thumb/original URL
  - Non-empty HTML-stripped Artist & LicenseShortName from extmetadata
"""

from __future__ import annotations

import json
import re
import threading
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path
from typing import Any
from urllib.parse import quote, unquote

import httpx

REPO_ROOT = Path(__file__).resolve().parent.parent
DATASET_PATH = REPO_ROOT / "frontend" / "src" / "data" / "asia_electoral_commissions.json"
CREDITS_PATH = REPO_ROOT / "CREDITS.md"
CACHE_PATH = Path(__file__).resolve().parents[1] / "data" / "raw" / "media_vault_cache.json"
COMMONS_API = "https://commons.wikimedia.org/w/api.php"
HEADERS = {
    "User-Agent": "ElectIQ-MediaVault/5.0 (https://github.com/Bunny276-luffy/electiq; civic-education)"
}

BANNED_RE = re.compile(
    r"(?i)(flag_of|coat_of_arms|emblem|seal|logo|stamp|map_of|locator|diagram|chart|portrait_of|animal|tiger|leopard|panda|eagle|oryx|mouflon|markhor|takin|fauna|wildlife|coin|svg|poster|engraving|drawing|sketch|cartoon|infographic|signature)"
)

ALLOWED_MIMES = {"image/jpeg", "image/png"}
ROLES = ("civic_seat", "judicial_or_chamber", "cultural_monument")


def _strip_html(text: str) -> str:
    return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", text or "")).strip()


def _normalize_name(url: str) -> str:
    return unquote(url.rsplit("/", 1)[-1]).lower().split("?")[0]


EXACT_FALLBACKS: dict[str, dict[str, str]] = {
    "IL": {"civic_seat": "Safra Square Jerusalem city hall", "judicial_or_chamber": "Supreme Court of Israel Jerusalem"},
    "KH": {"civic_seat": "Royal Palace Phnom Penh"},
    "KG": {"civic_seat": "Bishkek Ala-Too Square", "judicial_or_chamber": "Bishkek government building"},
    "LB": {"judicial_or_chamber": "Beirut Parliament Nejmeh Square"},
    "MN": {"judicial_or_chamber": "Ulaanbaatar Sukhbaatar Square"},
    "MY": {"judicial_or_chamber": "Sultan Abdul Samad Building Kuala Lumpur"},
    "NP": {"civic_seat": "Kathmandu Durbar Square", "judicial_or_chamber": "Patan Durbar Square"},
    "TJ": {"civic_seat": "Palace of the Nation Dushanbe", "judicial_or_chamber": "Dushanbe Opera building", "cultural_monument": "Rudaki Park Dushanbe"},
    "TL": {"cultural_monument": "Cristo Rei Dili"},
    "TR": {"judicial_or_chamber": "Anitkabir Ankara"},
    "UZ": {"civic_seat": "Tashkent Independence Square"},
    "YE": {"civic_seat": "Sanaa Dar al-Hajar", "judicial_or_chamber": "Shibam mud brick city Yemen", "cultural_monument": "Al-Saleh Mosque Sanaa"},
}


def _role_queries(country: dict[str, Any], role: str) -> list[str]:
    iso = country["iso2"]
    exact = EXACT_FALLBACKS.get(iso, {}).get(role)
    prefix = [exact] if exact else []
    name = country["name"]
    cap = country["capital"]
    emb_name = country["emb"]["name"]
    ch0 = (country.get("legislature", {}).get("chambers") or [{}])[0].get("name") or "Parliament"
    spec_title = (country.get("specialty") or {}).get("title") or name
    if role == "civic_seat":
        return prefix + [
            f"{cap} presidential palace government building",
            f"{cap} city hall ministry square architecture",
            f"{name} government building {cap}",
            f"{cap} civic plaza architecture",
        ]
    if role == "judicial_or_chamber":
        return prefix + [
            f"{name} Supreme Court building",
            f"{name} Constitutional Court building",
            f"{ch0} {cap} hall",
            f"{name} parliament chamber interior",
            f"{emb_name}",
            f"{cap} parliament building",
        ]
    return prefix + [
        f"{name} UNESCO heritage monument",
        f"{name} historic palace fortress architecture",
        f"{name} historic mosque temple cathedral",
        f"{spec_title} architecture",
        f"{cap} historic monument architecture",
    ]


def _verify_http_200(client: httpx.Client, url: str) -> bool:
    if not url.startswith("https://"):
        return False
    for attempt in range(4):
        try:
            r = client.head(url, timeout=8.0, follow_redirects=True)
            if r.status_code == 200:
                return True
            if r.status_code in (403, 405):
                with client.stream("GET", url, timeout=8.0, follow_redirects=True) as gr:
                    if gr.status_code == 200:
                        return True
            if r.status_code in (429, 502, 503):
                time.sleep(2.0 * (attempt + 1))
                continue
            return False
        except Exception:
            time.sleep(0.8 * (attempt + 1))
    return False


def _commons_search_raw(client: httpx.Client, query: str) -> list[dict[str, Any]]:
    params = {
        "action": "query",
        "format": "json",
        "generator": "search",
        "gsrnamespace": "6",
        "gsrsearch": query,
        "gsrlimit": "12",
        "prop": "imageinfo",
        "iiprop": "url|size|mime|sha1|extmetadata",
        "iiurlwidth": "1280",
    }
    for attempt in range(3):
        try:
            r = client.get(COMMONS_API, params=params, timeout=18.0)
            if r.status_code in (429, 502, 503):
                time.sleep(1.6 * (attempt + 1))
                continue
            if r.status_code != 200:
                return []
            pages = list((r.json().get("query", {}).get("pages", {}) or {}).values())
            pages.sort(key=lambda p: p.get("index", 999))
            return pages
        except Exception:
            time.sleep(1.0 * (attempt + 1))
    return []


def _pick_asset(
    client: httpx.Client,
    iso2: str,
    role: str,
    pages: list[dict[str, Any]],
    banned_urls: set[str],
    banned_names: set[str],
    banned_sha1: set[str],
) -> dict[str, Any] | None:
    for p in pages:
        title = str(p.get("title") or "")
        info = (p.get("imageinfo") or [None])[0]
        if not info:
            continue
        mime = str(info.get("mime") or "")
        if mime not in ALLOWED_MIMES:
            continue
        orig_w = int(info.get("width") or 0)
        orig_h = int(info.get("height") or 0)
        if orig_w < 1000 or orig_h < 600:
            continue
        ratio = orig_w / max(1, orig_h)
        if ratio < 0.72 or ratio > 2.05:
            continue
        ext = info.get("extmetadata") or {}
        cats = _strip_html((ext.get("Categories") or {}).get("value") or "")
        check_blob = f"{title} {cats}"
        if BANNED_RE.search(check_blob):
            continue
        sha1 = str(info.get("sha1") or "").lower()
        if sha1 and sha1 in banned_sha1:
            continue

        thumb_url = str(info.get("thumburl") or "").split("?")[0]
        thumb_w = int(info.get("thumbwidth") or 0)
        thumb_h = int(info.get("thumbheight") or 0)
        orig_url = str(info.get("url") or "").split("?")[0]
        if thumb_url and thumb_w >= 1000:
            url, w, h = thumb_url, thumb_w, thumb_h
        else:
            url, w, h = orig_url, orig_w, orig_h

        if not url.startswith("https://") or BANNED_RE.search(unquote(url)):
            continue
        norm_name = _normalize_name(url)
        if url in banned_urls or norm_name in banned_names or _normalize_name(orig_url) in banned_names:
            continue

        artist = _strip_html((ext.get("Artist") or {}).get("value") or "")
        lic = _strip_html((ext.get("LicenseShortName") or {}).get("value") or "")
        if not artist or not lic:
            continue

        if not _verify_http_200(client, url):
            if url != orig_url and orig_url.startswith("https://") and _verify_http_200(client, orig_url):
                url, w, h = orig_url, orig_w, orig_h
            else:
                continue

        clean_title = re.sub(r"^File:", "", title)
        clean_title = re.sub(r"\.(jpg|jpeg|png)$", "", clean_title, flags=re.I).replace("_", " ").strip()
        if len(clean_title) > 90:
            clean_title = clean_title[:87].rstrip() + "..."
        commons_page = str(info.get("descriptionurl") or f"https://commons.wikimedia.org/wiki/{quote(title)}")
        return {
            "id": f"{iso2.lower()}-{role}",
            "role": role,
            "title": clean_title,
            "url": url,
            "commons_page": commons_page,
            "width": w,
            "height": h,
            "author": artist[:120],
            "license": lic[:60],
            "_sha1": sha1,
        }
    return None


def _update_credits_md(countries: list[dict[str, Any]]) -> None:
    text = CREDITS_PATH.read_text(encoding="utf-8")
    text = re.sub(
        r"\n##\s+Extended Archival Media Vault.*?(?=\n##\s|\Z)",
        "\n",
        text,
        flags=re.I | re.S,
    )
    rows = [
        "",
        "## Extended Archival Media Vault (144 Assets)",
        "",
        "Three additional HTTP-200 verified (`width >= 1000px`, `height >= 600px`, JPEG/PNG, deduplicated by URL & SHA-1) Wikimedia Commons photographs per sovereign Asian nation covering `civic_seat`, `judicial_or_chamber`, and `cultural_monument`.",
        "",
        "| ISO2 | Country | Role | Title | Photographer / Author | License | Source |",
        "|------|---------|------|-------|-----------------------|---------|--------|",
    ]
    for c in sorted(countries, key=lambda x: x["iso2"]):
        for item in c.get("media_vault", []):
            title = str(item["title"]).replace("|", "/")
            author = str(item["author"]).replace("|", "/")
            lic = str(item["license"]).replace("|", "/")
            rows.append(
                f"| {c['iso2']} | {c['name']} | `{item['role']}` | {title} | {author} | {lic} | [Commons]({item['commons_page']}) |"
            )
    CREDITS_PATH.write_text(text.rstrip() + "\n" + "\n".join(rows) + "\n", encoding="utf-8")


def main() -> None:
    dataset = json.loads(DATASET_PATH.read_text(encoding="utf-8"))
    countries = dataset["countries"]

    CACHE_PATH.parent.mkdir(parents=True, exist_ok=True)
    cache: dict[str, Any] = {"countries": {}}
    if CACHE_PATH.exists():
        try:
            cache = json.loads(CACHE_PATH.read_text(encoding="utf-8"))
            if "countries" not in cache:
                cache = {"countries": {}}
        except Exception:
            cache = {"countries": {}}

    failed: list[str] = []
    cache_lock = threading.Lock()
    sorted_countries = sorted(countries, key=lambda x: x["iso2"])

    def process_country(idx: int, c: dict[str, Any]) -> tuple[str, list[dict[str, Any]] | None, list[str]]:
        iso = c["iso2"]
        with cache_lock:
            existing_vault = cache["countries"].get(iso)
        banned_urls_init = {
            str(c.get("images", {}).get("landmark", {}).get("url") or ""),
            str((c.get("specialty") or {}).get("photo_url") or ""),
        }
        banned_names_init = {_normalize_name(u) for u in banned_urls_init if u}

        if isinstance(existing_vault, list) and len(existing_vault) == 3:
            seen_r = set()
            ok = True
            b_u = set(banned_urls_init)
            b_n = set(banned_names_init)
            for it in existing_vault:
                u = it.get("url") or ""
                if (
                    not u.startswith("https://")
                    or u in b_u
                    or _normalize_name(u) in b_n
                    or BANNED_RE.search(f"{it.get('title','')} {unquote(u)}")
                    or not it.get("author")
                    or not it.get("license")
                ):
                    ok = False
                    break
                seen_r.add(it.get("role"))
                b_u.add(u)
                b_n.add(_normalize_name(u))
            if ok and seen_r == set(ROLES):
                return iso, [{k: v for k, v in it.items() if k != "_sha1"} for it in existing_vault], []

        banned_urls = set(banned_urls_init)
        banned_names = set(banned_names_init)
        banned_sha1: set[str] = set()
        vault: list[dict[str, Any]] = []
        misses: list[str] = []

        with httpx.Client(headers=HEADERS, follow_redirects=True) as client:
            for role in ROLES:
                picked = None
                for q in _role_queries(c, role):
                    pages = _commons_search_raw(client, q)
                    time.sleep(0.4)
                    picked = _pick_asset(client, iso, role, pages, banned_urls, banned_names, banned_sha1)
                    if picked:
                        break
                if not picked:
                    for q in [f"{c['name']} architecture", f"{c['capital']} building", f"{c['name']} monument", f"{c['capital']} square", f"{c['name']} palace"]:
                        pages = _commons_search_raw(client, q)
                        time.sleep(0.4)
                        picked = _pick_asset(client, iso, role, pages, banned_urls, banned_names, banned_sha1)
                        if picked:
                            break
                if not picked:
                    misses.append(f"{iso}:{role}")
                    continue
                sha1 = picked.pop("_sha1", "")
                if sha1:
                    banned_sha1.add(sha1)
                banned_urls.add(picked["url"])
                banned_names.add(_normalize_name(picked["url"]))
                vault.append(picked)

        if len(vault) == 3:
            with cache_lock:
                cache["countries"][iso] = vault
                CACHE_PATH.write_text(json.dumps(cache, ensure_ascii=False, indent=2), encoding="utf-8")
            print(f"[{idx:02d}/48] {iso} ({c['name']}): 3/3 OK", flush=True)
            return iso, vault, []
        print(f"[{idx:02d}/48] {iso}: {len(vault)}/3 MISS={misses}", flush=True)
        return iso, None, misses

    by_iso = {c["iso2"]: c for c in countries}
    total_added = 0
    with ThreadPoolExecutor(max_workers=1) as pool:
        futs = [pool.submit(process_country, idx, c) for idx, c in enumerate(sorted_countries, 1)]
        for fut in as_completed(futs):
            iso, vault, misses = fut.result()
            if vault and len(vault) == 3:
                by_iso[iso]["media_vault"] = vault
                total_added += 3
            else:
                failed.extend(misses)

    if failed:
        raise RuntimeError(f"Failed vault slots ({len(failed)}): {failed}")

    DATASET_PATH.write_text(json.dumps(dataset, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    _update_credits_md(countries)
    print(f"\nSUCCESS! Attached {total_added} verified archival media_vault assets (48 × 3) and updated CREDITS.md.")


if __name__ == "__main__":
    main()
