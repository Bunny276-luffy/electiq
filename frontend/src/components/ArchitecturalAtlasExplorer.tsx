import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent, type WheelEvent as ReactWheelEvent } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Search, X } from 'lucide-react'
import {
  ALL_COUNTRIES,
  EMB_MODELS,
  SUBREGIONS,
  formatPrimarySeats,
  getGovernanceCounts,
  getSubregionCounts,
} from '../data/electoralData'
import { ASIA_GEO, EMB_MODEL_COLORS, MODEL_PALETTE } from '../data/asiaGeoData'
import { useI18n } from '../i18n/I18nContext'
import type { CountryRecord, EmbModel, Subregion } from '../types/electiq'

interface MiniMapData {
  pathD: string
  capX: number
  capY: number
}

const MINI_MAP_CACHE = new Map<string, MiniMapData>()

function computeCountryMiniMap(iso2: string, capCoords?: { lat: number; lon: number } | null): MiniMapData | null {
  if (MINI_MAP_CACHE.has(iso2)) return MINI_MAP_CACHE.get(iso2)!
  const feat = ASIA_GEO.features.find((f) => f.id === iso2)
  if (!feat) return null
  const rings: Array<Array<[number, number]>> = []
  const geom = feat.geometry
  if (geom.type === 'Polygon') {
    for (const r of geom.coordinates as Array<Array<[number, number]>>) rings.push(r)
  } else if (geom.type === 'MultiPolygon') {
    for (const poly of geom.coordinates as Array<Array<Array<[number, number]>>>) {
      for (const r of poly) rings.push(r)
    }
  }
  if (rings.length === 0) return null
  let minLon = Infinity
  let maxLon = -Infinity
  let minLat = Infinity
  let maxLat = -Infinity
  for (const r of rings) {
    for (const [lon, lat] of r) {
      if (lon < minLon) minLon = lon
      if (lon > maxLon) maxLon = lon
      if (lat < minLat) minLat = lat
      if (lat > maxLat) maxLat = lat
    }
  }
  const spanLon = Math.max(0.35, maxLon - minLon)
  const spanLat = Math.max(0.35, maxLat - minLat)
  const cosLat = Math.cos((((minLat + maxLat) / 2) * Math.PI) / 180)
  const effLon = spanLon * Math.max(0.35, cosLat)
  const W = 72
  const H = 56
  const pad = 7
  const scale = Math.min((W - pad * 2) / effLon, (H - pad * 2) / spanLat)
  const cx = (minLon + maxLon) / 2
  const cy = (minLat + maxLat) / 2
  const proj = (lon: number, lat: number): [number, number] => [
    W / 2 + (lon - cx) * Math.max(0.35, cosLat) * scale,
    H / 2 - (lat - cy) * scale,
  ]
  const pathD = rings
    .map((r) =>
      r.length >= 3
        ? r.map(([lon, lat], i) => {
            const [x, y] = proj(lon, lat)
            return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`
          }).join('') + 'Z'
        : ''
    )
    .filter(Boolean)
    .join(' ')
  const cLon = capCoords?.lon ?? feat.properties?.centroid?.[0] ?? cx
  const cLat = capCoords?.lat ?? feat.properties?.centroid?.[1] ?? cy
  const [capX, capY] = proj(cLon, cLat)
  const res = { pathD, capX, capY }
  MINI_MAP_CACHE.set(iso2, res)
  return res
}

function CountrySilhouetteMini({ country, accent }: { country: CountryRecord; accent: string }) {
  const mini = useMemo(
    () => computeCountryMiniMap(country.iso2, country.capital_coords),
    [country.iso2, country.capital_coords]
  )
  if (!mini) return null
  return (
    <svg viewBox="0 0 72 56" className="axe-mini-svg is-sm" aria-hidden="true" style={{ direction: 'ltr', unicodeBidi: 'isolate' }}>
      <path d={mini.pathD} fill={`${accent}28`} stroke={accent} strokeWidth={1.6} strokeLinejoin="round" />
      <circle cx={mini.capX} cy={mini.capY} r={2.6} fill="#f6e7c4" />
    </svg>
  )
}

function modularOffset(index: number, focus: number, total: number): number {
  let diff = index - focus
  const half = total / 2
  while (diff > half) diff -= total
  while (diff < -half) diff += total
  return diff
}

/**
 * True 3D Curved Cylindrical Ring Carousel for All 48 Chambers & Monuments.
 * - perspective: 2200px; transform-style: preserve-3d; seamless wrap across 47 <-> 0.
 * - Angle = offset * 24deg, radius R = 760px desktop / 440px mobile.
 * - Transform: translate3d(sin(rad) * R, 0, (cos(rad) - 1) * R) rotateY(angle).
 * - Smooth spring-damped drag-to-spin, mouse-wheel horizontal/shift scrub, side-card click-to-focus, ← / → arrows.
 */
export function ArchitecturalAtlasExplorer() {
  const { t, tCountry, formatSubregion, formatModel } = useI18n()
  const [subregion, setSubregion] = useState<Subregion | 'ALL'>('ALL')
  const [modelFilter, setModelFilter] = useState<EmbModel | 'ALL'>('ALL')
  const [query, setQuery] = useState('')
  const [, setTargetFocus] = useState(0)
  const [smoothFocus, setSmoothFocus] = useState(0)
  const [radius, setRadius] = useState(760)

  const targetRef = useRef(0)
  const smoothRef = useRef(0)
  const dragRef = useRef<{ down: boolean; startX: number; startTarget: number; moved: boolean }>({
    down: false,
    startX: 0,
    startTarget: 0,
    moved: false,
  })

  const subCounts = useMemo(() => getSubregionCounts(), [])
  const govCounts = useMemo(() => getGovernanceCounts(), [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return ALL_COUNTRIES.filter((c) => {
      if (subregion !== 'ALL' && c.subregion !== subregion) return false
      if (modelFilter !== 'ALL' && c.emb.emb_model !== modelFilter) return false
      if (!q) return true
      return (
        c.name.toLowerCase().includes(q) ||
        c.native_name.toLowerCase().includes(q) ||
        c.capital.toLowerCase().includes(q) ||
        c.emb.name.toLowerCase().includes(q) ||
        c.iso2.toLowerCase().includes(q)
      )
    }).sort((a, b) => a.name.localeCompare(b.name))
  }, [subregion, modelFilter, query])

  useEffect(() => {
    const updateR = () => setRadius(window.innerWidth <= 720 ? 480 : 760)
    updateR()
    window.addEventListener('resize', updateR)
    return () => window.removeEventListener('resize', updateR)
  }, [])

  useEffect(() => {
    targetRef.current = 0
    smoothRef.current = 0
    setTargetFocus(0)
    setSmoothFocus(0)
  }, [subregion, modelFilter, query, filtered.length])

  // Spring-damped continuous 60 FPS ring rotation
  useEffect(() => {
    let rafId = 0
    const tick = () => {
      const diff = targetRef.current - smoothRef.current
      if (Math.abs(diff) > 0.0008) {
        smoothRef.current += diff * 0.14
        setSmoothFocus(smoothRef.current)
      }
      rafId = window.requestAnimationFrame(tick)
    }
    rafId = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(rafId)
  }, [])

  const total = filtered.length

  const spinBy = useCallback((delta: number) => {
    if (total === 0) return
    const next = targetRef.current + delta
    targetRef.current = next
    setTargetFocus(next)
  }, [total])

  const focusOffset = useCallback((offset: number) => {
    const next = Math.round(targetRef.current + offset)
    targetRef.current = next
    setTargetFocus(next)
  }, [])

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    dragRef.current = { down: true, startX: e.clientX, startTarget: targetRef.current, moved: false }
  }
  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.down) return
    const dx = e.clientX - dragRef.current.startX
    if (Math.abs(dx) > 6) dragRef.current.moved = true
    const next = dragRef.current.startTarget - dx / 220
    targetRef.current = next
    setTargetFocus(next)
  }
  const onPointerUp = () => {
    if (!dragRef.current.down) return
    dragRef.current.down = false
    const snapped = Math.round(targetRef.current)
    targetRef.current = snapped
    setTargetFocus(snapped)
  }

  const onWheel = (e: ReactWheelEvent<HTMLDivElement>) => {
    const horiz = Math.abs(e.deltaX) > Math.abs(e.deltaY)
    if (horiz || e.shiftKey) {
      e.preventDefault()
      const delta = (horiz ? e.deltaX : e.deltaY) / 360
      targetRef.current += delta
      setTargetFocus(targetRef.current)
    }
  }

  const resetAll = () => {
    setSubregion('ALL')
    setModelFilter('ALL')
    setQuery('')
  }

  return (
    <section
      className="axe-section is-cylindrical-3d"
      id="directory"
      data-architectural-explorer="true"
      aria-labelledby="axe-heading"
    >
      <div className="container">
        <div className="axe-header is-compact">
          <div>
            <div className="eyebrow">{t('gallery_eyebrow')}</div>
            <h2 id="axe-heading" className="axe-title">
              {t('gallery_title')}
            </h2>
          </div>

          <div className="axe-header-actions">
            <div className="axe-search-box">
              <Search size={14} aria-hidden="true" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('dir_search_ph')}
                aria-label="Search country, EMB, capital"
              />
              {query && (
                <button type="button" className="axe-clear-btn" onClick={() => setQuery('')} aria-label="Clear search">
                  <X size={13} aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="gallery-nav-cluster">
              <button type="button" className="gallery-arrow-btn" onClick={() => spinBy(-1)} aria-label="Rotate ring left">
                <ArrowLeft size={15} aria-hidden="true" />
              </button>
              <button type="button" className="gallery-arrow-btn" onClick={() => spinBy(1)} aria-label="Rotate ring right">
                <ArrowRight size={15} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        <div className="axe-filter-rail is-compact">
          <div className="axe-pill-group" role="tablist" aria-label="Filter by UN sub-region">
            <button
              type="button"
              role="tab"
              aria-selected={subregion === 'ALL'}
              className={`gallery-filter-pill ${subregion === 'ALL' ? 'is-active' : ''}`}
              onClick={() => setSubregion('ALL')}
            >
              {t('legend_all')} 48
            </button>
            {SUBREGIONS.map((sr) => (
              <button
                key={sr}
                type="button"
                role="tab"
                aria-selected={subregion === sr}
                className={`gallery-filter-pill ${subregion === sr ? 'is-active' : ''}`}
                onClick={() => setSubregion(sr)}
              >
                {formatSubregion(sr)} ({subCounts[sr]})
              </button>
            ))}
          </div>

          <div className="axe-pill-group" role="group" aria-label="Filter by Election Commission model">
            {EMB_MODELS.map((m) => (
              <button
                key={m}
                type="button"
                className={`axe-model-pill ${modelFilter === m ? 'is-active' : ''}`}
                style={modelFilter === m ? { borderColor: EMB_MODEL_COLORS[m], color: EMB_MODEL_COLORS[m] } : undefined}
                onClick={() => setModelFilter(modelFilter === m ? 'ALL' : m)}
              >
                <span className="legend-dot" style={{ width: 6, height: 6, background: EMB_MODEL_COLORS[m] }} />
                <span>{formatModel(m, true)}</span>
                <span className="tabular-nums" style={{ opacity: 0.7 }}>{govCounts[m]}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* TRUE 3D CURVED CYLINDRICAL RING STAGE */}
      <div
        className="cyl-ring-viewport"
        data-cylindrical-ring="true"
        data-ring-radius={radius}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={onPointerUp}
        onWheel={onWheel}
        role="region"
        aria-label={`3D cylindrical carousel of ${total} sovereign Asian chambers and monuments`}
      >
        <div className="cyl-ring-stage" role="list">
          {filtered.map((c, idx) => {
            const diff = modularOffset(idx, ((smoothFocus % total) + total) % total, total)
            const absDiff = Math.abs(diff)
            // Keep smooth cylindrical arc visible for +/- 4 flank cards (max angle ~96deg)
            const isHidden = total > 9 && absDiff > 4.2
            const angleStep = radius <= 520 ? 34 : 24
            const angle = diff * angleStep
            const rad = (angle * Math.PI) / 180
            const tx = Math.sin(rad) * radius
            const tz = (Math.cos(rad) - 1) * radius
            const isFront = absDiff < 0.45
            const depthOpacity = Math.max(0.32, 1 - absDiff * 0.2)
            const brightness = Math.max(0.55, 1 - absDiff * 0.14)
            const modelColor = MODEL_PALETTE[c.emb.emb_model].stroke
            const loc = tCountry(c)

            return (
              <article
                key={c.iso2}
                role="listitem"
                data-iso2={c.iso2}
                data-ring-offset={diff.toFixed(2)}
                className={`axe-plate gallery-obsidian-card cyl-ring-card ${isFront ? 'is-front-active' : ''}`}
                style={{
                  transform: `translate(-50%, -50%) translate3d(${tx.toFixed(1)}px, 0px, ${tz.toFixed(1)}px) rotateY(${angle.toFixed(2)}deg)`,
                  opacity: isHidden ? 0 : depthOpacity,
                  filter: `brightness(${brightness.toFixed(2)})`,
                  zIndex: Math.round(100 - absDiff * 10),
                  pointerEvents: isHidden ? 'none' : 'auto',
                  borderColor: isFront ? 'rgba(224,191,120,0.82)' : `${modelColor}44`,
                  boxShadow: isFront
                    ? '0 16px 32px rgba(0,0,0,0.58)'
                    : '0 8px 18px rgba(0,0,0,0.42)',
                }}
              >
                <Link
                  to={`/country/${c.iso2}`}
                  className="axe-plate-link"
                  draggable={false}
                  onClick={(e) => {
                    if (dragRef.current.moved) {
                      e.preventDefault()
                      dragRef.current.moved = false
                      return
                    }
                    if (!isFront) {
                      e.preventDefault()
                      focusOffset(diff)
                    }
                  }}
                >
                  <div className="axe-plate-photo">
                    <img
                      src={c.images.landmark.url}
                      alt={c.images.landmark.label ?? loc.name}
                      loading={absDiff <= 4 ? 'eager' : 'lazy'}
                      decoding="async"
                      draggable={false}
                    />
                    <span className="axe-plate-num tabular-nums">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <div className="axe-plate-minimap" style={{ borderColor: `${modelColor}55` }}>
                      <CountrySilhouetteMini country={c} accent={modelColor} />
                    </div>
                  </div>

                  <div className="axe-plate-body">
                    <div className="axe-plate-head">
                      <img src={c.images.flag.url} alt="" className="axe-plate-flag" draggable={false} />
                      <h3 className="axe-plate-name">{loc.name}</h3>
                      <span className="legend-dot axe-plate-dot" style={{ background: modelColor }} title={c.emb.emb_model} />
                    </div>
                    <div className="axe-plate-native notranslate" translate="no" style={{ color: modelColor }}>
                      {c.native_name}
                    </div>
                    <div className="axe-plate-emb">{loc.emb_name}</div>
                    <div className="axe-plate-foot">
                      <span>{formatPrimarySeats(c)}</span>
                      <span className="axe-plate-enter" style={{ color: isFront ? '#f6e7c4' : modelColor }}>
                        {isFront ? `${t('enter_btn')} →` : 'Center ↺'}
                      </span>
                    </div>
                  </div>
                </Link>
              </article>
            )
          })}
        </div>

        {filtered.length === 0 && (
          <div className="axe-empty">
            {t('dir_empty')}{' '}
            <button type="button" onClick={resetAll} className="axe-reset-link">
              {t('dir_reset')}
            </button>
          </div>
        )}
      </div>

      <div className="cyl-ring-hint">Drag to spin · Click any angled card to center · Shift+Scroll</div>
    </section>
  )
}
