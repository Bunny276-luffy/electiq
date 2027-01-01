#!/usr/bin/env python3
import json
import re
from pathlib import Path
from urllib.parse import quote
import httpx

ROOT = Path(__file__).resolve().parent.parent
ds_path = ROOT / "frontend/src/data/asia_electoral_commissions.json"
ch_path = ROOT / "data/raw/image_http_checks.json"
cr_path = ROOT / "CREDITS.md"

data = json.loads(ds_path.read_text(encoding="utf-8"))
checks = json.loads(ch_path.read_text(encoding="utf-8"))
by_iso = {c["iso2"]: c for c in data["countries"]}
used = {c["images"]["landmark"]["url"] for c in data["countries"]} | {c["specialty"]["photo_url"] for c in data["countries"]}
for c in data["countries"]:
    for k in ("media_vault", "extra_gallery"):
        for x in c.get(k, []):
            used.add(x["url"])

picks = [
    ("UZ", "media_vault", 0, ["Registan Samarkand architecture", "Samarkand Registan panorama", "Ulugh Beg Madrasa"]),
    ("AF", "extra_gallery", 3, ["Buddhas of Bamiyan niche", "Bamyan valley cliff", "Bamiyan cliff Afghanistan"]),
    ("BD", "extra_gallery", 1, ["Sundarbans forest Bangladesh", "Sundarbans river", "Mangrove forest Bangladesh"]),
    ("BH", "extra_gallery", 3, ["Manama Bahrain skyline", "Bahrain World Trade Center", "Al Fateh Mosque Bahrain"]),
    ("NP", "extra_gallery", 3, ["Bhaktapur Durbar Square", "Patan Durbar Square", "Swayambhunath stupa"]),
]
bad = re.compile(r"(?i)(child|kid|people|crowd|portrait|festival|registan_02|dvids|military|army|navy|160928-m|110822-f|bisket|honey|soldiers|tourists)")
h = {"User-Agent": "ElectIQ-Atlas-Healer/2.2 (civic-education)"}
lines = []

with httpx.Client(headers=h, follow_redirects=True, timeout=20.0) as cl:
    for iso, arr, idx, qs in picks:
        done = False
        for q in qs:
            if done:
                break
            r = cl.get(
                "https://commons.wikimedia.org/w/api.php",
                params={
                    "action": "query",
                    "format": "json",
                    "generator": "search",
                    "gsrnamespace": "6",
                    "gsrlimit": "30",
                    "gsrsearch": q + " filetype:bitmap",
                    "prop": "imageinfo",
                    "iiprop": "url|size|mime|extmetadata",
                    "iiurlwidth": "1920",
                },
            )
            if r.status_code != 200:
                continue
            pages = list(((r.json().get("query") or {}).get("pages") or {}).values())
            for p in pages:
                t = p.get("title", "")
                if bad.search(t):
                    continue
                ii = (p.get("imageinfo") or [{}])[0]
                if ii.get("mime") not in ("image/jpeg", "image/webp"):
                    continue
                w, hh = ii.get("width", 0), ii.get("height", 0)
                if w < 1920 or hh < 1080:
                    continue
                ar = w / max(1, hh)
                if not (1.35 <= ar <= 2.15):
                    continue
                u = (ii.get("thumburl") or ii.get("url") or "").replace(
                    "upload.wikimedia.org/wikipedia/commons/thumb/",
                    "thumb.wikimedia.org/wikipedia/commons/thumb/",
                )
                if not u or u in used or "thumb.wikimedia.org" not in u:
                    continue
                try:
                    hr = cl.head(u)
                    if hr.status_code != 200:
                        continue
                except Exception:
                    continue
                ext = ii.get("extmetadata") or {}
                auth = re.sub(r"<[^>]+>", "", (ext.get("Artist") or {}).get("value", "Wikimedia Commons")).strip()[:70] or "Wikimedia Commons"
                lic = (ext.get("LicenseShortName") or {}).get("value", "CC BY-SA 4.0")
                if not re.search(r"(?i)(cc|public domain)", lic):
                    continue
                cp = ii.get("descriptionurl") or ("https://commons.wikimedia.org/wiki/" + quote(t.replace(" ", "_")))
                tgt = by_iso[iso][arr][idx]
                ht = max(1080, int(round(1920 / ar)))
                tgt.update({"url": u, "width": 1920, "height": ht, "author": auth, "license": lic, "commons_page": cp, "http_status": 200})
                checks["checks"][u] = {"status_code": 200, "width": 1920, "height": ht}
                used.add(u)
                lines.append(f"| {iso} | {arr}[{idx}] (healed v3) | {auth} | {lic} | [Commons]({cp}) |")
                print(f"OK {iso} {arr}[{idx}] -> {t}")
                done = True
                break
        if not done:
            print(f"MISS {iso} {arr}[{idx}]")

ds_path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
ch_path.write_text(json.dumps(checks, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
if lines:
    cr_path.write_text(cr_path.read_text(encoding="utf-8").rstrip() + "\n" + "\n".join(lines) + "\n", encoding="utf-8")
