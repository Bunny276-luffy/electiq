import type { Position } from 'geojson'
import { ASIA_GEO } from '../data/asiaGeoData'

interface BBoxRing {
  iso2: string
  minLon: number
  maxLon: number
  minLat: number
  maxLat: number
  ring: Position[]
}

let cachedRings: BBoxRing[] | null = null

function getRings(): BBoxRing[] {
  if (cachedRings) return cachedRings
  const out: BBoxRing[] = []
  const push = (iso2: string, ring: Position[]) => {
    if (ring.length < 3) return
    let minLon = Infinity
    let maxLon = -Infinity
    let minLat = Infinity
    let maxLat = -Infinity
    for (const [lon, lat] of ring) {
      if (lon < minLon) minLon = lon
      if (lon > maxLon) maxLon = lon
      if (lat < minLat) minLat = lat
      if (lat > maxLat) maxLat = lat
    }
    out.push({ iso2, minLon, maxLon, minLat, maxLat, ring })
  }
  for (const f of ASIA_GEO.features) {
    const iso2 = (f.properties as { iso2?: string })?.iso2
    const g = f.geometry
    if (!iso2 || !g) continue
    if (g.type === 'Polygon') {
      if (g.coordinates[0]) push(iso2, g.coordinates[0])
    } else if (g.type === 'MultiPolygon') {
      for (const poly of g.coordinates) {
        if (poly[0]) push(iso2, poly[0])
      }
    }
  }
  cachedRings = out
  return out
}

function pointInRing(lon: number, lat: number, ring: Position[]): boolean {
  let inside = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i][0]
    const yi = ring[i][1]
    const xj = ring[j][0]
    const yj = ring[j][1]
    const intersect = yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / ((yj - yi) || 1e-12) + xi
    if (intersect) inside = !inside
  }
  return inside
}

/**
 * NaN-safe spherical point-in-polygon lookup over Natural Earth 50m Asia borders.
 * Returns matching ISO2 country code or null if cursor is over ocean/non-Asian land.
 */
export function findAsiaCountryAtLatLon(lat: number, lon: number): string | null {
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null
  const rings = getRings()
  for (let i = 0; i < rings.length; i++) {
    const b = rings[i]
    if (lon < b.minLon || lon > b.maxLon || lat < b.minLat || lat > b.maxLat) continue
    if (pointInRing(lon, lat, b.ring)) return b.iso2
  }
  return null
}

/**
 * Converts a local sphere unit vector (matching latLonToVec3) back to clamped (lat, lon).
 */
export function localUnitVecToLatLon(x: number, y: number, z: number): { lat: number; lon: number } | null {
  const mag = Math.hypot(x, y, z)
  if (!Number.isFinite(mag) || mag < 1e-6) return null
  const ny = Math.max(-1, Math.min(1, y / mag))
  const lat = (Math.asin(ny) * 180) / Math.PI
  let theta = Math.atan2(z / mag, -x / mag)
  if (theta < 0) theta += Math.PI * 2
  const lon = (theta * 180) / Math.PI - 180
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null
  return { lat, lon }
}
