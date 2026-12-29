import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, X } from 'lucide-react'
import {
  ALL_COUNTRIES,
  EMB_MODELS,
  formatPrimarySeats,
  getGovernanceCounts,
} from '../data/electoralData'
import { ASIA_GEO, EMB_MODEL_COLORS, MODEL_PALETTE, type AsiaGeoProperties } from '../data/asiaGeoData'
import { useI18n } from '../i18n/I18nContext'
import { AsiaGlobe3D } from './AsiaGlobe3D'
import type { CountryRecord, EmbModel } from '../types/electiq'

const MAP_W = 1040
const MAP_H = 560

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

interface SharedAtlasState {
  activeModel: EmbModel | 'ALL'
  setActiveModel: (m: EmbModel | 'ALL') => void
  selectedIso: string
  setSelectedIso: (iso: string) => void
  onTapPreview: (c: CountryRecord | null) => void
  onEnterCountry: (iso2: string) => void
}

export function useSharedAsiaAtlas() {
  const navigate = useNavigate()
  const [activeModel, setActiveModel] = useState<EmbModel | 'ALL'>('ALL')
  const [selectedIso, setSelectedIso] = useState<string>('IN')
  const [tapPreview, setTapPreview] = useState<CountryRecord | null>(null)
  const onEnterCountry = (iso2: string) => navigate(`/country/${iso2}`)
  return {
    activeModel,
    setActiveModel,
    selectedIso,
    setSelectedIso,
    tapPreview,
    onTapPreview: setTapPreview,
    onEnterCountry,
  }
}

export function GovernanceLegendBar({
  activeModel,
  setActiveModel,
}: {
  activeModel: EmbModel | 'ALL'
  setActiveModel: (m: EmbModel | 'ALL') => void
}) {
  const counts = useMemo(() => getGovernanceCounts(), [])
  const { t, formatModel } = useI18n()
  return (
    <div className="asia-map-legend" role="group" aria-label="4-Governance-Model Color Key">
      <button
        type="button"
        className={`legend-pill ${activeModel === 'ALL' ? 'active' : ''}`}
        onClick={() => setActiveModel('ALL')}
      >
        {t('legend_all')}
      </button>
      {EMB_MODELS.map((m) => (
        <button
          key={m}
          type="button"
          className={`legend-pill ${activeModel === m ? 'active' : ''}`}
          data-model-color={EMB_MODEL_COLORS[m]}
          style={
            activeModel === m
              ? { borderColor: EMB_MODEL_COLORS[m], color: EMB_MODEL_COLORS[m] }
              : undefined
          }
          onClick={() => setActiveModel(activeModel === m ? 'ALL' : m)}
        >
          <span className="legend-dot" style={{ background: EMB_MODEL_COLORS[m] }} />
          {formatModel(m, true)} <strong className="tabular-nums">{counts[m]}</strong>
        </button>
      ))}
    </div>
  )
}

/**
 * Top Hero 3D Golden-Boundary Globe (always visible at the top of `/`).
 */
export function HeroGlobeTop({
  activeModel,
  setActiveModel,
  selectedIso,
  setSelectedIso,
  onTapPreview,
}: SharedAtlasState) {
  return (
    <div className="unified-atlas-stage" id="atlas-globe-top">
      <div style={{ marginBottom: 12 }}>
        <GovernanceLegendBar activeModel={activeModel} setActiveModel={setActiveModel} />
      </div>
      <AsiaGlobe3D
        activeModel={activeModel}
        selectedIso2={selectedIso}
        onSelectCountry={setSelectedIso}
        onTapPreview={(c) => onTapPreview(c)}
      />
    </div>
  )
}

/**
 * Full-Width Interactive 2D Asia Vector Map (always visible right below the hero on `/`).
 */
export function AsiaFlatMapSection({
  activeModel,
  setActiveModel,
  selectedIso,
  setSelectedIso,
  onTapPreview,
  onEnterCountry,
}: SharedAtlasState) {
  const [liftingIso, setLiftingIso] = useState<string | null>(null)
  const { t, tCountry, formatSubregion } = useI18n()
  const enterTimerRef = useRef<number | null>(null)
  useEffect(() => {
    return () => {
      if (enterTimerRef.current !== null) window.clearTimeout(enterTimerRef.current)
    }
  }, [])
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
          model: props.emb_model,
          isMicro: props.is_micro,
          d: geometryToPath(f.geometry),
          pinX: px,
          pinY: py,
          country,
        }
      })
      .filter((s): s is NonNullable<typeof s> => Boolean(s))
  }, [countryByIso])

  const microStates = useMemo(
    () => shapes.filter((s) => s.isMicro).sort((a, b) => a.name.localeCompare(b.name)),
    [shapes]
  )

  const activeCountry = countryByIso.get(selectedIso) ?? ALL_COUNTRIES[0]

  const enterCountry = (iso2: string) => {
    setLiftingIso(iso2)
    if (enterTimerRef.current !== null) window.clearTimeout(enterTimerRef.current)
    enterTimerRef.current = window.setTimeout(() => onEnterCountry(iso2), 140)
  }

  const handleMapSelect = (country: CountryRecord) => {
    setSelectedIso(country.iso2)
    if (typeof window !== 'undefined' && window.innerWidth <= 900) {
      onTapPreview(country)
    } else {
      enterCountry(country.iso2)
    }
  }

  return (
    <section className="dual-flat-map-section" id="asia-map" aria-labelledby="flat-map-heading">
      <div className="container">
        <div className="dual-flat-map-head">
          <div>
            <div className="eyebrow">{t('map_eyebrow')}</div>
            <h2 id="flat-map-heading" className="dual-flat-map-title">
              {t('map_title')}
            </h2>
            <p className="story-muted" style={{ marginTop: 6, color: 'rgba(246,243,235,0.74)' }}>
              {t('map_sub')}
            </p>
          </div>
          <GovernanceLegendBar activeModel={activeModel} setActiveModel={setActiveModel} />
        </div>

        <div className="asia-map-frame">
          <div style={{ position: 'relative', zIndex: 2 }}>
            <svg
              viewBox={`0 0 ${MAP_W} ${MAP_H}`}
              className="asia-map-svg"
              role="img"
              aria-label="Interactive 2D vector map of all 48 sovereign Asian countries"
            >
              <g stroke="rgba(201,164,92,0.08)" strokeWidth="0.7" fill="none">
                {[0, 15, 30, 45].map((lat) => {
                  const [, y] = project(24, lat)
                  return <line key={`lat-${lat}`} x1="0" y1={y} x2={MAP_W} y2={y} />
                })}
                {[40, 60, 80, 100, 120, 140].map((lon) => {
                  const [x] = project(lon, 0)
                  return <line key={`lon-${lon}`} x1={x} y1="0" x2={x} y2={MAP_H} />
                })}
              </g>

              {shapes.map((s) => {
                const dimmed = activeModel !== 'ALL' && s.model !== activeModel
                const isActive = selectedIso === s.iso2
                const isLifting = liftingIso === s.iso2
                const pal = MODEL_PALETTE[s.model]
                return (
                  <path
                    key={s.iso2}
                    d={s.d}
                    className={`asia-map-country ${isLifting ? 'is-lifting' : ''}`}
                    data-iso2={s.iso2}
                    role="button"
                    tabIndex={0}
                    aria-label={`${s.name} — ${s.model}`}
                    fill={pal.fillDark}
                    fillOpacity={dimmed ? 0.14 : isActive ? 0.94 : 0.62}
                    stroke={isLifting ? '#ffffff' : isActive ? '#f6d893' : dimmed ? 'rgba(246,243,235,0.14)' : 'rgba(201,164,92,0.52)'}
                    strokeWidth={isLifting ? 2.2 : isActive ? 1.8 : 0.65}
                    onMouseEnter={() => setSelectedIso(s.iso2)}
                    onFocus={() => setSelectedIso(s.iso2)}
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

              {microStates.map((s) => {
                const dimmed = activeModel !== 'ALL' && s.model !== activeModel
                const isActive = selectedIso === s.iso2
                const pal = MODEL_PALETTE[s.model]
                return (
                  <g
                    key={`pin-${s.iso2}`}
                    transform={`translate(${s.pinX}, ${s.pinY})`}
                    style={{ cursor: 'pointer', opacity: dimmed ? 0.25 : 1 }}
                    onMouseEnter={() => setSelectedIso(s.iso2)}
                    onClick={() => handleMapSelect(s.country)}
                  >
                    <circle r={isActive ? 10 : 7} fill={pal.stroke} opacity={isActive ? 0.35 : 0.18} />
                    <circle
                      r={isActive ? 4.4 : 3.2}
                      fill={isActive ? '#f6d893' : pal.stroke}
                      stroke="#070b14"
                      strokeWidth="1.2"
                    />
                  </g>
                )
              })}
            </svg>

            <div className="asia-map-inspector">
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <img
                  src={activeCountry.images.flag.url}
                  alt={`${activeCountry.name} flag`}
                  className="country-flag-img"
                  loading="eager"
                  decoding="sync"
                  style={{ width: 42, minWidth: 42, height: 28, background: 'rgba(255,255,255,0.08)' }}
                />
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem', fontWeight: 600, lineHeight: 1.05 }}>
                    {tCountry(activeCountry).name}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--atlas-gold)', fontStyle: 'italic' }}>
                    {activeCountry.native_name} · {formatSubregion(activeCountry.subregion)}
                  </div>
                </div>
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--atlas-ivory-muted)', marginTop: 10, lineHeight: 1.45 }}>
                {tCountry(activeCountry).emb_name}
              </div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                  marginTop: 12,
                  paddingTop: 10,
                  borderTop: '1px solid rgba(246,243,235,0.12)',
                }}
              >
                <span style={{ fontSize: '0.75rem', color: 'var(--atlas-ivory-subtle)' }}>
                  {tCountry(activeCountry).capital} · {formatPrimarySeats(activeCountry)}
                </span>
                <button
                  type="button"
                  className="btn btn-gold btn-sm"
                  onClick={() => enterCountry(activeCountry.iso2)}
                >
                  {t('open_btn')} <ArrowRight size={12} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          <div className="asia-map-micro-bar" aria-label="Direct links to smaller Asian states and territories">
            <span style={{ fontSize: '0.75rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--atlas-ivory-subtle)', marginInlineEnd: 6 }}>
              {t('map_small_states')}
            </span>
            {microStates.map((s) => (
              <button
                key={`chip-${s.iso2}`}
                type="button"
                className={`micro-chip ${selectedIso === s.iso2 ? 'active' : ''}`}
                onMouseEnter={() => setSelectedIso(s.iso2)}
                onClick={() => handleMapSelect(s.country)}
              >
                <span className="legend-dot" style={{ width: 6, height: 6, background: MODEL_PALETTE[s.model].stroke }} />
                {tCountry(s.country).name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export function MobileTapPreviewSheet({
  tapPreview,
  onClose,
  onEnter,
}: {
  tapPreview: CountryRecord | null
  onClose: () => void
  onEnter: (iso2: string) => void
}) {
  return (
    <AnimatePresence>
      {tapPreview && (
        <motion.div
          key={`tap-sheet-${tapPreview.iso2}`}
          role="dialog"
          aria-label={`${tapPreview.name} quick preview`}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          transition={{ duration: 0.2 }}
          className="mobile-tap-sheet"
        >
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
            <img
              src={tapPreview.images.flag.url}
              alt={`${tapPreview.name} flag`}
              className="country-flag-img"
              loading="eager"
              decoding="sync"
              style={{ width: 48, minWidth: 48, height: 32, background: 'rgba(255,255,255,0.08)' }}
            />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.4rem', fontWeight: 600, lineHeight: 1.05 }}>
                {tapPreview.name}
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--atlas-gold)', fontStyle: 'italic' }}>
                {tapPreview.native_name} · {tapPreview.emb.emb_model}
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--atlas-ivory-muted)', marginTop: 4 }}>
                {tapPreview.emb.name}
              </div>
            </div>
            <button
              type="button"
              aria-label="Close country preview"
              onClick={onClose}
              style={{
                border: '1px solid rgba(246,243,235,0.2)',
                background: 'transparent',
                color: 'var(--atlas-ivory)',
                width: 30,
                height: 30,
                borderRadius: 999,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <X size={14} />
            </button>
          </div>
          <button
            type="button"
            className="btn btn-gold"
            style={{ width: '100%', marginTop: 14 }}
            onClick={() => onEnter(tapPreview.iso2)}
          >
            Explore {tapPreview.name} <ArrowRight size={14} aria-hidden="true" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
