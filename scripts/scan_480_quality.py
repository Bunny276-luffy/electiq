#!/usr/bin/env python3
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
data = json.loads((ROOT / ".cache_tmp" / "all_480_audit.json").read_text(encoding="utf-8"))
rows = data["all"]
upload_rows = [r for r in rows if "upload.wikimedia.org" in r["url"]]
huge_rows = [r for r in rows if r.get("bytes", 0) > 2_000_000]
print(f"total={len(rows)} upload.wikimedia.org={len(upload_rows)} >2MB={len(huge_rows)}")

bad_re = re.compile(
    r"(?i)(dvids|military|army|navy|air[_ ]?force|soldier|action_in_|110822-f|\d{6}-[fnam]-\w+|"
    r"crowd|people|tourist|festival|parade|protest|demonstration|umbrella|night_crowd|"
    r"market_crowd|pilgrim|worship|prayer|praying|traffic|parking|indoor|interior|selfie|"
    r"wedding|concert|lecture|talk_at|sign_language|painting|honey_hunting|tourists)"
)
hits = [r for r in rows if bad_re.search(r["url"] + " " + r["title"])]
print(f"\nSUSPICIOUS_URL_OR_TITLE={len(hits)}:")
for h in hits:
    fname = h["url"].rsplit("/", 1)[-1]
    print(f"  {h['iso2']} {h['slot']:9s} | {h['title'][:46]:46s} | {fname[:70]}")

print("\nTOP 15 LARGEST FILES:")
for r in sorted(rows, key=lambda x: -x.get("bytes", 0))[:15]:
    fname = r["url"].rsplit("/", 1)[-1]
    print(f"  {r['iso2']} {r['slot']:9s} {r.get('bytes',0)//1024:5d}KB {r.get('actual_w')}x{r.get('actual_h')} {fname[:60]}")

print("\nUZ / ID / SA / QA / KR / TR SLOTS:")
for r in rows:
    if r["iso2"] in ("UZ", "ID", "SA", "QA", "KR", "TR"):
        fname = r["url"].rsplit("/", 1)[-1]
        print(f"  {r['iso2']} {r['slot']:9s} {r.get('bytes',0)//1024:4d}KB {r.get('actual_w')}x{r.get('actual_h')} | {r['title'][:42]:42s} | {fname[:52]}")
