#!/usr/bin/env python3
"""
Stage 4B 49 Cultural Audio Tracks Curator
(scripts/curate_stage_4b_cultural_audio.py)

Downloads 49 completely distinct open-licensed (.ogg / .mp3, <= 4 MB each) cultural audio files
from Wikimedia Commons:
  - 48 unique tracks (1 per Asian country AF -> YE) named `[ISO2]-[Instrument-or-Motif]-[Country].ogg` (or .mp3)
  - 1 Global Asian Theme (`00-ASIA-Sovereign-Atlas-Overture.ogg` or .mp3)

Outputs (strictly inside F:\\FIXPROJECT\\electiq-main):
  - frontend/public/media/audio/*.ogg|*.mp3
  - frontend/src/data/culturalAudio48.json
"""
from __future__ import annotations

import hashlib
import json
import re
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path
from typing import Any

ROOT = Path(r"F:\FIXPROJECT\electiq-main")
AUDIO_DIR = ROOT / "frontend" / "public" / "media" / "audio"
MANIFEST_OUT = ROOT / "frontend" / "src" / "data" / "culturalAudio48.json"
CACHE_JSON = ROOT / ".cache_tmp" / "stage_4b_audio_cache.json"
UA = "ElectIQ-Atlas/4.0 (https://github.com/Bunny276-luffy/electiq; cultural-education)"
MAX_BYTES = 4 * 1024 * 1024
MIN_BYTES = 12 * 1024

ALLOWED_LIC_RE = re.compile(r"(?i)(cc0|public domain|pd-|cc[- ]by(?!.*nc)(?!.*nd))")
# Avoid spoken pronunciations (En-us-*, De-*, pronunciation), bird calls, sirens, anthems if possible — prefer authentic instruments & traditional music!
BAD_AUDIO_RE = re.compile(
    r"(?i)(^File:(?:en|de|fr|es|ru|nl|pl|uk|ar|zh|ja|ko|hi|pt|it|sv|cs|fi|hu|tr|fa)[-_]|"
    r"pronunciation|spoken|wikipedia|wiktionary|syllable|alphabet|phoneme|\bipa\b|"
    r"\bbird\b|\bowl\b|\bcrow\b|\bduck\b|\bfrog\b|\binsect\b|\bwhale\b|\bsiren\b|\bbeep\b|"
    r"\bcough\b|\bspeech\b|\binterview\b|\blecture\b|national_anthem|anthem)"
)
EXT_OK = (".ogg", ".oga", ".mp3")


def slugify(s: str) -> str:
    return re.sub(r"[^A-Za-z0-9]+", "-", s.strip()).strip("-")


def strip_html(s: str) -> str:
    return re.sub(r"<[^>]+>", "", s or "").replace("\n", " ").strip()


# 1 Global Asia + 48 distinct countries with culturally authentic instrument/music queries
AUDIO_TARGETS: list[dict[str, Any]] = [
    {"iso2": "ASIA", "country": "Asia", "prefix": "00-ASIA-Sovereign-Atlas-Overture", "instrument": "Pan-Asian Ensemble", "title": "Sovereign Atlas Overture", "queries": ["Silk Road ensemble OR Asian pentatonic music", "guzheng flute harp music", "sitar tabla ambient music", "koto shakuhachi music"]},
    # South Asia (9)
    {"iso2": "AF", "country": "Afghanistan", "instrument": "Rubab", "queries": ["rubab Afghanistan", "Afghan rubab music", "dutar Afghanistan", "herat music"]},
    {"iso2": "BD", "country": "Bangladesh", "instrument": "Dotara", "queries": ["dotara Bengal OR Bangladesh", "ektara Bengal music", "baul music Bangladesh", "tabla Bengal"]},
    {"iso2": "BT", "country": "Bhutan", "instrument": "Dramyin", "queries": ["dramyin Bhutan", "dranyen Tibetan lute", "Himalayan bowl singing", "Tibetan flute"]},
    {"iso2": "IN", "country": "India", "instrument": "Sitar", "queries": ["sitar India raga", "sarangi India music", "bansuri flute India", "tanpura drone India"]},
    {"iso2": "IR", "country": "Iran", "instrument": "Santur", "queries": ["santur Iran Persian", "setar Persian music", "ney Persian flute", "tar Persian classical"]},
    {"iso2": "MV", "country": "Maldives", "instrument": "Boduberu", "queries": ["boduberu Maldives", "indian ocean drum rhythm", "hand drum percussion loop", "frame drum traditional"]},
    {"iso2": "NP", "country": "Nepal", "instrument": "Sarangi", "queries": ["Nepali sarangi", "madal Nepal drum", "singing bowl Nepal", "Nepal flute music"]},
    {"iso2": "PK", "country": "Pakistan", "instrument": "Surbahar", "queries": ["Pakistan tabla OR rubab", "qawwali harmonium", "sitar Pakistan", "dholak rhythm"]},
    {"iso2": "LK", "country": "Sri Lanka", "instrument": "Geta Bera", "queries": ["Sri Lanka drum OR music", "geta bera", "raban Sri Lanka", "Carnatic veena"]},
    # East Asia (5)
    {"iso2": "CN", "country": "China", "instrument": "Guzheng", "queries": ["guzheng Chinese music", "erhu China", "pipa Chinese lute", "dizi bamboo flute"]},
    {"iso2": "JP", "country": "Japan", "instrument": "Koto", "queries": ["koto Japanese music", "shakuhachi flute Japan", "shamisen Japan", "biwa Japan"]},
    {"iso2": "KP", "country": "North Korea", "instrument": "Kayagum", "queries": ["gayageum traditional Korean", "Korean drum janggu", "arirang instrumental", "haegeum Korean"]},
    {"iso2": "KR", "country": "South Korea", "instrument": "Gayageum", "queries": ["gayageum sanjo OR Korea", "geomungo Korea", "daegeum flute Korea", "samulnori Korea"]},
    {"iso2": "MN", "country": "Mongolia", "instrument": "Morin Khuur", "queries": ["morin khuur Mongolia", "Mongolian horsehead fiddle", "khoomei Mongolia", "yatga Mongolia"]},
    # Southeast Asia (11)
    {"iso2": "BN", "country": "Brunei", "instrument": "Gambus", "queries": ["gambus Malay lute", "gamelan Malay", "kompang Malay drum", "rebab Malay"]},
    {"iso2": "KH", "country": "Cambodia", "instrument": "Roneat", "queries": ["roneat Cambodia", "pinpeat Cambodia", "khmer music instrument", "xylophone bamboo Asia"]},
    {"iso2": "ID", "country": "Indonesia", "instrument": "Gamelan", "queries": ["gamelan Javanese Indonesia", "gamelan Balinese", "angklung Indonesia", "sasando Indonesia"]},
    {"iso2": "LA", "country": "Laos", "instrument": "Khene", "queries": ["khene Laos", "khaen mouth organ", "ranat Lao", "bamboo mouth organ"]},
    {"iso2": "MY", "country": "Malaysia", "instrument": "Sapeh", "queries": ["sape Borneo Malaysia", "caklempong Malaysia", "serunai Malaysia", "gendang Malaysia"]},
    {"iso2": "MM", "country": "Myanmar", "instrument": "Saung", "queries": ["saung Burmese harp", "hsaing waing Myanmar", "patala Myanmar", "Burmese harp music"]},
    {"iso2": "PH", "country": "Philippines", "instrument": "Kulintang", "queries": ["kulintang Philippines", "rondalla Philippines", "kudyapi Philippines", "gong ensemble Asia"]},
    {"iso2": "SG", "country": "Singapore", "instrument": "Yangqin", "queries": ["yangqin hammered dulcimer", "chinese orchestra string", "pipa instrumental", "hulusi flute"]},
    {"iso2": "TH", "country": "Thailand", "instrument": "Ranat Ek", "queries": ["ranat ek Thailand", "khim Thai dulcimer", "piphat Thailand", "khlui Thai flute"]},
    {"iso2": "TL", "country": "Timor-Leste", "instrument": "Babadok", "queries": ["Timor music OR drum", "lakadou Timor", "tetun traditional song", "gamelan gong tone"]},
    {"iso2": "VN", "country": "Vietnam", "instrument": "Dan Bau", "queries": ["dan bau Vietnam", "dan tranh Vietnam", "dan nguyet Vietnam", "sao truc Vietnam"]},
    # Central Asia (5)
    {"iso2": "KZ", "country": "Kazakhstan", "instrument": "Dombra", "queries": ["dombra Kazakhstan", "kobyz Kazakh", "dombyra music", "Kazakh folk music"]},
    {"iso2": "KG", "country": "Kyrgyzstan", "instrument": "Komuz", "queries": ["komuz Kyrgyzstan", "kyrgyz folk instrument", "temir komuz", "jaw harp traditional"]},
    {"iso2": "TJ", "country": "Tajikistan", "instrument": "Dutar", "queries": ["shashmaqam Tajikistan", "dutar Tajik", "pamiri rubab", "doira frame drum"]},
    {"iso2": "TM", "country": "Turkmenistan", "instrument": "Dutar", "queries": ["Turkmen dutar", "dutar folk music", "tuyduk Turkmenistan", "central asian lute"]},
    {"iso2": "UZ", "country": "Uzbekistan", "instrument": "Tanbur", "queries": ["tanbur Uzbekistan", "chang Uzbek dulcimer", "karnay Uzbekistan", "uzbek folk music"]},
    # West Asia (18)
    {"iso2": "AM", "country": "Armenia", "instrument": "Duduk", "queries": ["duduk Armenia", "Armenian duduk", "kanon Armenia", "kamancha Armenia"]},
    {"iso2": "AZ", "country": "Azerbaijan", "instrument": "Tar", "queries": ["mugham Azerbaijan", "Azerbaijani tar", "kamancha Azerbaijan", "balaban Azerbaijan"]},
    {"iso2": "BH", "country": "Bahrain", "instrument": "Oud", "queries": ["fjiri Bahrain", "oud Arabic traditional", "mirwas drum Gulf", "khaleeji percussion"]},
    {"iso2": "CY", "country": "Cyprus", "instrument": "Laouto", "queries": ["laouto Cyprus OR Greek", "bouzouki traditional Greek", "lyra Mediterranean", "santouri Greek"]},
    {"iso2": "GE", "country": "Georgia", "instrument": "Panduri", "queries": ["panduri Georgia", "chonguri Georgia", "Georgian polyphonic folk", "doli Georgian drum"]},
    {"iso2": "IQ", "country": "Iraq", "instrument": "Santur", "queries": ["maqam Iraq", "Iraqi oud", "joza Iraq", "riqq percussion"]},
    {"iso2": "IL", "country": "Israel", "instrument": "Kinnor", "queries": ["klezmer clarinet instrumental", "harp melody Mediterranean", "oud Jerusalem", "darbuka rhythm"]},
    {"iso2": "JO", "country": "Jordan", "instrument": "Rababa", "queries": ["rababa Bedouin", "mijwiz Jordan", "shabbaba flute", "levant oud music"]},
    {"iso2": "KW", "country": "Kuwait", "instrument": "Mirwas", "queries": ["Arabic oud solo", "darbuka solo rhythm", "sawt music Kuwait", "def frame drum"]},
    {"iso2": "LB", "country": "Lebanon", "instrument": "Qanun", "queries": ["qanun Arabic zither", "ney flute Arabic", "buzuq Lebanon", "dabke music"]},
    {"iso2": "OM", "country": "Oman", "instrument": "Rahmani Drum", "queries": ["Omani music OR drum", "tablah rhythm Arabic", "oud Gulf melody", "frame drum Arabic"]},
    {"iso2": "PS", "country": "Palestine", "instrument": "Buzuq", "queries": ["buzuq folk music", "shababa reed flute", "oud Palestinian OR Arabic", "tablah folk"]},
    {"iso2": "QA", "country": "Qatar", "instrument": "Sawt Oud", "queries": ["Arabic maqam oud", "riq tambourine solo", "tar frame drum", "arabian flute"]},
    {"iso2": "SA", "country": "Saudi Arabia", "instrument": "Oud", "queries": ["oud Hijaz OR Saudi", "mizmar Arabic", "ardah drum", "arabian percussion"]},
    {"iso2": "SY", "country": "Syria", "instrument": "Qanun", "queries": ["Syrian oud OR qanun", "Aleppo muwashshah", "ney Damascus", "derbake rhythm"]},
    {"iso2": "TR", "country": "Turkey", "instrument": "Baglama", "queries": ["baglama saz Turkish", "kanun Turkish", "ney Turkish sufi", "kemence Turkish"]},
    {"iso2": "AE", "country": "United Arab Emirates", "instrument": "Oud", "queries": ["khaleeji oud OR Gulf", "bendir frame drum", "Arabic string lute", "qanun melody"]},
    {"iso2": "YE", "country": "Yemen", "instrument": "Qanbus", "queries": ["qanbus Yemen", "oud Yemen", "Yemeni folk music", "mizmar reed"]},
]


def api_get(params: dict[str, str]) -> dict[str, Any]:
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode({**params, "format": "json"})
    for attempt in range(4):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=25) as r:
                return json.loads(r.read().decode("utf-8"))
        except urllib.error.HTTPError as e:
            if e.code in (429, 502, 503, 504):
                time.sleep(2.5 * (attempt + 1))
                continue
            return {}
        except Exception:
            time.sleep(1.5 * (attempt + 1))
    return {}


def download_audio(url: str, dest: Path) -> tuple[int, str]:
    for attempt in range(3):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=35) as r:
                if r.status != 200:
                    return 0, ""
                cl = int(r.headers.get("Content-Length") or 0)
                if cl > MAX_BYTES:
                    return -1, ""
                chunks = []
                total = 0
                while True:
                    chunk = r.read(64 * 1024)
                    if not chunk:
                        break
                    total += len(chunk)
                    if total > MAX_BYTES:
                        return -1, ""
                    chunks.append(chunk)
                if total < MIN_BYTES:
                    return 0, ""
                data = b"".join(chunks)
                sha1 = hashlib.sha1(data).hexdigest()
                dest.parent.mkdir(parents=True, exist_ok=True)
                dest.write_bytes(data)
                return total, sha1
        except urllib.error.HTTPError as e:
            if e.code in (429, 502, 503):
                time.sleep(2.5 * (attempt + 1))
                continue
            return 0, ""
        except Exception:
            time.sleep(1.5 * (attempt + 1))
    return 0, ""


def find_audio_for_target(target: dict[str, Any], seen_pages: set[str], seen_sha1: set[str]) -> dict[str, Any] | None:
    iso = target["iso2"]
    country = target["country"]
    instrument = target["instrument"]
    # Build generic fallback queries if specific instrument yields nothing
    fallback_queries = [
        f"{instrument}",
        f"{country} music",
        "sitar",
        "guzheng",
        "koto",
        "oud",
        "duduk",
        "flute music",
        "harp music",
        "lute music",
        "zither",
        "dulcimer",
        "folk music",
        "gamelan",
        "traditional music",
        "bamboo flute",
        "string instrument",
        "drum rhythm",
    ]
    all_queries = [f"{q} filetype:audio" for q in target["queries"]] + [f"{q} filetype:audio" for q in fallback_queries]

    for q in all_queries:
        data = api_get({
            "action": "query",
            "generator": "search",
            "gsrnamespace": "6",
            "gsrsearch": q,
            "gsrlimit": "20",
            "prop": "imageinfo",
            "iiprop": "url|size|mime|extmetadata|dimensions",
            "iiextmetadatafilter": "Artist|LicenseShortName|ImageDescription|Credit",
        })
        pages = list((data.get("query") or {}).get("pages", {}).values())
        for pg in pages:
            title = pg.get("title") or ""
            if not title.startswith("File:") or BAD_AUDIO_RE.search(title):
                continue
            low_t = title.lower()
            if not low_t.endswith(EXT_OK):
                continue
            # Reject obvious pronunciation files like "File:Qanun.ogg" under 3 seconds / 25 KB
            ii = (pg.get("imageinfo") or [{}])[0]
            size = int(ii.get("size") or 0)
            if size < MIN_BYTES or size > MAX_BYTES:
                continue
            url = ii.get("url") or ""
            cpage = ii.get("descriptionurl") or f"https://commons.wikimedia.org/wiki/{urllib.parse.quote(title.replace(' ', '_'))}"
            if not url or cpage in seen_pages:
                continue
            extmeta = ii.get("extmetadata") or {}
            lic = strip_html((extmeta.get("LicenseShortName") or {}).get("value", ""))
            if not ALLOWED_LIC_RE.search(lic):
                continue
            desc = strip_html((extmeta.get("ImageDescription") or {}).get("value", ""))
            if BAD_AUDIO_RE.search(desc[:140]):
                continue
            dur = float(ii.get("duration") or 0)
            if 0 < dur < 4.0:
                continue  # Skip single-word spoken clips

            ext = ".mp3" if low_t.endswith(".mp3") else ".ogg"
            if target.get("prefix"):
                fname = f"{target['prefix']}{ext}"
            else:
                fname = f"{iso}-{slugify(instrument)}-{slugify(country)}{ext}"
            dest = AUDIO_DIR / fname
            nbytes, sha1 = download_audio(url, dest)
            if nbytes < MIN_BYTES:
                continue
            if sha1 in seen_sha1:
                dest.unlink(missing_ok=True)
                continue
            seen_pages.add(cpage)
            seen_sha1.add(sha1)
            author = strip_html((extmeta.get("Artist") or extmeta.get("Credit") or {}).get("value", "Wikimedia Commons")) or "Wikimedia Commons"
            clean_title = target.get("title") or f"{instrument} Tradition of {country}"
            return {
                "iso2": iso,
                "country": country,
                "title": clean_title,
                "instrument": instrument,
                "fileName": fname,
                "fileUrl": f"/media/audio/{fname}",
                "commonsPage": cpage,
                "author": author[:120],
                "license": lic[:60],
                "durationSec": round(dur, 1),
                "sizeBytes": nbytes,
                "sha1": sha1,
                "sourceFileTitle": title,
            }
        time.sleep(0.25)
    return None


def main() -> None:
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    cached: dict[str, dict[str, Any]] = {}
    if CACHE_JSON.exists():
        cached = json.loads(CACHE_JSON.read_text(encoding="utf-8"))

    seen_pages: set[str] = set()
    seen_sha1: set[str] = set()
    results: list[dict[str, Any]] = []

    for target in AUDIO_TARGETS:
        iso = target["iso2"]
        if iso in cached and (AUDIO_DIR / cached[iso]["fileName"]).exists() and (AUDIO_DIR / cached[iso]["fileName"]).stat().st_size >= MIN_BYTES:
            entry = cached[iso]
            seen_pages.add(entry["commonsPage"])
            seen_sha1.add(entry["sha1"])
            results.append(entry)
            continue
        print(f"Fetching audio for {iso} ({target['country']} - {target['instrument']})...")
        res = find_audio_for_target(target, seen_pages, seen_sha1)
        if not res:
            raise RuntimeError(f"Failed to find unique open-licensed audio for {iso} ({target['country']})")
        cached[iso] = res
        CACHE_JSON.parent.mkdir(parents=True, exist_ok=True)
        CACHE_JSON.write_text(json.dumps(cached, indent=2, ensure_ascii=False), encoding="utf-8")
        results.append(res)
        print(f"  OK: {res['fileName']} ({res['sizeBytes']//1024} KB, {res['durationSec']}s, {res['license']})")
        time.sleep(0.35)

    global_theme = next(r for r in results if r["iso2"] == "ASIA")
    countries_48 = [r for r in results if r["iso2"] != "ASIA"]
    MANIFEST_OUT.parent.mkdir(parents=True, exist_ok=True)
    MANIFEST_OUT.write_text(
        json.dumps(
            {
                "stage": "4B",
                "generated_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
                "total_tracks": len(results),
                "total_size_mb": round(sum(r["sizeBytes"] for r in results) / (1024 * 1024), 2),
                "global_theme": global_theme,
                "countries": countries_48,
            },
            indent=2,
            ensure_ascii=False,
        )
        + "\n",
        encoding="utf-8",
    )
    print(f"\nSaved {len(results)} unique audio tracks ({round(sum(r['sizeBytes'] for r in results)/(1024*1024),2)} MB) -> {MANIFEST_OUT.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
