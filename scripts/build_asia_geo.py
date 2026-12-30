"""Build a compact Natural Earth 50m Asia GeoJSON bundle from world-atlas.

Outputs:
  - F:/FIXPROJECT/electiq-main/frontend/src/data/asia_geo.json
  - data/asia_geo.json (cache copy if accessible)

Every one of the 48 sovereign Asian states in asia_electoral_commissions.json
is mapped by ISO-3166 numeric code to its Natural Earth 50m geometry.
"""

from __future__ import annotations

import json
import math
import os
from pathlib import Path
from typing import Any

ROOT = Path(r"F:\FIXPROJECT\electiq-main")
WORLD_50M = ROOT / "frontend" / "node_modules" / "world-atlas" / "countries-50m.json"
DATASET = ROOT / "frontend" / "src" / "data" / "asia_electoral_commissions.json"
OUT_FRONTEND = ROOT / "frontend" / "src" / "data" / "asia_geo.json"
OUT_CACHE = Path(__file__).resolve().parents[1] / "data" / "asia_geo.json"

ISO2_TO_NUMERIC: dict[str, str] = {
    "AF": "004",
    "AM": "051",
    "AZ": "031",
    "BH": "048",
    "BD": "050",
    "BT": "064",
    "BN": "096",
    "KH": "116",
    "CN": "156",
    "CY": "196",
    "GE": "268",
    "IN": "356",
    "ID": "360",
    "IR": "364",
    "IQ": "368",
    "IL": "376",
    "JP": "392",
    "JO": "400",
    "KZ": "398",
    "KP": "408",
    "KR": "410",
    "KW": "414",
    "KG": "417",
    "LA": "418",
    "LB": "422",
    "MY": "458",
    "MV": "462",
    "MN": "496",
    "MM": "104",
    "NP": "524",
    "OM": "512",
    "PK": "586",
    "PS": "275",
    "PH": "608",
    "QA": "634",
    "SA": "682",
    "SG": "702",
    "LK": "144",
    "SY": "760",
    "TJ": "762",
    "TH": "764",
    "TL": "626",
    "TR": "792",
    "TM": "795",
    "AE": "784",
    "UZ": "860",
    "VN": "704",
    "YE": "887",
}

MICRO_STATES = {"SG", "BH", "MV", "BN", "CY", "QA", "KW", "LB", "TL", "PS", "IL", "AM"}


def decode_arcs(topo: dict[str, Any]) -> list[list[list[float]]]:
    transform = topo.get("transform")
    raw_arcs = topo["arcs"]
    decoded: list[list[list[float]]] = []
    for arc in raw_arcs:
        x = 0.0
        y = 0.0
        pts: list[list[float]] = []
        for dx, dy in arc:
            x += dx
            y += dy
            if transform:
                sx, sy = transform["scale"]
                tx, ty = transform["translate"]
                lon = x * sx + tx
                lat = y * sy + ty
            else:
                lon, lat = x, y
            pts.append([round(lon, 3), round(lat, 3)])
        decoded.append(pts)
    return decoded


def ring_from_arc_indices(arcs: list[list[list[float]]], indices: list[int]) -> list[list[float]]:
    coords: list[list[float]] = []
    for idx in indices:
        if idx >= 0:
            seg = arcs[idx]
        else:
            seg = list(reversed(arcs[~idx]))
        if coords:
            coords.extend(seg[1:])
        else:
            coords.extend(seg)
    return coords


def perp_dist(pt: list[float], start: list[float], end: list[float]) -> float:
    x, y = pt
    x1, y1 = start
    x2, y2 = end
    dx = x2 - x1
    dy = y2 - y1
    if dx == 0.0 and dy == 0.0:
        return math.hypot(x - x1, y - y1)
    t = ((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy)
    t = max(0.0, min(1.0, t))
    return math.hypot(x - (x1 + t * dx), y - (y1 + t * dy))


def simplify_rdp(pts: list[list[float]], eps: float) -> list[list[float]]:
    if len(pts) <= 4 or eps <= 0:
        return pts
    # iterative RDP to avoid recursion limit on complex coastlines
    keep = [False] * len(pts)
    keep[0] = True
    keep[-1] = True
    stack = [(0, len(pts) - 1)]
    while stack:
        a, b = stack.pop()
        if b - a <= 1:
            continue
        max_d = -1.0
        idx = a
        pa, pb = pts[a], pts[b]
        for i in range(a + 1, b):
            d = perp_dist(pts[i], pa, pb)
            if d > max_d:
                max_d = d
                idx = i
        if max_d > eps:
            keep[idx] = True
            stack.append((a, idx))
            stack.append((idx, b))
    out = [p for p, k in zip(pts, keep) if k]
    if len(out) >= 4:
        return out
    return pts


def ring_area_deg2(ring: list[list[float]]) -> float:
    s = 0.0
    n = len(ring)
    for i in range(n - 1):
        s += ring[i][0] * ring[i + 1][1] - ring[i + 1][0] * ring[i][1]
    return abs(s) * 0.5


def simplify_ring(ring: list[list[float]], eps: float) -> list[list[float]]:
    if len(ring) <= 6:
        return [[round(p[0], 2), round(p[1], 2)] for p in ring]
    closed = ring[0] == ring[-1]
    base = ring[:-1] if closed else ring
    simp = simplify_rdp(base, eps)
    if closed and simp[0] != simp[-1]:
        simp.append(simp[0])
    if len(simp) < 4:
        simp = ring
    return [[round(p[0], 2), round(p[1], 2)] for p in simp]


def clip_lon_to_asia_view(lon: float) -> float:
    # Keep Indonesia/Asia east of 180 wrapping cleanly only if needed (e.g., Russia not in 48)
    return lon


def main() -> None:
    topo = json.loads(WORLD_50M.read_text(encoding="utf-8"))
    dataset = json.loads(DATASET.read_text(encoding="utf-8"))
    countries = dataset["countries"]
    assert len(countries) == 48, f"Expected 48 countries, got {len(countries)}"

    decoded_arcs = decode_arcs(topo)
    geom_by_id: dict[str, dict[str, Any]] = {}
    for g in topo["objects"]["countries"]["geometries"]:
        gid = g.get("id")
        if gid is not None:
            geom_by_id[str(gid).zfill(3)] = g

    features: list[dict[str, Any]] = []
    missing: list[str] = []

    for c in countries:
        iso2 = c["iso2"]
        num = ISO2_TO_NUMERIC[iso2]
        g = geom_by_id.get(num)
        if not g:
            missing.append(f"{iso2} ({num})")
            continue

        # Larger tolerance for huge countries, fine detail for micro-states/archipelagos
        if iso2 in MICRO_STATES:
            eps = 0.02
            min_area = 0.0
        elif iso2 in {"ID", "PH", "JP", "MY", "LK", "KR", "KP", "VN", "TH", "MM"}:
            eps = 0.09
            min_area = 0.04
        else:
            eps = 0.12
            min_area = 0.06

        gtype = g["type"]
        polys: list[list[list[list[float]]]] = []
        if gtype == "Polygon":
            rings = [ring_from_arc_indices(decoded_arcs, r) for r in g["arcs"]]
            out_rings = [simplify_ring(r, eps) for r in rings]
            polys.append(out_rings)
        elif gtype == "MultiPolygon":
            raw_polys = [
                [ring_from_arc_indices(decoded_arcs, r) for r in poly]
                for poly in g["arcs"]
            ]
            # Always keep the largest polygon even if small
            raw_polys.sort(key=lambda p: ring_area_deg2(p[0]), reverse=True)
            for idx, rings in enumerate(raw_polys):
                area = ring_area_deg2(rings[0])
                if idx == 0 or area >= min_area:
                    # Also keep secondary island chains clean
                    out_rings = [simplify_ring(r, eps) for r in rings]
                    polys.append(out_rings)

        # Compute rough visual bbox & largest-polygon centroid
        largest = polys[0][0]
        lons = [p[0] for p in largest]
        lats = [p[1] for p in largest]
        cx = round(sum(lons) / len(lons), 2)
        cy = round(sum(lats) / len(lats), 2)

        features.append(
            {
                "type": "Feature",
                "id": iso2,
                "properties": {
                    "iso2": iso2,
                    "name": c["name"],
                    "subregion": c["subregion"],
                    "emb_model": c["emb"]["emb_model"],
                    "is_micro": iso2 in MICRO_STATES,
                    "centroid": [cx, cy],
                },
                "geometry": (
                    {"type": "Polygon", "coordinates": polys[0]}
                    if len(polys) == 1
                    else {"type": "MultiPolygon", "coordinates": polys}
                ),
            }
        )

    assert not missing, f"Missing 50m polygons: {missing}"

    bundle = {
        "type": "FeatureCollection",
        "metadata": {
            "source": "Natural Earth 50m (world-atlas/countries-50m.json)",
            "count": len(features),
            "micro_states": sorted(MICRO_STATES),
            "bounds": {"lon_min": 24, "lon_max": 148, "lat_min": -12, "lat_max": 56},
        },
        "features": features,
    }

    text = json.dumps(bundle, separators=(",", ":"), ensure_ascii=False)
    OUT_FRONTEND.write_text(text, encoding="utf-8")
    size_kb = len(text.encode("utf-8")) / 1024
    print(f"Wrote {OUT_FRONTEND} ({len(features)} features, {size_kb:.1f} KB)")

    try:
        OUT_CACHE.parent.mkdir(parents=True, exist_ok=True)
        OUT_CACHE.write_text(text, encoding="utf-8")
        print(f"Cached {OUT_CACHE}")
    except PermissionError as exc:
        print(f"Skipped data/ cache (sandbox): {exc}")


if __name__ == "__main__":
    main()
