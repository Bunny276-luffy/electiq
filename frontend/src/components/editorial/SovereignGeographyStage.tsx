import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { ASIA_GEO } from '../../data/asiaGeoData'
import { formatCleanAdminSentence, formatTermYears } from '../../data/electoralData'
import { useMotion } from '../../context/MotionContext'
import { useI18n } from '../../i18n/I18nContext'
import type { CountryRecord } from '../../types/electiq'

interface SovereignGeographyStageProps {
  country: CountryRecord
}

const NON_ELECTORAL_OR_SUSPENDED = new Set(['SA', 'AE', 'BN', 'QA', 'OM', 'KW', 'CN', 'KP', 'AF', 'MM', 'SY', 'LA', 'VN', 'TM', 'YE'])
const APPOINTED_UPPER_ISOS = new Set(['BH', 'JO', 'OM', 'KH', 'TH', 'AF', 'MM', 'YE'])

type LonLat = [number, number]

function buildCountryProjection(iso2: string, capitalCoords?: { lat: number; lon: number } | null) {
  const feat = ASIA_GEO.features.find((f) => f.id === iso2)
  if (!feat) return null

  const rings: LonLat[][] = []
  const geom = feat.geometry
  if (geom.type === 'Polygon') {
    for (const r of geom.coordinates as LonLat[][]) rings.push(r)
  } else if (geom.type === 'MultiPolygon') {
    for (const poly of geom.coordinates as LonLat[][][]) {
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

  const spanLon = Math.max(0.4, maxLon - minLon)
  const spanLat = Math.max(0.4, maxLat - minLat)
  const cosLat = Math.cos((((minLat + maxLat) / 2) * Math.PI) / 180)
  const effSpanLon = spanLon * Math.max(0.32, cosLat)

  const W = 520
  const H = 440
  const PAD = 56
  const scale = Math.min((W - PAD * 2) / effSpanLon, (H - PAD * 2) / spanLat)
  const cx = (minLon + maxLon) / 2
  const cy = (minLat + maxLat) / 2

  const project = (lon: number, lat: number): [number, number] => [
    W / 2 + (lon - cx) * Math.max(0.32, cosLat) * scale,
    H / 2 - (lat - cy) * scale,
  ]

  const pathD = rings
    .map((r) => {
      if (r.length < 3) return ''
      return (
        r
          .map(([lon, lat], i) => {
            const [x, y] = project(lon, lat)
            return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`
          })
          .join('') + 'Z'
      )
    })
    .filter(Boolean)
    .join(' ')

  const [capX, capY] = capitalCoords
    ? project(capitalCoords.lon, capitalCoords.lat)
    : feat.properties?.centroid
      ? project(feat.properties.centroid[0], feat.properties.centroid[1])
      : [W / 2, H / 2]

  const clampedCapX = Math.max(36, Math.min(W - 36, capX))
  const clampedCapY = Math.max(36, Math.min(H - 36, capY))

  return {
    pathD,
    W,
    H,
    capX: clampedCapX,
    capY: clampedCapY,
    isMicro: Boolean(feat.properties?.is_micro) || spanLon < 1.2,
  }
}

/**
 * Option-A Act 03: "Living Territory & Legislative Scale"
 * Cartographic SVG explicitly isolated with dir="ltr" so RTL locales never mirror geography!
 */
export function SovereignGeographyStage({ country }: SovereignGeographyStageProps) {
  const { reduced } = useMotion()
  const { t, tCountry } = useI18n()
  const loc = tCountry(country)
  const [chamberIdx, setChamberIdx] = useState(0)
  const [kzAfter, setKzAfter] = useState(false)

  useEffect(() => {
    setChamberIdx(0)
    setKzAfter(false)
  }, [country.iso2])

  const proj = useMemo(
    () => buildCountryProjection(country.iso2, country.capital_coords),
    [country.iso2, country.capital_coords]
  )

  const chambers = useMemo(() => {
    const raw = country.legislature.chambers
    if (country.legislature.structure === 'Unicameral') {
      const active = raw.filter((ch) => !ch.suspended)
      return active.length > 0 ? active : raw
    }
    return raw
  }, [country])

  const safeIdx = chamberIdx < chambers.length ? chamberIdx : 0
  const activeChamber = chambers[safeIdx] ?? chambers[0] ?? null
  const rawSeats =
    activeChamber?.statutory_seats ??
    country.legislature.ipu_raw_seats ??
    country.legislature.elected_seats ??
    0
  const seats =
    safeIdx === 0 && country.legislature.elected_seats && country.legislature.elected_seats > 0
      ? country.legislature.elected_seats
      : rawSeats

  const simpleMaj = seats > 0 ? Math.floor(seats / 2) + 1 : 0
  const superMaj = seats > 0 ? Math.ceil((seats * 2) / 3) : 0
  const isConsultative =
    country.emb.emb_model === 'Consultative / Municipal Framework' ||
    ['SA', 'AE', 'BN', 'QA', 'CN', 'AF'].includes(country.iso2)
  const isAppointedUpper = activeChamber?.role === 'upper_chamber' && APPOINTED_UPPER_ISOS.has(country.iso2)
  const showThresholds =
    seats >= 10 &&
    !activeChamber?.suspended &&
    !NON_ELECTORAL_OR_SUSPENDED.has(country.iso2) &&
    !isAppointedUpper

  const adminSentence = formatCleanAdminSentence(country)
  const termText = formatTermYears(activeChamber?.term_years ?? country.legislature.term_years)
  const capLabel = loc.capital

  return (
    <section
      className="sgs-stage"
      aria-label={`Living Territory and Legislative Scale of ${country.name}`}
    >
      <div className="sgs-eyebrow">{t('act03_eyebrow')}</div>

      <div className="sgs-grid">
        {/* LEFT: Frameless Illuminated GeoJSON Border Silhouette (strictly LTR bidi isolated!) */}
        <div className="sgs-map-canvas">
          {proj && (
            <div dir="ltr" className="sgs-geo-ltr-wrap" style={{ unicodeBidi: 'isolate', width: '100%', display: 'grid', justifyItems: 'center' }}>
              <svg
                viewBox={`0 0 ${proj.W} ${proj.H}`}
                className="sgs-geo-svg"
                style={{ direction: 'ltr', unicodeBidi: 'isolate' }}
                role="img"
                aria-label={`Vector border silhouette of ${country.name} marking capital ${country.capital}`}
              >
              {proj.isMicro && (
                <circle
                  cx={proj.capX}
                  cy={proj.capY}
                  r="74"
                  fill="none"
                  stroke="var(--tex-accent)"
                  strokeOpacity="0.32"
                  strokeWidth="1"
                  strokeDasharray="4 8"
                />
              )}
              <motion.path
                d={proj.pathD}
                fill="color-mix(in srgb, var(--tex-accent) 12%, transparent)"
                stroke="var(--tex-accent)"
                strokeWidth="2.1"
                strokeLinejoin="round"
                initial={reduced ? undefined : { pathLength: 0, opacity: 0.35 }}
                whileInView={{ pathLength: 1, opacity: 1 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: reduced ? 0 : 1.35, ease: [0.22, 1, 0.36, 1] }}
              />
              <g>
                <circle cx={proj.capX} cy={proj.capY} r="14" fill="none" stroke="var(--tex-secondary)" strokeOpacity="0.7" strokeWidth="1.2" />
                <circle cx={proj.capX} cy={proj.capY} r="4.5" fill="var(--tex-accent)" />
                <line
                  x1={proj.capX}
                  y1={proj.capY}
                  x2={Math.min(proj.W - 140, proj.capX + 54)}
                  y2={Math.max(44, proj.capY - 36)}
                  stroke="var(--tex-muted)"
                  strokeWidth="1.1"
                />
                <text
                  x={Math.min(proj.W - 134, proj.capX + 60)}
                  y={Math.max(40, proj.capY - 32)}
                  fill="var(--tex-ink)"
                  fontSize="12"
                  fontWeight="600"
                  fontFamily="JetBrains Mono, monospace"
                  letterSpacing="1.2"
                >
                  {capLabel.toUpperCase()}
                </text>
              </g>
              </svg>
            </div>
          )}

          <div className="sgs-territory-caption">
            <span className="sgs-cap-rule" style={{ background: 'var(--tex-accent)' }} aria-hidden="true" />
            <div>
              <div className="sgs-cap-kicker">{t('field_admin_territory')}</div>
              <div className="sgs-cap-val">{adminSentence}</div>
              {country.capital_coords && (
                <div className="sgs-coord-iso" dir="ltr">
                  {country.capital_coords.lat.toFixed(2)}°, {country.capital_coords.lon.toFixed(2)}° · {country.iso2}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT: Balanced Chamber Numerals & Horizontal Optical Proportion Rule */}
        <div className="sgs-scale-col">
          <div className="sgs-structure-kicker">
            {country.legislature.structure} · {country.legislature.electoral_system_type} · {termText}
          </div>

          {chambers.length > 1 && (
            <div className="sgs-chamber-tabs" role="tablist" aria-label="Switch legislative chamber">
              {chambers.map((ch, idx) => (
                <button
                  key={ch.chamber_code || ch.name}
                  type="button"
                  role="tab"
                  aria-selected={safeIdx === idx}
                  className={`sgs-chamber-tab ${safeIdx === idx ? 'is-active' : ''}`}
                  onClick={() => setChamberIdx(idx)}
                >
                  {idx === 0 ? t('lower_chamber') : t('upper_chamber')}
                </button>
              ))}
            </div>
          )}

          <div className="sgs-numeral-block">
            <motion.div
              key={`${country.iso2}-${safeIdx}-${seats}`}
              className="sgs-colossal-num tabular-nums"
              dir="ltr"
              style={{ color: 'var(--tex-accent)' }}
              initial={reduced ? undefined : { opacity: 0.3, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduced ? 0 : 0.5, ease: [0.22, 1, 0.36, 1] }}
            >
              {seats > 0 ? seats : '—'}
            </motion.div>
            <div style={{ minWidth: 0 }}>
              <h2 className="sgs-chamber-name">
                {safeIdx === 0 ? loc.chamber_name : (activeChamber?.name ?? loc.chamber_name)}
              </h2>
              <p className="sgs-chamber-sub">
                {loc.chamber_sub || (isConsultative
                  ? t('non_electoral_note')
                  : `${seats} · ${country.subregion}`)}
              </p>
            </div>
          </div>

          {seats > 0 && showThresholds && (
            <div className="sgs-optical-rule-wrap" aria-label="Constitutional majority proportion rule" dir="ltr">
              <div className="sgs-optical-rule">
                <div
                  className="sgs-optical-fill"
                  style={{ width: `${Math.round((simpleMaj / seats) * 100)}%`, background: 'var(--tex-accent)' }}
                />
                <span className="sgs-optical-tick is-maj" style={{ left: `${Math.round((simpleMaj / seats) * 100)}%` }} />
                <span className="sgs-optical-tick is-super" style={{ left: `${Math.round((superMaj / seats) * 100)}%` }} />
              </div>
              <div className="sgs-optical-labels">
                <div>
                  <strong className="tabular-nums">{simpleMaj}</strong>
                  <span>{t('field_simple_majority')}</span>
                </div>
                <div>
                  <strong className="tabular-nums">{superMaj}</strong>
                  <span>{t('field_two_thirds')}</span>
                </div>
                <div>
                  <strong className="tabular-nums">{seats}</strong>
                  <span>{t('field_full_chamber')}</span>
                </div>
              </div>
            </div>
          )}

          {seats > 0 && !showThresholds && (
            <div className="sgs-non-electoral-line">
              <span>{t('non_electoral_badge')}</span>
              <p>{t('non_electoral_note')}</p>
            </div>
          )}

          {/* Grounded voter registry / dispute note */}
          {country.emb_dossier && (
            <div className="sgs-dossier-mini">
              <div>
                <small>{t('field_voter_registry')}</small>
                <p>{loc.voter_registry_model}</p>
              </div>
              <div>
                <small>{t('field_dispute')}</small>
                <p>{loc.dispute_adjudication}</p>
              </div>
            </div>
          )}

          {chambers.length > 1 && (
            <div className="sgs-bicameral-note">
              {chambers.map((ch, idx) => (
                <div key={ch.chamber_code || ch.name} className={idx === safeIdx ? 'is-current' : ''}>
                  <span className="tabular-nums" dir="ltr">{ch.statutory_seats ?? '—'}</span>
                  <small>{ch.name}</small>
                </div>
              ))}
            </div>
          )}

          {country.iso2 === 'KZ' && (
            <div className="sgs-kz-morph" aria-label="Kazakhstan 2026 Kurultai constitutional reform">
              <div className="sgs-kz-toggle" role="group" aria-label="Kazakhstan before and after August 2026">
                <button
                  type="button"
                  className={`sgs-chamber-tab ${!kzAfter ? 'is-active' : ''}`}
                  aria-pressed={!kzAfter}
                  onClick={() => setKzAfter(false)}
                >
                  Before Aug 2026 (148)
                </button>
                <button
                  type="button"
                  className={`sgs-chamber-tab ${kzAfter ? 'is-active' : ''}`}
                  aria-pressed={kzAfter}
                  onClick={() => setKzAfter(true)}
                >
                  After Aug 2026 (145)
                </button>
              </div>

              <div className="sgs-kz-horizons" dir="ltr">
                <motion.div
                  className="sgs-kz-line"
                  animate={reduced ? undefined : { width: kzAfter ? '100%' : '66%' }}
                  transition={{ duration: reduced ? 0 : 0.65, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="sgs-kz-line-bar" style={{ background: 'var(--tex-accent)' }} />
                  <span className="tabular-nums">
                    {kzAfter ? '145 Kurultai (Unicameral)' : '98 Mäjilis (Lower)'}
                  </span>
                </motion.div>
                <motion.div
                  className="sgs-kz-line"
                  animate={reduced ? undefined : { opacity: kzAfter ? 0 : 1, height: kzAfter ? 0 : 'auto' }}
                  transition={{ duration: reduced ? 0 : 0.45 }}
                >
                  <div className="sgs-kz-line-bar" style={{ width: '34%', background: 'var(--tex-secondary)' }} />
                  <span className="tabular-nums">50 Senate (Upper)</span>
                </motion.div>
              </div>
              <p className="sgs-kz-caption">
                {kzAfter
                  ? 'After Aug 2026: One unified 145-seat unicameral Kurultai (−3 statutory seats).'
                  : 'Before Aug 2026: Two separate chambers totaling 148 seats (98 Mäjilis + 50 Senate).'}
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
