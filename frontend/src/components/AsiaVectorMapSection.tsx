import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { ArrowRight, LocateFixed, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react'
import { ALL_COUNTRIES } from '../data/electoralData'
import { ASIA_GEO, type AsiaGeoProperties } from '../data/asiaGeoData'
import { REALM_BY_SUBREGION, REALM_COLORS } from '../data/heritageRealms'
import { getCountryCulture } from '../data/countryCulture48'
import { useI18n } from '../i18n/I18nContext'
import { HeritageRealmLegendBar } from './UnifiedGlobeAtlas'
import { KineticDisplayTitle } from './KineticTypography'
import type { CountryRecord, EmbModel, Subregion } from '../types/electiq'

export const MAP_W = 1040
export const MAP_H = 560

const COMPACT_SOVEREIGN_ISOS = new Set([
  'MV', 'SG', 'BH', 'QA', 'KW', 'LB', 'CY', 'PS', 'IL', 'BN', 'TL', 'AM',
])

interface ViewBoxRect {
  x: number
  y: number
  w: number
  h: number
}

export type MapFocusRegion = 'ALL' | Subregion

export const REGION_VIEWBOX: Record<MapFocusRegion, ViewBoxRect> = {
  ALL: { x: 0, y: 0, w: MAP_W, h: MAP_H },
  'South Asia': { x: 260, y: 185, w: 340, h: 310 },
  'East Asia': { x: 465, y: 30, w: 540, h: 330 },
  'Southeast Asia': { x: 525, y: 215, w: 475, h: 340 },
  'Central Asia': { x: 145, y: 35, w: 410, h: 255 },
  'West Asia': { x: 0, y: 105, w: 365, h: 305 },
}

const REGION_TABS: Array<{ key: MapFocusRegion; label: string }> = [
  { key: 'ALL', label: 'All Asia' },
  { key: 'South Asia', label: 'South' },
  { key: 'East Asia', label: 'East' },
  { key: 'Southeast Asia', label: 'Southeast' },
  { key: 'Central Asia', label: 'Central' },
  { key: 'West Asia', label: 'West' },
]

function project(lon: number, lat: number): [number, number] {
  const lonMin = 24
  const lonMax = 148
  const latMin = -12
  const latMax = 57
  const padX = 20
  const padY = 18
  const x = padX + ((lon - lonMin) / (lonMax - lonMin)) * (MAP_W - padX * 2)
  const y = padY + ((latMax - lat) / (latMax - latMin)) * (MAP_H - padY * 2)
  return [x, y]
}

function geometryToPath(geometry: GeoJSON.Geometry): string {
  const parts: string[] = []
  const appendRing = (ring: GeoJSON.Position[]) => {
    if (ring.length === 0) return
    parts.push(
      ring
        .map(([lon, lat], i) => {
          const [x, y] = project(lon, lat)
          return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`
        })
        .join('') + 'Z'
    )
  }
  if (geometry.type === 'Polygon') geometry.coordinates.forEach(appendRing)
  else if (geometry.type === 'MultiPolygon') geometry.coordinates.forEach((poly) => poly.forEach(appendRing))
  return parts.join(' ')
}

function clampViewBox(vb: ViewBoxRect): ViewBoxRect {
  const w = Math.max(240, Math.min(MAP_W, vb.w))
  const h = Math.max(130, Math.min(MAP_H, vb.h))
  const x = Math.max(0, Math.min(MAP_W - w, vb.x))
  const y = Math.max(0, Math.min(MAP_H - h, vb.y))
  return { x, y, w, h }
}

/** Pure helper kept exported for unit test compatibility. */
export function computeClampedTooltipPosition(
  anchorX: number,
  anchorY: number,
  containerW: number,
  containerH: number,
  tooltipW = 316,
  tooltipH = 196,
  margin = 14
): { left: number; top: number; flippedAbove: boolean } {
  const safeW = Math.max(tooltipW + margin * 2, containerW)
  const safeH = Math.max(tooltipH + margin * 2, containerH)
  const gap = 18
  let left = anchorX - tooltipW / 2
  if (left < margin) left = margin
  if (left + tooltipW > safeW - margin) left = safeW - margin - tooltipW
  const wouldClipBottom = anchorY + gap + tooltipH > safeH - margin
  const inLowerZone = anchorY > safeH * 0.52
  const flippedAbove = wouldClipBottom || inLowerZone
  let top = flippedAbove ? anchorY - gap - tooltipH : anchorY + gap
  if (top < margin) top = Math.min(safeH - margin - tooltipH, anchorY + gap)
  if (top + tooltipH > safeH - margin) top = Math.max(margin, safeH - margin - tooltipH)
  return { left: Math.round(left), top: Math.round(top), flippedAbove }
}

export interface AsiaVectorMapSectionProps {
  activeModel?: EmbModel | 'ALL'
  setActiveModel?: (m: EmbModel | 'ALL') => void
  activeRealm?: Subregion | 'ALL'
  setActiveRealm?: (r: Subregion | 'ALL') => void
  selectedIso: string
  setSelectedIso: (iso: string) => void
  onTapPreview: (c: CountryRecord | null) => void
  onEnterCountry: (iso2: string) => void
}

/**
 * Shake-Free Integrated 2-Column Cultural Map Stage (5 Cultural Heritage Realms):
 * - Strictly locked 540px desktop height (`contain: layout paint`) + fixed-line clamping in inspector = 0.00px reflow!
 * - 75ms hover hysteresis prevents border-crossing flicker/shake along shared borders.
 * - Base polygon strokeWidth NEVER changes on hover; active outline renders in a separate pointer-events-none layer.
 */
export function AsiaVectorMapSection({
  activeRealm = 'ALL',
  setActiveRealm,
  selectedIso,
  setSelectedIso,
  onTapPreview,
  onEnterCountry,
}: AsiaVectorMapSectionProps) {
  const [localRealm, setLocalRealm] = useState<Subregion | 'ALL'>('ALL')
  const currRealm = setActiveRealm ? activeRealm : localRealm
  const updateRealm = setActiveRealm ?? setLocalRealm
  const [liftingIso, setLiftingIso] = useState<string | null>(null)
  const [focusRegion, setFocusRegion] = useState<MapFocusRegion>('ALL')
  const [zoomLevel, setZoomLevel] = useState<number>(1)
  const [viewBox, setViewBox] = useState<ViewBoxRect>(REGION_VIEWBOX.ALL)
  const [activeHoverIso, setActiveHoverIso] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)

  const containerRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef<{ startX: number; startY: number; vb: ViewBoxRect } | null>(null)
  const hoverTimerRef = useRef<number | null>(null)
  const enterTimerRef = useRef<number | null>(null)

  const { t, tCountry, formatSubregion } = useI18n()

  useEffect(() => {
    return () => {
      if (hoverTimerRef.current !== null) window.clearTimeout(hoverTimerRef.current)
      if (enterTimerRef.current !== null) window.clearTimeout(enterTimerRef.current)
    }
  }, [])

  const scheduleHover = (iso2: string) => {
    if (hoverTimerRef.current !== null) window.clearTimeout(hoverTimerRef.current)
    hoverTimerRef.current = window.setTimeout(() => {
      setActiveHoverIso(iso2)
      setSelectedIso(iso2)
    }, 75)
  }

  const clearHover = () => {
    if (hoverTimerRef.current !== null) window.clearTimeout(hoverTimerRef.current)
    hoverTimerRef.current = window.setTimeout(() => {
      setActiveHoverIso(null)
    }, 90)
  }

  const countryByIso = useMemo(() => {
    const m = new Map<string, CountryRecord>()
    ALL_COUNTRIES.forEach((c) => m.set(c.iso2, c))
    return m
  }, [])

  const shapes = useMemo(() => {
    return ASIA_GEO.features
      .map((f) => {
        const props = f.properties as AsiaGeoProperties
        const country = countryByIso.get(props.iso2)
        if (!country) return null
        const coords = country.capital_coords ?? { lat: props.centroid[1], lon: props.centroid[0] }
        const [px, py] = project(coords.lon, coords.lat)
        return {
          iso2: props.iso2,
          name: props.name,
          subregion: country.subregion,
          model: props.emb_model,
          isCompact: Boolean(props.is_micro) || COMPACT_SOVEREIGN_ISOS.has(props.iso2),
          d: geometryToPath(f.geometry),
          pinX: px,
          pinY: py,
          country,
        }
      })
      .filter((s): s is NonNullable<typeof s> => Boolean(s))
  }, [countryByIso])

  const compactPins = useMemo(
    () => shapes.filter((s) => s.isCompact).sort((a, b) => a.name.localeCompare(b.name)),
    [shapes]
  )

  const displayIso = activeHoverIso ?? selectedIso
  const activeCountry = countryByIso.get(displayIso) ?? ALL_COUNTRIES[0]
  const activeShape = shapes.find((s) => s.iso2 === activeCountry.iso2)
  const activeRealmMeta = REALM_BY_SUBREGION[activeCountry.subregion]
  const activeColor = activeRealmMeta.color
  const activeCult = getCountryCulture(activeCountry.iso2)
  const monumentUrl = activeCountry.specialty?.photo_url ?? activeCountry.images.landmark.url
  const loc = tCountry(activeCountry)

  const enterCountry = (iso2: string) => {
    setLiftingIso(iso2)
    if (enterTimerRef.current !== null) window.clearTimeout(enterTimerRef.current)
    enterTimerRef.current = window.setTimeout(() => onEnterCountry(iso2), 140)
  }

  const handleMapSelect = (country: CountryRecord) => {
    setSelectedIso(country.iso2)
    setActiveHoverIso(country.iso2)
    if (typeof window !== 'undefined' && window.innerWidth <= 900) {
      onTapPreview(country)
    } else {
      enterCountry(country.iso2)
    }
  }

  const applyRegionFocus = (region: MapFocusRegion) => {
    setFocusRegion(region)
    const next = REGION_VIEWBOX[region]
    setViewBox(next)
    setZoomLevel(Number((MAP_W / next.w).toFixed(2)))
    setActiveHoverIso(null)
  }

  const applyZoom = (targetZoom: number) => {
    const clampedZoom = Math.max(1, Math.min(2.6, targetZoom))
    const cx = viewBox.x + viewBox.w / 2
    const cy = viewBox.y + viewBox.h / 2
    const nextW = MAP_W / clampedZoom
    const nextH = MAP_H / clampedZoom
    setViewBox(clampViewBox({ x: cx - nextW / 2, y: cy - nextH / 2, w: nextW, h: nextH }))
    setZoomLevel(Number(clampedZoom.toFixed(2)))
    if (clampedZoom <= 1.02) setFocusRegion('ALL')
  }

  const handlePointerDown = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (zoomLevel <= 1.02) return
    dragRef.current = { startX: e.clientX, startY: e.clientY, vb: viewBox }
    setDragging(true)
    e.currentTarget.setPointerCapture?.(e.pointerId)
  }

  const handlePointerMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    const rect = containerRef.current?.getBoundingClientRect()
    if (dragRef.current && rect) {
      const dx = ((e.clientX - dragRef.current.startX) / Math.max(1, rect.width)) * dragRef.current.vb.w
      const dy = ((e.clientY - dragRef.current.startY) / Math.max(1, rect.height)) * dragRef.current.vb.h
      setViewBox(
        clampViewBox({
          x: dragRef.current.vb.x - dx,
          y: dragRef.current.vb.y - dy,
          w: dragRef.current.vb.w,
          h: dragRef.current.vb.h,
        })
      )
    }
  }

  const handlePointerUp = () => {
    dragRef.current = null
    setDragging(false)
  }

  const vbString = `${viewBox.x.toFixed(1)} ${viewBox.y.toFixed(1)} ${viewBox.w.toFixed(1)} ${viewBox.h.toFixed(1)}`

  return (
    <section
      className="dual-flat-map-section is-open-canvas map-command-stage is-shake-free"
      id="asia-map"
      aria-labelledby="flat-map-heading"
    >
      <div
        className="open-map-ambient-glow"
        aria-hidden="true"
        style={{
          background: `radial-gradient(ellipse 64% 58% at 38% 52%, ${activeColor}1a 0%, transparent 72%)`,
        }}
      />

      <div className="container" style={{ position: 'relative', zIndex: 2 }}>
        <div className="map-cmd-header">
          <div className="map-cmd-title-row">
            <div>
              <div className="eyebrow">{t('map_eyebrow')}</div>
              <KineticDisplayTitle as="h2" id="flat-map-heading" className="dual-flat-map-title">
                {t('map_title')}
              </KineticDisplayTitle>
            </div>
            <HeritageRealmLegendBar activeRealm={currRealm} setActiveRealm={updateRealm} />
          </div>

          <div className="asia-map-toolbar map-cmd-toolbar">
            <div className="asia-map-region-pills" role="tablist" aria-label="Focus map on Asian sub-region">
              {REGION_TABS.map((rt) => (
                <button
                  key={rt.key}
                  type="button"
                  role="tab"
                  aria-selected={focusRegion === rt.key}
                  className={`map-region-pill ${focusRegion === rt.key ? 'is-active' : ''}`}
                  data-map-region={rt.key}
                  onClick={() => applyRegionFocus(rt.key)}
                >
                  <LocateFixed size={11} aria-hidden="true" />
                  <span>{rt.label}</span>
                </button>
              ))}
            </div>

            <div className="asia-map-zoom-controls" role="group" aria-label="Map zoom controls">
              <button
                type="button"
                className={`map-zoom-btn ${zoomLevel <= 1.05 ? 'is-active' : ''}`}
                onClick={() => applyRegionFocus('ALL')}
                aria-label="Zoom 1x full Asia"
              >
                1x
              </button>
              <button
                type="button"
                className={`map-zoom-btn ${zoomLevel >= 1.7 && zoomLevel <= 1.9 ? 'is-active' : ''}`}
                onClick={() => applyZoom(1.8)}
                aria-label="Zoom 1.8x"
              >
                1.8x
              </button>
              <button
                type="button"
                className="map-zoom-btn"
                onClick={() => applyZoom(zoomLevel + 0.35)}
                aria-label="Zoom in"
              >
                <ZoomIn size={13} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="map-zoom-btn"
                onClick={() => applyZoom(zoomLevel - 0.35)}
                aria-label="Zoom out"
              >
                <ZoomOut size={13} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="map-zoom-btn"
                onClick={() => applyRegionFocus('ALL')}
                aria-label="Reset map view"
              >
                <RotateCcw size={12} aria-hidden="true" />
                <span>Reset</span>
              </button>
            </div>
          </div>
        </div>

        {/* Strictly Locked 540px 2-Column Command Grid (ZERO height change / ZERO screen shake!) */}
        <div className="map-cmd-grid is-locked-height" data-map-command-stage="true">
          <div
            ref={containerRef}
            className="asia-map-canvas-wrap map-cmd-canvas is-locked-height"
            onMouseLeave={clearHover}
          >
            <svg
              viewBox={vbString}
              className={`asia-map-svg ${zoomLevel > 1.02 ? 'is-zoomed' : ''} ${dragging ? 'is-dragging' : ''}`}
              role="img"
              aria-label="Interactive 2D vector map of all 48 sovereign Asian countries"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
            >
              <g stroke="rgba(224,191,120,0.08)" strokeWidth="0.7" fill="none" pointerEvents="none">
                {[0, 15, 30, 45].map((lat) => {
                  const [, y] = project(24, lat)
                  return <line key={`lat-${lat}`} x1="0" y1={y} x2={MAP_W} y2={y} strokeDasharray="3 6" />
                })}
                {[40, 60, 80, 100, 120, 140].map((lon) => {
                  const [x] = project(lon, 0)
                  return <line key={`lon-${lon}`} x1={x} y1="0" x2={x} y2={MAP_H} strokeDasharray="3 6" />
                })}
              </g>

              {/* Base polygon layer: STRICTLY CONSTANT strokeWidth so hit-boxes NEVER shift! */}
              {shapes.map((s) => {
                const dimmedByRealm = currRealm !== 'ALL' && s.subregion !== currRealm
                const dimmedByRegion = focusRegion !== 'ALL' && s.subregion !== focusRegion
                const dimmed = dimmedByRealm || dimmedByRegion
                const isActive = displayIso === s.iso2
                const realmHex = REALM_COLORS[s.subregion]
                return (
                  <path
                    key={s.iso2}
                    d={s.d}
                    className={`asia-map-country ${liftingIso === s.iso2 ? 'is-lifting' : ''}`}
                    data-iso2={s.iso2}
                    role="button"
                    tabIndex={0}
                    aria-label={`${s.name} — ${REALM_BY_SUBREGION[s.subregion].title}`}
                    fill={realmHex}
                    fillOpacity={dimmed ? 0.14 : isActive ? 0.94 : 0.62}
                    stroke={dimmed ? 'rgba(246,243,235,0.12)' : 'rgba(255,255,255,0.28)'}
                    strokeWidth={0.75}
                    onMouseEnter={() => scheduleHover(s.iso2)}
                    onFocus={() => scheduleHover(s.iso2)}
                    onClick={() => handleMapSelect(s.country)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        handleMapSelect(s.country)
                      }
                    }}
                  />
                )
              })}

              {/* Non-interactive highlight outline + leader beacon layer (ZERO hit-box shift!) */}
              {activeShape && (
                <g className="map-cmd-leader" pointerEvents="none">
                  <path
                    d={activeShape.d}
                    fill="none"
                    stroke="#f6e7c4"
                    strokeWidth="2.0"
                    strokeLinejoin="round"
                  />
                  <line
                    x1={activeShape.pinX}
                    y1={activeShape.pinY}
                    x2={viewBox.x + viewBox.w}
                    y2={activeShape.pinY}
                    stroke={activeColor}
                    strokeOpacity="0.48"
                    strokeWidth="1.1"
                    strokeDasharray="4 6"
                  />
                  <circle cx={activeShape.pinX} cy={activeShape.pinY} r="12" fill="none" stroke={activeColor} strokeOpacity="0.55" strokeWidth="1.4" />
                  <circle cx={activeShape.pinX} cy={activeShape.pinY} r="4.6" fill="#f6e7c4" stroke="#070b14" strokeWidth="1.4" />
                </g>
              )}

              {/* Clickable sovereign capital pins directly on the map for compact/island nations (NO "SMALL STATES" strip!) */}
              {compactPins.map((s) => {
                const dimmed =
                  (currRealm !== 'ALL' && s.subregion !== currRealm) ||
                  (focusRegion !== 'ALL' && s.subregion !== focusRegion)
                const isActive = displayIso === s.iso2
                const realmHex = REALM_COLORS[s.subregion]
                return (
                  <g
                    key={`pin-${s.iso2}`}
                    data-sovereign-pin={s.iso2}
                    transform={`translate(${s.pinX}, ${s.pinY})`}
                    role="button"
                    tabIndex={0}
                    aria-label={`${s.name} — ${REALM_BY_SUBREGION[s.subregion].title}`}
                    style={{ cursor: 'pointer', opacity: dimmed ? 0.24 : 1 }}
                    onMouseEnter={() => scheduleHover(s.iso2)}
                    onFocus={() => scheduleHover(s.iso2)}
                    onClick={() => handleMapSelect(s.country)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        handleMapSelect(s.country)
                      }
                    }}
                  >
                    <circle r="10" fill="transparent" />
                    <circle r={isActive ? 8.5 : 6} fill={realmHex} opacity={isActive ? 0.38 : 0.22} />
                    <circle
                      r={isActive ? 4.4 : 3.4}
                      fill={isActive ? '#f6e7c4' : realmHex}
                      stroke="#070b14"
                      strokeWidth="1.2"
                    />
                  </g>
                )
              })}
            </svg>
          </div>

          {/* Dedicated Docked Live Country Inspector — STRICTLY LOCKED HEIGHT (0.00px reflow!) */}
          <aside
            className="map-cmd-inspector is-locked-height"
            data-map-docked-inspector="true"
            data-active-iso={activeCountry.iso2}
            aria-label={`Selected country inspector: ${loc.name}`}
            style={{ borderColor: `${activeColor}77` }}
          >
            <div className="map-insp-media">
              <img
                src={monumentUrl}
                alt={activeCountry.specialty?.title ?? activeCountry.images.landmark.label ?? loc.name}
                loading="eager"
              />
              <span className="map-insp-iso tabular-nums">{activeCountry.iso2}</span>
              <span
                className="map-insp-model-chip"
                style={{ backgroundColor: '#070b14e0', borderColor: `${activeColor}aa`, color: activeColor }}
              >
                <span className="legend-dot" style={{ width: 6, height: 6, background: activeColor }} />
                {activeRealmMeta.short}
              </span>
            </div>

            <div className="map-insp-body">
              <div className="map-insp-head">
                <img
                  src={activeCountry.images.flag.url}
                  alt={`Flag of ${loc.name}`}
                  className="country-flag-img"
                  style={{ width: 34, height: 22, flexShrink: 0 }}
                />
                <div style={{ minWidth: 0 }}>
                  <h3 className="map-insp-name is-clamped-1">{loc.name}</h3>
                  <div
                    className="map-insp-native is-clamped-1 notranslate"
                    translate="no"
                    style={{ color: activeColor }}
                  >
                    {activeCountry.native_name}
                  </div>
                </div>
              </div>

              <div className="map-insp-emb is-clamped-2">{activeCult.craftName}</div>

              <dl className="map-insp-stats">
                <div>
                  <dt>Realm</dt>
                  <dd className="is-clamped-1">{formatSubregion(activeCountry.subregion)}</dd>
                </div>
                <div>
                  <dt>Capital</dt>
                  <dd className="is-clamped-1">{loc.capital}</dd>
                </div>
                {activeCult.unescoCount > 0 ? (
                  <div>
                    <dt>UNESCO Sites</dt>
                    <dd className="tabular-nums is-clamped-1">{activeCult.unescoCount}</dd>
                  </div>
                ) : (
                  <div>
                    <dt>Best Season</dt>
                    <dd className="is-clamped-1">{activeCult.bestSeason.split('/')[0].trim()}</dd>
                  </div>
                )}
                <div>
                  <dt>Script</dt>
                  <dd className="is-clamped-1">{activeCult.scripts.split(' ')[0]}</dd>
                </div>
              </dl>

              <button
                type="button"
                className="map-insp-cta"
                style={{ backgroundColor: activeColor, color: '#070b14' }}
                onClick={() => enterCountry(activeCountry.iso2)}
              >
                <span className="is-clamped-1">Enter {loc.name}</span>
                <ArrowRight size={14} aria-hidden="true" />
              </button>
            </div>
          </aside>
        </div>
      </div>
    </section>
  )
}
