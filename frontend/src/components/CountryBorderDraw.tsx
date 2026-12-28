import { useEffect, useMemo, useRef, useState } from 'react'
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

// Module-level cache of previous country's resampled ring so switching countries morphs shape-to-shape!
let previousRingCache: Array<[number, number]> | null = null

/**
 * Translucent Glowing Holo-Glass Mini-Territory Hologram.
 * Zero diagonal stripes, zero neatline frame, zero giant 35.5°N / 68.2°E PPT labels!
 * Smoothly morphs its SVG silhouette from the previously viewed country via equidistant
 * vertex interpolation when switching countries.
 */
export function CountryBorderDraw({
  country,
  animate,
  inkColor = 'var(--country-glow, #67e8f9)',
  secondaryColor = 'var(--country-secondary, #f59e0b)',
}: CountryBorderDrawProps) {
  const prevSamplesRef = useRef<Array<[number, number]> | null>(previousRingCache)

  const geo = useMemo(() => {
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

    const W = 220
    const H = 160
    const pad = 22
    const scale = Math.min((W - pad * 2) / spanLon, (H - pad * 2) / spanLat)
    const offX = (W - spanLon * scale) / 2
    const offY = (H - spanLat * scale) / 2

    const proj = (lon: number, lat: number): [number, number] => [
      offX + (lon - minLon) * scale,
      offY + (maxLat - lat) * scale,
    ]

    const segs: string[] = []
    let mainRing: Array<[number, number]> = []
    for (const poly of polys) {
      for (const ring of poly) {
        const mapped = ring.map(([lon, lat]) => proj(lon, lat))
        if (mapped.length > mainRing.length) mainRing = mapped
        segs.push(
          mapped.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`).join('') + 'Z'
        )
      }
    }

    const targetSamples = resamplePolygonPoints(mainRing, 72)
    const startSamples =
      prevSamplesRef.current && prevSamplesRef.current.length === 72
        ? prevSamplesRef.current
        : resamplePolygonPoints(
            [
              [W * 0.3, H * 0.25],
              [W * 0.7, H * 0.25],
              [W * 0.7, H * 0.75],
              [W * 0.3, H * 0.75],
            ],
            72
          )

    const cc = country.capital_coords
    const pin = cc
      ? (() => {
          const [px, py] = proj(cc.lon, cc.lat)
          return {
            x: Math.max(pad, Math.min(W - pad, px)),
            y: Math.max(pad, Math.min(H - pad, py)),
          }
        })()
      : null

    return {
      W,
      H,
      d: segs.join(' '),
      targetSamples,
      startSamples,
      pin,
      isMicro: MICRO_STATE_ISOS.has(country.iso2) || (spanLon < 1.2 && spanLat < 1.2),
    }
  }, [country.iso2, country.capital_coords])

  const [morphT, setMorphT] = useState(animate ? 0 : 1)

  useEffect(() => {
    if (!geo) return
    prevSamplesRef.current = geo.targetSamples
    previousRingCache = geo.targetSamples
    if (!animate) {
      setMorphT(1)
      return
    }
    setMorphT(0)
    let raf = 0
    let start = 0
    const dur = 760
    const tick = (now: number) => {
      if (!start) start = now
      const p = Math.min(1, (now - start) / dur)
      const eased = 1 - (1 - p) ** 3
      setMorphT(eased)
      if (p < 1) raf = window.requestAnimationFrame(tick)
    }
    raf = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(raf)
  }, [animate, country.iso2, geo])

  if (!geo) return null

  const gradId = `holo-glass-grad-${country.iso2}`
  const fillId = `holo-glass-fill-${country.iso2}`
  const glowId = `holo-glass-glow-${country.iso2}`
  const morphedD =
    morphT < 0.99 ? interpolatePolygons(geo.startSamples, geo.targetSamples, morphT) : geo.d

  return (
    <div
      className="holo-glass-chip"
      aria-label={`${country.name} translucent territory hologram`}
      data-morph-ready="true"
    >
      <svg viewBox={`0 0 ${geo.W} ${geo.H}`} className="carto-plate-svg holo-glass-svg" role="img" aria-label={`${country.name} territory silhouette`}>
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={inkColor} />
            <stop offset="100%" stopColor={secondaryColor} />
          </linearGradient>
          <radialGradient id={fillId} cx="45%" cy="40%" r="65%">
            <stop offset="0%" stopColor={inkColor} stopOpacity="0.46" />
            <stop offset="100%" stopColor={secondaryColor} stopOpacity="0.12" />
          </radialGradient>
          <filter id={glowId} filterUnits="userSpaceOnUse" x="0" y="0" width={geo.W} height={geo.H}>
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {geo.isMicro && (
          <circle
            cx={geo.W / 2}
            cy={geo.H / 2}
            r="46"
            fill="none"
            stroke={`url(#${gradId})`}
            strokeWidth="1.2"
            strokeOpacity="0.45"
            strokeDasharray="4 6"
          />
        )}

        <motion.path
          d={morphedD}
          fill={`url(#${fillId})`}
          stroke={`url(#${gradId})`}
          strokeWidth={geo.isMicro ? 2.6 : 1.9}
          strokeLinejoin="round"
          strokeLinecap="round"
          filter={`url(#${glowId})`}
        />

        {geo.pin && (
          <g transform={`translate(${geo.pin.x}, ${geo.pin.y})`}>
            {animate && (
              <motion.circle
                r="4"
                fill="none"
                stroke={secondaryColor}
                strokeWidth="1.6"
                initial={{ r: 4, opacity: 0.9 }}
                animate={{ r: 16, opacity: 0 }}
                transition={{ duration: 2.0, repeat: Infinity, ease: 'easeOut' }}
              />
            )}
            <circle r="3.8" fill="#FFFFFF" stroke={inkColor} strokeWidth="1.6" />
          </g>
        )}
      </svg>

      <div className="holo-glass-meta">
        <span className="holo-glass-dot" style={{ background: inkColor }} />
        <span>{country.capital}</span>
        <span className="holo-glass-iso">{country.iso2}</span>
      </div>
    </div>
  )
}
