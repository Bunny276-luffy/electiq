import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { ASIA_GEO, MICRO_STATE_ISOS } from '../data/asiaGeoData'
import { interpolatePolygons, resamplePolygonPoints } from '../utils/pathMorph'
import type { CountryRecord } from '../types/electiq'

interface CountryBorderDrawProps {
  country: CountryRecord
  animate: boolean
  inkColor?: string
  secondaryColor?: string
  size?: 'badge' | 'plate'
}

/**
 * High-craft National Geographic / NYT-style cartographic map plate drawn from
 * Natural Earth 50m asia_geo.json: crisp 1px coastline stroke, delicate diagonal
 * hatch fill pattern, typographic degree ticks, minimal square capital marker,
 * and smooth stroke-draw animation. Zero radar bullseyes or neon blur!
 */
export function CountryBorderDraw({
  country,
  animate,
  inkColor = 'var(--country-primary)',
  size = 'plate',
}: CountryBorderDrawProps) {
  const carto = useMemo(() => {
    const feat = ASIA_GEO.features.find((f) => f.id === country.iso2)
    if (!feat) return null

    const geom = feat.geometry
    const polys =
      geom.type === 'Polygon'
        ? [geom.coordinates]
        : geom.type === 'MultiPolygon'
          ? geom.coordinates
          : []

    const pts: Array<[number, number]> = []
    for (const poly of polys) {
      for (const ring of poly) {
        for (const p of ring) pts.push([p[0], p[1]])
      }
    }
    if (pts.length === 0) return null

    const lons = pts.map((p) => p[0])
    const lats = pts.map((p) => p[1])
    const minLon = Math.min(...lons)
    const maxLon = Math.max(...lons)
    const minLat = Math.min(...lats)
    const maxLat = Math.max(...lats)
    const spanLon = Math.max(0.25, maxLon - minLon)
    const spanLat = Math.max(0.25, maxLat - minLat)

    const W = 360
    const H = 290
    const padX = 48
    const padY = 40
    const scale = Math.min((W - padX * 2) / spanLon, (H - padY * 2) / spanLat)
    const offX = (W - spanLon * scale) / 2
    const offY = (H - spanLat * scale) / 2

    const proj = (lon: number, lat: number) => [
      offX + (lon - minLon) * scale,
      offY + (maxLat - lat) * scale,
    ]

    const segs: string[] = []
    let primaryRingProj: Array<[number, number]> = []
    for (const poly of polys) {
      for (const ring of poly) {
        const projected = ring.map(([lon, lat]) => proj(lon, lat) as [number, number])
        if (projected.length > primaryRingProj.length) {
          primaryRingProj = projected
        }
        segs.push(
          projected
            .map(([x, y], idx) => `${idx === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`)
            .join('') + 'Z'
        )
      }
    }

    // Resampled primary silhouette for pure-TS cartographic lift-off morph
    const targetSamples = resamplePolygonPoints(primaryRingProj, 72)
    const frameCorners: Array<[number, number]> = [
      [W * 0.25, H * 0.22],
      [W * 0.75, H * 0.22],
      [W * 0.75, H * 0.78],
      [W * 0.25, H * 0.78],
    ]
    const frameSamples = resamplePolygonPoints(frameCorners, 72)

    const cc = country.capital_coords
    const pinPt = cc
      ? (() => {
          const [px, py] = proj(cc.lon, cc.lat)
          return {
            x: Math.max(padX, Math.min(W - padX, px)),
            y: Math.max(padY, Math.min(H - padY, py)),
          }
        })()
      : null

    const midLon = ((minLon + maxLon) / 2).toFixed(1)
    const midLat = ((minLat + maxLat) / 2).toFixed(1)

    return {
      W,
      H,
      padX,
      padY,
      d: segs.join(' '),
      targetSamples,
      frameSamples,
      pin: pinPt,
      isMicro: MICRO_STATE_ISOS.has(country.iso2) || (spanLon < 1.2 && spanLat < 1.2),
      ticks: {
        north: `${maxLat.toFixed(1)}°N`,
        south: `${Math.abs(minLat).toFixed(1)}°${minLat >= 0 ? 'N' : 'S'}`,
        west: `${minLon.toFixed(1)}°E`,
        east: `${maxLon.toFixed(1)}°E`,
        midLat,
        midLon,
      },
    }
  }, [country.iso2, country.capital_coords])

  const [morphT, setMorphT] = useState(animate ? 0 : 1)
  useEffect(() => {
    if (!animate || !carto) {
      setMorphT(1)
      return
    }
    let raf = 0
    let start = 0
    const dur = 680
    const tick = (now: number) => {
      if (!start) start = now
      const p = Math.min(1, (now - start) / dur)
      const eased = 1 - (1 - p) ** 3
      setMorphT(eased)
      if (p < 1) raf = window.requestAnimationFrame(tick)
    }
    raf = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(raf)
  }, [animate, country.iso2, carto])

  if (!carto) return null

  const patternId = `carto-hatch-${country.iso2}`
  const isPlate = size === 'plate'
  const { W, H, d, targetSamples, frameSamples, pin, isMicro, ticks } = carto
  const morphedD =
    morphT < 0.99 && targetSamples.length > 0
      ? interpolatePolygons(frameSamples, targetSamples, morphT)
      : d

  return (
    <figure className="carto-plate" aria-label={`Cartographic silhouette of ${country.name}`}>
      <svg viewBox={`0 0 ${W} ${H}`} className="carto-plate-svg" role="img" aria-label={`${country.name} territory map`}>
        <defs>
          <pattern
            id={patternId}
            width="6"
            height="6"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <line x1="0" y1="0" x2="0" y2="6" stroke={inkColor} strokeWidth="0.9" strokeOpacity="0.26" />
          </pattern>
        </defs>

        {/* Subtle editorial graticule grid + outer frame ticks */}
        {isPlate && (
          <g fill="none" stroke="var(--border)" strokeWidth="0.8">
            <line x1={W / 2} y1="22" x2={W / 2} y2={H - 22} strokeDasharray="2 5" />
            <line x1="34" y1={H / 2} x2={W - 34} y2={H / 2} strokeDasharray="2 5" />
            {/* Neatline corners */}
            <path d={`M 24 22 H 34 M 24 22 V 32`} stroke="var(--border-strong)" />
            <path d={`M ${W - 24} 22 H ${W - 34} M ${W - 24} 22 V 32`} stroke="var(--border-strong)" />
            <path d={`M 24 ${H - 22} H 34 M 24 ${H - 22} V ${H - 32}`} stroke="var(--border-strong)" />
            <path d={`M ${W - 24} ${H - 22} H ${W - 34} M ${W - 24} ${H - 22} V ${H - 32}`} stroke="var(--border-strong)" />

            {/* Crisp typographic degree ticks */}
            <text x={W / 2} y="15" textAnchor="middle" className="carto-tick-text">
              {ticks.north}
            </text>
            <text x={W / 2} y={H - 7} textAnchor="middle" className="carto-tick-text">
              {ticks.south}
            </text>
            <text x="16" y={H / 2} textAnchor="middle" className="carto-tick-text" transform={`rotate(-90 16 ${H / 2})`}>
              {ticks.west}
            </text>
            <text x={W - 14} y={H / 2} textAnchor="middle" className="carto-tick-text" transform={`rotate(90 ${W - 14} ${H / 2})`}>
              {ticks.east}
            </text>
          </g>
        )}

        {/* Micro-state locator ring for tiny sovereign islands/states */}
        {isMicro && (
          <circle
            cx={W / 2}
            cy={H / 2}
            r="68"
            fill="none"
            stroke="var(--border-strong)"
            strokeWidth="0.9"
            strokeDasharray="3 5"
          />
        )}

        {/* Hatched territory fill + crisp 1.25px precision coastline morphing from neutral plate */}
        <motion.path
          d={morphedD}
          fill={`url(#${patternId})`}
          stroke={inkColor}
          strokeWidth={isMicro ? 1.8 : 1.25}
          strokeLinejoin="round"
          strokeLinecap="round"
          initial={animate ? { opacity: 0.45 } : undefined}
          animate={animate ? { opacity: 1 } : undefined}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        />

        {/* Minimal square capital marker + hairline leader */}
        {pin && (
          <g transform={`translate(${pin.x}, ${pin.y})`}>
            <rect x="-4" y="-4" width="8" height="8" fill={inkColor} stroke="var(--bg)" strokeWidth="1.2" />
            <line
              x1={pin.x > W * 0.62 ? -6 : 6}
              y1="0"
              x2={pin.x > W * 0.62 ? -22 : 22}
              y2="0"
              stroke="var(--text)"
              strokeWidth="0.9"
            />
            <text
              x={pin.x > W * 0.62 ? -26 : 26}
              y="4"
              textAnchor={pin.x > W * 0.62 ? 'end' : 'start'}
              className="carto-capital-label"
            >
              {country.capital.toUpperCase()}
            </text>
          </g>
        )}
      </svg>

      {isPlate && (
        <figcaption className="carto-plate-caption">
          <span style={{ fontWeight: 600, color: 'var(--text)' }}>{country.capital}</span>
          <span className="tabular-nums">
            {country.capital_coords
              ? `${Math.abs(country.capital_coords.lat).toFixed(1)}°${country.capital_coords.lat >= 0 ? 'N' : 'S'}, ${country.capital_coords.lon.toFixed(1)}°E`
              : `${ticks.midLat}°N, ${ticks.midLon}°E`}
          </span>
        </figcaption>
      )}
    </figure>
  )
}
