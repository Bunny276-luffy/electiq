import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { formatCleanAdminSentence, formatTermYears } from '../../data/electoralData'
import { formatChamberRole, getCountryIdentity } from '../../data/countryIdentity'
import { useMotion } from '../../context/MotionContext'
import type { CountryRecord } from '../../types/electiq'

interface ParliamentVisualBuilderProps {
  country: CountryRecord
}

export function getMajorityStatus(seats: number, total: number): { label: string; tone: 'low' | 'mid' | 'high' } {
  const simple = Math.floor(total / 2) + 1
  const superMaj = Math.ceil((total * 2) / 3)
  if (seats >= superMaj) {
    return { label: `2/3 Supermajority reached (${superMaj}+ seats) — can pass major constitutional changes`, tone: 'high' }
  }
  if (seats >= simple) {
    return { label: `Majority reached (${simple}+ seats) — enough to pass everyday laws`, tone: 'mid' }
  }
  return { label: `Under ${simple} seats — needs other groups to pass laws`, tone: 'low' }
}

function buildArcDots(totalSeats: number): Array<{ x: number; y: number }> {
  const count = Math.min(Math.max(totalSeats, 1), 560)
  const rows = count <= 45 ? 3 : count <= 110 ? 5 : count <= 220 ? 7 : count <= 400 ? 9 : 11
  const cx = 260
  const cy = 236
  const rMin = 74
  const rMax = 210
  const radii = Array.from({ length: rows }, (_, i) => rMin + ((rMax - rMin) * i) / Math.max(1, rows - 1))
  const totalLen = radii.reduce((a, b) => a + b, 0)
  const rowCounts = radii.map((r) => Math.max(1, Math.round((r / totalLen) * count)))

  let diff = count - rowCounts.reduce((a, b) => a + b, 0)
  let ri = rows - 1
  while (diff !== 0) {
    if (diff > 0) {
      rowCounts[ri] += 1
      diff -= 1
    } else if (rowCounts[ri] > 1) {
      rowCounts[ri] -= 1
      diff += 1
    }
    ri = ri === 0 ? rows - 1 : ri - 1
  }

  const pts: Array<{ x: number; y: number }> = []
  rowCounts.forEach((n, rIdx) => {
    const r = radii[rIdx]
    for (let j = 0; j < n; j++) {
      const angle = n === 1 ? Math.PI / 2 : Math.PI - (j / (n - 1)) * Math.PI
      pts.push({ x: cx + r * Math.cos(angle), y: cy - r * Math.sin(angle) })
    }
  })
  return pts.sort((a, b) => Math.atan2(cy - b.y, b.x - cx) - Math.atan2(cy - a.y, a.x - cx))
}

function KazakhstanMergerSwitch() {
  const { reduced } = useMotion()
  const [after, setAfter] = useState(false)
  const dots = useMemo(() => {
    return Array.from({ length: 148 }, (_, i) => {
      const isSenate = i >= 98
      const isRemoved = i >= 145
      const bx = isSenate ? 320 + ((i - 98) % 10) * 18 : 24 + (i % 14) * 18
      const by = isSenate ? 42 + Math.floor((i - 98) / 10) * 18 : 22 + Math.floor(i / 14) * 18
      const ax = 128 + (i % 15) * 18
      const ay = 16 + Math.floor(i / 15) * 18
      return { bx, by, ax, ay, isSenate, isRemoved }
    })
  }, [])

  return (
    <div className="story-panel">
      <div className="story-panel-head">
        <div>
          <div className="story-kicker">2026 Reform Switch</div>
          <h3 className="story-panel-title">
            {after ? 'After 2026: 145 Seats in 1 House (Kurultai)' : 'Before 2026: 148 Seats in 2 Houses'}
          </h3>
          <p className="story-muted" style={{ marginTop: 4 }}>
            Switch between Before and After to see Kazakhstan merge its 98 Mäjilis seats and 50 Senate seats into one 145-seat house.
          </p>
        </div>

        <div className="glass-chamber-switcher" role="group" aria-label="Before and after 2026 merger switch">
          <button
            type="button"
            className={`glass-chamber-tab ${!after ? 'is-active' : ''}`}
            aria-pressed={!after}
            onClick={() => setAfter(false)}
          >
            {!after && <span className="glass-chamber-pill" style={{ background: '#0369A1' }} aria-hidden="true" />}
            <span style={{ position: 'relative', zIndex: 1 }}>Before (148 · 2 Houses)</span>
          </button>
          <button
            type="button"
            className={`glass-chamber-tab ${after ? 'is-active' : ''}`}
            aria-pressed={after}
            onClick={() => setAfter(true)}
          >
            {after && <span className="glass-chamber-pill" style={{ background: '#005F78' }} aria-hidden="true" />}
            <span style={{ position: 'relative', zIndex: 1 }}>After (145 · 1 House)</span>
          </button>
        </div>
      </div>

      <svg viewBox="0 0 520 200" className="story-kz-svg" role="img" aria-label="Kazakhstan 2026 merger diagram">
        {dots.map((d, i) => {
          const x = after ? d.ax : d.bx
          const y = after ? d.ay : d.by
          return (
            <g
              key={i}
              style={{
                transform: `translate(${x}px, ${y}px)`,
                transition: reduced ? 'none' : 'transform 0.45s cubic-bezier(0.22,1,0.36,1)',
              }}
            >
              <circle
                r={d.isRemoved && after ? 4.2 : 5.4}
                fill={d.isRemoved && after ? 'transparent' : d.isSenate ? 'var(--country-secondary, #eab308)' : 'var(--country-primary)'}
                stroke={d.isRemoved ? 'var(--text-muted)' : 'none'}
                strokeWidth={d.isRemoved ? 1.4 : 0}
                opacity={d.isRemoved && after ? 0.45 : 0.92}
              />
            </g>
          )
        })}
      </svg>
    </div>
  )
}

export function ParliamentVisualBuilder({ country }: ParliamentVisualBuilderProps) {
  const { reduced } = useMotion()
  const identity = getCountryIdentity(country)
  const chambers = useMemo(() => {
    const raw = country.legislature.chambers
    if (country.legislature.structure === 'Unicameral') {
      const active = raw.filter((ch) => !ch.suspended)
      return active.length > 0 ? active : raw
    }
    return raw
  }, [country])
  const [chamberIdx, setChamberIdx] = useState(0)
  const safeIdx = chamberIdx < chambers.length ? chamberIdx : 0
  const activeChamber = chambers[safeIdx] ?? chambers[0] ?? null

  const rawSeats =
    activeChamber?.statutory_seats ??
    country.legislature.ipu_raw_seats ??
    country.legislature.elected_seats ??
    0
  const effectiveSeats =
    safeIdx === 0 && country.legislature.elected_seats && country.legislature.elected_seats > 0
      ? country.legislature.elected_seats
      : rawSeats

  const simpleMajority = effectiveSeats > 0 ? Math.floor(effectiveSeats / 2) + 1 : 0
  const superMajority = effectiveSeats > 0 ? Math.ceil((effectiveSeats * 2) / 3) : 0
  const [testSeats, setTestSeats] = useState<number>(simpleMajority)

  useEffect(() => {
    setChamberIdx(0)
  }, [country.iso2])

  useEffect(() => {
    setTestSeats(simpleMajority)
  }, [country.iso2, safeIdx, simpleMajority])

  const COUNTRY_NO_SLIDER = new Set(['SA', 'AE', 'BN', 'QA', 'OM', 'KW', 'CN', 'KP', 'AF', 'MM', 'SY', 'LA', 'VN', 'TM', 'YE'])
  const APPOINTED_UPPER_ISOS = new Set(['BH', 'JO', 'OM', 'KH', 'TH', 'AF', 'MM', 'YE'])
  const isAppointedOrIndirectUpper =
    activeChamber?.role === 'upper_chamber' && APPOINTED_UPPER_ISOS.has(country.iso2)
  const allowSlider =
    effectiveSeats >= 10 &&
    !activeChamber?.suspended &&
    country.emb.emb_model !== 'Consultative / Municipal Framework' &&
    !COUNTRY_NO_SLIDER.has(country.iso2) &&
    !isAppointedOrIndirectUpper

  const dots = useMemo(() => buildArcDots(Math.min(effectiveSeats || 1, 560)), [effectiveSeats])
  const status = getMajorityStatus(testSeats, effectiveSeats || 1)
  const housesWord =
    country.legislature.structure === 'Bicameral'
      ? '2 Houses (Bicameral)'
      : country.legislature.structure === 'Unicameral'
        ? '1 House (Unicameral)'
        : country.legislature.structure

  return (
    <div className="story-stack" aria-label={`Inside the lawmaking chambers of ${country.name}`}>
      <div className="story-section-head">
        <div>
          <div className="story-kicker">{housesWord}</div>
          <h2 className="story-heading">Inside the Lawmaking Chambers</h2>
          <p className="story-muted" style={{ marginTop: 6 }}>
            Divided into <strong style={{ color: 'var(--text)' }}>{formatCleanAdminSentence(country)}</strong>.
          </p>
        </div>

        {chambers.length > 1 && (
          <div role="tablist" aria-label="Switch lawmaking house" className="glass-chamber-switcher">
            {chambers.map((ch, idx) => {
              const isAct = safeIdx === idx
              return (
                <button
                  key={ch.chamber_code || ch.name}
                  type="button"
                  role="tab"
                  aria-selected={isAct}
                  onClick={() => setChamberIdx(idx)}
                  className={`glass-chamber-tab ${isAct ? 'is-active' : ''}`}
                >
                  {isAct && (
                    <motion.span
                      layoutId={`chamber-pill-${country.iso2}`}
                      className="glass-chamber-pill"
                      style={{ background: identity.ctaGradient }}
                      transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 32 }}
                      aria-hidden="true"
                    />
                  )}
                  <span style={{ position: 'relative', zIndex: 1 }}>
                    {idx === 0 ? 'Lower House' : 'Upper House'}
                  </span>
                </button>
              )
            })}
          </div>
        )}
      </div>

      {effectiveSeats > 0 ? (
        <div className="story-parliament-grid">
          <div className="story-panel">
            <div className="story-panel-head">
              <div>
                <div className="story-kicker">{formatChamberRole(activeChamber?.role)}</div>
                <h3 className="story-panel-title">{activeChamber?.name ?? 'Main Chamber'}</h3>
              </div>
              <span className="story-pill-badge tabular-nums">{effectiveSeats} seats</span>
              {effectiveSeats > 560 && (
                <span className="story-pill-badge tabular-nums">1 dot ≈ {Math.round(effectiveSeats / 560)} seats</span>
              )}
            </div>

            <svg viewBox="0 0 520 256" className="story-hemicycle-svg" role="img" aria-label={`${activeChamber?.name ?? 'Chamber'} seat layout`}>
              {dots.map((pt, i) => {
                const filled = allowSlider ? i < Math.round((testSeats / effectiveSeats) * dots.length) : true
                return (
                  <circle
                    key={i}
                    cx={pt.x}
                    cy={pt.y}
                    r={dots.length > 360 ? 3.3 : dots.length > 180 ? 4.4 : 6}
                    fill={filled ? 'var(--country-primary)' : 'rgba(148,163,184,0.28)'}
                    opacity={allowSlider ? 1 : activeChamber?.suspended ? 0.45 : 0.86}
                  />
                )
              })}
              <text x="260" y="216" textAnchor="middle" className="story-hemi-num tabular-nums">
                {allowSlider ? testSeats : effectiveSeats}
              </text>
              <text x="260" y="240" textAnchor="middle" className="story-hemi-sub">
                {allowSlider ? `of ${effectiveSeats} seats` : 'total seats'}
              </text>
            </svg>

            {allowSlider && (
              <div className="story-sim-box">
                <div className="story-sim-top">
                  <span className="story-kicker">Drag to test seat majority</span>
                  <span className="story-sim-badge">Simulation only — not party results</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={effectiveSeats}
                  value={testSeats}
                  onChange={(e) => setTestSeats(Number(e.target.value))}
                  className="story-range"
                  aria-label="Drag to test seat majority"
                />
                <div className="story-sim-marks">
                  <span>0</span>
                  <span className="tabular-nums">Majority Needed to Pass a Law ({simpleMajority} seats)</span>
                  <span className="tabular-nums">2/3 Supermajority ({superMajority} seats)</span>
                  <span className="tabular-nums">{effectiveSeats}</span>
                </div>
                <div className={`story-sim-outcome tone-${status.tone}`}>
                  <strong>{status.label}</strong>
                </div>
              </div>
            )}
          </div>

          <div className="story-panel story-facts-col">
            <div className="story-kicker">Chamber Facts</div>
            <h3 className="story-panel-title">At a Glance</h3>

            <dl className="story-dl">
              <div>
                <dt>House Setup</dt>
                <dd>{housesWord}</dd>
              </div>
              <div>
                <dt>Seats in This House</dt>
                <dd className="tabular-nums">{effectiveSeats}</dd>
              </div>
              <div>
                <dt>Majority Needed to Pass a Law</dt>
                <dd className="tabular-nums">
                  {allowSlider && simpleMajority > 0
                    ? `${simpleMajority} seats`
                    : isAppointedOrIndirectUpper
                      ? 'Appointed / Indirect chamber'
                      : 'Not applicable'}
                </dd>
              </div>
              <div>
                <dt>2/3 Supermajority</dt>
                <dd className="tabular-nums">
                  {allowSlider && superMajority > 0
                    ? `${superMajority} seats`
                    : 'Not applicable'}
                </dd>
              </div>
              <div>
                <dt>Term Length</dt>
                <dd>{formatTermYears(activeChamber?.term_years ?? country.legislature.term_years)}</dd>
              </div>
            </dl>
          </div>
        </div>
      ) : (
        <div className="story-panel">
          <p className="story-muted">No active national seat count is recorded for {country.name}.</p>
        </div>
      )}

      {country.iso2 === 'KZ' && <KazakhstanMergerSwitch />}
    </div>
  )
}
