#!/usr/bin/env python3
"""
Extract 3 keyframes (10%, 50%, 85%) from every .webm/.mp4 clip in
frontend/public/media/clips/ into .cache_tmp/clip_frames/ and build
contact sheets so each clip can be visually inspected strictly inside
the self-contained workspace.
"""
import json
from pathlib import Path
import cv2
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
CLIPS_DIR = ROOT / "frontend" / "public" / "media" / "clips"
OUT_DIR = ROOT / ".cache_tmp" / "clip_frames"
OUT_DIR.mkdir(parents=True, exist_ok=True)


def extract_all():
    clips = sorted(
        list(CLIPS_DIR.glob("*.webm")) + list(CLIPS_DIR.glob("*.mp4"))
    )
    report = []
    sheet_rows = []
    tile_w, tile_h = 384, 216

    for clip in clips:
        iso2 = clip.name.split("-", 1)[0].upper()
        cap = cv2.VideoCapture(str(clip))
        if not cap.isOpened():
            report.append({"file": clip.name, "iso2": iso2, "ok": False, "error": "open_failed"})
            continue

        frame_count = int(cap.get(cv2.CAP_PROP_FRAME_COUNT) or 0)
        fps = float(cap.get(cv2.CAP_PROP_FPS) or 25.0)
        w = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH) or 0)
        h = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT) or 0)
        duration = frame_count / fps if fps > 0 else 0.0

        # If frame_count unavailable, seek by timestamp
        fracs = [0.10, 0.50, 0.85]
        tiles = []
        saved_paths = []
        for frac in fracs:
            if frame_count > 10:
                cap.set(cv2.CAP_PROP_POS_FRAMES, int(frame_count * frac))
            elif duration > 0:
                cap.set(cv2.CAP_PROP_POS_MSEC, duration * frac * 1000.0)
            ok, frame = cap.read()
            if not ok or frame is None:
                # Fallback: grab first frame
                cap.set(cv2.CAP_PROP_POS_FRAMES, 0)
                ok, frame = cap.read()
            if ok and frame is not None:
                pct = int(frac * 100)
                fname = f"{iso2}_{pct}.jpg"
                fpath = OUT_DIR / fname
                resized = cv2.resize(frame, (tile_w, tile_h), interpolation=cv2.INTER_AREA)
                cv2.imwrite(str(fpath), resized, [int(cv2.IMWRITE_JPEG_QUALITY), 88])
                # Stamp label on contact sheet copy only
                labeled = resized.copy()
                cv2.rectangle(labeled, (0, 0), (150, 26), (0, 0, 0), -1)
                cv2.putText(
                    labeled, f"{iso2} @ {pct}%", (8, 19),
                    cv2.FONT_HERSHEY_SIMPLEX, 0.58, (255, 230, 140), 1, cv2.LINE_AA
                )
                tiles.append(labeled)
                saved_paths.append(str(fpath.relative_to(ROOT)))
            else:
                blank = np.zeros((tile_h, tile_w, 3), dtype=np.uint8)
                cv2.putText(blank, f"{iso2} ERR", (20, 110), cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0, 0, 255), 2)
                tiles.append(blank)

        cap.release()
        row = np.hstack(tiles)
        # Add side banner with filename
        banner = np.zeros((32, row.shape[1], 3), dtype=np.uint8)
        cv2.putText(
            banner, f"{clip.name}  ({w}x{h}, {duration:.1f}s, {clip.stat().st_size//1024}KB)",
            (10, 22), cv2.FONT_HERSHEY_SIMPLEX, 0.52, (240, 240, 240), 1, cv2.LINE_AA
        )
        sheet_rows.append((iso2, np.vstack([banner, row])))
        report.append({
            "file": clip.name,
            "iso2": iso2,
            "ok": len(saved_paths) == 3,
            "width": w,
            "height": h,
            "duration_s": round(duration, 2),
            "size_bytes": clip.stat().st_size,
            "frames": saved_paths,
        })

    # Write 4 contact sheets of 4 clips each for crisp visual inspection
    sheets = []
    for i in range(0, len(sheet_rows), 4):
        chunk = [r[1] for r in sheet_rows[i:i + 4]]
        sheet = np.vstack(chunk)
        sheet_path = OUT_DIR / f"clips_sheet_{i // 4 + 1}.jpg"
        cv2.imwrite(str(sheet_path), sheet, [int(cv2.IMWRITE_JPEG_QUALITY), 90])
        sheets.append(str(sheet_path.relative_to(ROOT)))

    audit_log = OUT_DIR / "clips_audit_raw.json"
    audit_log.write_text(json.dumps({"clips": report, "sheets": sheets}, indent=2), encoding="utf-8")
    print(f"Extracted {len(report)} clips into {len(sheets)} contact sheets:")
    for s in sheets:
        print(" ", s)
    for r in report:
        print(f"  {r['iso2']:2s} ok={r['ok']} {r.get('width')}x{r.get('height')} {r.get('duration_s')}s {r['file']}")


if __name__ == "__main__":
    extract_all()
