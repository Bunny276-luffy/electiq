import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { formatCleanAdminSentence, formatTermYears, getCleanAdminPair } from '../../data/electoralData'
import { formatChamberRole } from '../../data/countryIdentity'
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
  const cx = 360
  const cy = 286
  const rMin = 112
  const rMax = 258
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

function buildMajlisRingDots(totalSeats: number): Array<{ x: number; y: number }> {
  const count = Math.min(Math.max(totalSeats, 1), 240)
  const rings = count <= 50 ? 2 : count <= 110 ? 3 : 4
  const cx = 360
  const cy = 166
  const rMin = 62
  const rMax = 138
  const radii = Array.from({ length: rings }, (_, i) => rMin + ((rMax - rMin) * i) / Math.max(1, rings - 1))
  const totalLen = radii.reduce((a, b) => a + b, 0)
  const ringCounts = radii.map((r) => Math.max(6, Math.round((r / totalLen) * count)))

  let diff = count - ringCounts.reduce((a, b) => a + b, 0)
  let ri = rings - 1
  while (diff !== 0) {
    if (diff > 0) {
      ringCounts[ri] += 1
      diff -= 1
    } else if (ringCounts[ri] > 6) {
      ringCounts[ri] -= 1
      diff += 1
    }
    ri = ri === 0 ? rings - 1 : ri - 1
  }

  const pts: Array<{ x: number; y: number }> = []
  ringCounts.forEach((n, rIdx) => {
    const r = radii[rIdx]
    for (let j = 0; j < n; j++) {
      const angle = (j / n) * Math.PI * 2 - Math.PI / 2
      pts.push({ x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) })
    }
  })
  return pts
}

function buildMiniArc(count: number, cx: number, cy: number, rMin: number, rMax: number, rows: number): Array<{ x: number; y: number }> {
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
  return pts
}

function polarToCartesian(cx: number, cy: number, r: number, angleRad: number) {
  return { x: cx + r * Math.cos(angleRad), y: cy - r * Math.sin(angleRad) }
}

function describeHemicycleArc(cx: number, cy: number, r: number, fraction: number): string {
  const clamped = Math.max(0.01, Math.min(1, fraction))
  const start = polarToCartesian(cx, cy, r, Math.PI)
  const endAngle = Math.PI - clamped * Math.PI
  const end = polarToCartesian(cx, cy, r, endAngle)
  return `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} A ${r} ${r} 0 0 1 ${end.x.toFixed(1)} ${end.y.toFixed(1)}`
}

/**
 * Continuously animated Commission-to-Parliament Live Flow Diagram.
 * Visually shows how the Election Commission drives rolls -> ballots -> verified count -> seated assembly.
 */
function CommissionLiveFlow({ country, seatCount }: { country: CountryRecord; seatCount: number }) {
  const { reduced } = useMotion()
  const isConsultative = ['SA', 'BN', 'QA', 'AE', 'AF'].includes(country.iso2)
  const stages = isConsultative
    ? [
        { k: '01', title: 'Constitutional Frame', sub: country.emb.name.split('(')[0].trim() },
        { k: '02', title: 'Nomination / Roll', sub: country.iso2 === 'AE' ? 'Electoral College' : 'Royal / Advisory' },
        { k: '03', title: 'Verification', sub: country.emb.emb_model.split(' ')[0] },
        { k: '04', title: 'Council Seated', sub: seatCount > 0 ? `${seatCount} seats` : 'Inactive' },
      ]
    : [
        { k: '01', title: 'Election Commission', sub: country.emb.emb_model.split(' ')[0] + ' Authority' },
        { k: '02', title: 'Districts & Ballots', sub: formatCleanAdminSentence(country).split('(')[0].trim() },
        { k: '03', title: 'Verified Count', sub: country.legislature.electoral_system_type.split('(')[0].trim() },
        { k: '04', title: 'Assembly Seated', sub: seatCount > 0 ? `${seatCount} seats` : 'Inactive' },
      ]

  return (
    <div className="commission-flow-stage" aria-label={`Live flow from ${country.emb.name} to parliament`}>
      <div className="commission-flow-grid">
        {stages.map((st, idx) => (
          <div key={st.k} className="commission-flow-node">
            <span className="commission-flow-idx tabular-nums">{st.k}</span>
            <div className="commission-flow-copy">
              <strong>{st.title}</strong>
              <span>{st.sub}</span>
            </div>
            {idx < 3 && (
              <div className="commission-flow-track" aria-hidden="true">
                <span className="commission-flow-rail" />
                {!reduced && (
                  <motion.span
                    className="commission-flow-pulse"
                    animate={{ left: ['0%', '100%'], opacity: [0, 1, 1, 0] }}
                    transition={{
                      duration: 2.2,
                      repeat: Infinity,
                      delay: idx * 0.45,
                      ease: 'easeInOut',
                    }}
                  />
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

function KazakhstanMergerSwitch() {
  const { reduced } = useMotion()
  const [after, setAfter] = useState(false)
  const dots = useMemo(() => {
    const beforeMajilis = buildMiniArc(98, 174, 186, 48, 122, 5)
    const beforeSenate = buildMiniArc(50, 424, 186, 42, 98, 4)
    const afterUnified = buildMiniArc(145, 300, 194, 62, 154, 6)

    const merged: Array<{ bx: number; by: number; ax: number; ay: number; isSenate: boolean; isRemoved: boolean }> = []
    for (let i = 0; i < 98; i++) {
      merged.push({
        bx: beforeMajilis[i].x,
        by: beforeMajilis[i].y,
        ax: afterUnified[i].x,
        ay: afterUnified[i].y,
        isSenate: false,
        isRemoved: false,
      })
    }
    for (let i = 0; i < 50; i++) {
      const isRemoved = i >= 47
      merged.push({
        bx: beforeSenate[i].x,
        by: beforeSenate[i].y,
        ax: isRemoved ? 276 + (i - 47) * 24 : afterUnified[98 + i].x,
        ay: isRemoved ? 236 : afterUnified[98 + i].y,
        isSenate: true,
        isRemoved,
      })
    }
    return merged
  }, [])

  return (
    <div className="arch-open-band kz-merger-panel">
      <div className="arch-band-head">
        <div>
          <div className="story-kicker">2026 Reform Switch · 2 Arcs → 1 Arc</div>
          <h3 className="arch-band-title">
            {after ? 'After 2026: 145 Seats in 1 House (Kurultai)' : 'Before 2026: 148 Seats in 2 Houses'}
          </h3>
          <p className="story-muted" style={{ marginTop: 4 }}>
            Watch Kazakhstan’s 98 Mäjilis seats and 50 Senate seats glide into one unified 145-seat Kurultai hemicycle.
          </p>
        </div>

        <div className="arch-pill-switcher" role="group" aria-label="Before and after 2026 merger switch">
          <button
            type="button"
            className={`arch-tab-btn ${!after ? 'is-active' : ''}`}
            aria-pressed={!after}
            onClick={() => setAfter(false)}
          >
            Before (148 · 2 Houses)
          </button>
          <button
            type="button"
            className={`arch-tab-btn ${after ? 'is-active' : ''}`}
            aria-pressed={after}
            onClick={() => setAfter(true)}
          >
            After (145 · 1 House)
          </button>
        </div>
      </div>

      <svg viewBox="0 0 600 264" className="story-kz-svg" role="img" aria-label="Kazakhstan 2026 two-arc to single-arc hemicycle merger">
        <path
          d="M 52 186 A 122 122 0 0 1 296 186"
          fill="none"
          stroke="var(--border-strong)"
          strokeWidth="1"
          strokeDasharray="3 6"
          opacity={after ? 0 : 0.7}
          style={{ transition: reduced ? 'none' : 'opacity 0.4s ease' }}
        />
        <path
          d="M 326 186 A 98 98 0 0 1 522 186"
          fill="none"
          stroke="var(--border-strong)"
          strokeWidth="1"
          strokeDasharray="3 6"
          opacity={after ? 0 : 0.7}
          style={{ transition: reduced ? 'none' : 'opacity 0.4s ease' }}
        />
        <path
          d="M 146 194 A 154 154 0 0 1 454 194"
          fill="none"
          stroke="var(--country-primary)"
          strokeWidth="1.2"
          strokeDasharray="4 6"
          opacity={after ? 0.55 : 0}
          style={{ transition: reduced ? 'none' : 'opacity 0.45s ease' }}
        />

        {dots.map((d, i) => {
          const x = after ? d.ax : d.bx
          const y = after ? d.ay : d.by
          return (
            <g
              key={i}
              style={{
                transform: `translate(${x}px, ${y}px)`,
                transition: reduced ? 'none' : 'transform 0.65s cubic-bezier(0.22,1,0.36,1)',
                transitionDelay: reduced ? '0ms' : `${(i % 12) * 12}ms`,
              }}
            >
              <circle
                r={d.isRemoved && after ? 3.8 : 4.5}
                fill={d.isRemoved && after ? 'transparent' : d.isSenate ? 'var(--country-secondary, #eab308)' : 'var(--country-primary)'}
                stroke={d.isRemoved ? 'var(--text-muted)' : 'none'}
                strokeWidth={d.isRemoved ? 1.3 : 0}
                opacity={d.isRemoved && after ? 0.48 : 0.92}
              />
            </g>
          )
        })}

        <g opacity={after ? 0 : 1} style={{ transition: reduced ? 'none' : 'opacity 0.35s ease' }}>
          <text x="174" y="214" textAnchor="middle" className="kz-arc-label">MÄJILIS · 98 SEATS</text>
          <text x="424" y="214" textAnchor="middle" className="kz-arc-label is-senate">SENATE · 50 SEATS</text>
        </g>
        <g opacity={after ? 1 : 0} style={{ transition: reduced ? 'none' : 'opacity 0.45s ease' }}>
          <text x="300" y="216" textAnchor="middle" className="kz-arc-label">KURULTAI · 145 SEATS</text>
          <text x="300" y="254" textAnchor="middle" className="kz-arc-sub">3 seats reduced in 2026 merger</text>
        </g>
      </svg>
    </div>
  )
}

export function ParliamentVisualBuilder({ country }: ParliamentVisualBuilderProps) {
  const { reduced } = useMotion()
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
  const [quorumMode, setQuorumMode] = useState<'simple' | 'super' | 'full'>('simple')

  useEffect(() => {
    setChamberIdx(0)
    setQuorumMode('simple')
  }, [country.iso2])

  const COUNTRY_NO_QUORUM = new Set(['SA', 'AE', 'BN', 'QA', 'OM', 'KW', 'CN', 'KP', 'AF', 'MM', 'SY', 'LA', 'VN', 'TM', 'YE'])
  const APPOINTED_UPPER_ISOS = new Set(['BH', 'JO', 'OM', 'KH', 'TH', 'AF', 'MM', 'YE'])
  const isAppointedOrIndirectUpper =
    activeChamber?.role === 'upper_chamber' && APPOINTED_UPPER_ISOS.has(country.iso2)
  const allowQuorum =
    effectiveSeats >= 10 &&
    !activeChamber?.suspended &&
    country.emb.emb_model !== 'Consultative / Municipal Framework' &&
    !COUNTRY_NO_QUORUM.has(country.iso2) &&
    !isAppointedOrIndirectUpper

  const activeThresholdSeats =
    quorumMode === 'super' ? superMajority : quorumMode === 'full' ? effectiveSeats : simpleMajority
  const activeFraction = effectiveSeats > 0 ? activeThresholdSeats / effectiveSeats : 1

  const isMajlisRadial = ['SA', 'AE', 'QA', 'OM', 'BN'].includes(country.iso2)
  const dots = useMemo(
    () =>
      isMajlisRadial
        ? buildMajlisRingDots(Math.min(effectiveSeats || 1, 240))
        : buildArcDots(Math.min(effectiveSeats || 1, 560)),
    [effectiveSeats, isMajlisRadial]
  )

  const housesWord =
    country.legislature.structure === 'Bicameral'
      ? '2 Houses (Bicameral)'
      : country.legislature.structure === 'Unicameral'
        ? '1 House (Unicameral)'
        : country.legislature.structure

  const chamberRoleLabel = isMajlisRadial
    ? 'Consultative Council'
    : country.legislature.structure === 'Unicameral'
      ? 'Unicameral Assembly'
      : formatChamberRole(activeChamber?.role)

  const adminPair = getCleanAdminPair(country)

  return (
    <div className="open-chamber-stage" aria-label={`Inside the lawmaking chambers of ${country.name}`}>
      <div className="story-section-head">
        <div>
          <div className="story-kicker">{housesWord} · Architectural Floorplan</div>
          <h2 className="story-heading">Inside the Lawmaking Chambers</h2>
          <p className="story-muted" style={{ marginTop: 6 }}>
            Divided into <strong style={{ color: 'var(--text)' }}>{formatCleanAdminSentence(country)}</strong>.
          </p>
        </div>

        {chambers.length > 1 && (
          <div role="tablist" aria-label="Switch lawmaking house" className="arch-pill-switcher">
            {chambers.map((ch, idx) => {
              const isAct = safeIdx === idx
              return (
                <button
                  key={ch.chamber_code || ch.name}
                  type="button"
                  role="tab"
                  aria-selected={isAct}
                  onClick={() => setChamberIdx(idx)}
                  className={`arch-tab-btn ${isAct ? 'is-active' : ''}`}
                >
                  {idx === 0 ? 'Lower House' : 'Upper House'}
                </button>
              )
            })}
          </div>
        )}
      </div>

      {/* Continuously Animated Commission-to-Parliament Live Flow */}
      <CommissionLiveFlow country={country} seatCount={effectiveSeats} />

      {/* Open-Canvas Architectural Amphitheater / 360° Majlis Crest (ZERO SaaS Boxes!) */}
      {effectiveSeats > 0 ? (
        <div className={`arch-canvas-arena ${isMajlisRadial ? 'is-majlis' : ''}`}>
          <div className="arch-chamber-topline">
            <div>
              <span className="story-kicker">{chamberRoleLabel}</span>
              <h3 className="arch-chamber-name">{activeChamber?.name ?? 'Main Chamber'}</h3>
            </div>
            {allowQuorum && (
              <div className="arch-quorum-pills" role="group" aria-label="Select legislative quorum threshold">
                <button
                  type="button"
                  className={`arch-quorum-btn ${quorumMode === 'simple' ? 'is-active' : ''}`}
                  aria-pressed={quorumMode === 'simple'}
                  onClick={() => setQuorumMode('simple')}
                >
                  Majority · {simpleMajority}
                </button>
                <button
                  type="button"
                  className={`arch-quorum-btn ${quorumMode === 'super' ? 'is-active' : ''}`}
                  aria-pressed={quorumMode === 'super'}
                  onClick={() => setQuorumMode('super')}
                >
                  2/3 Supermajority · {superMajority}
                </button>
                <button
                  type="button"
                  className={`arch-quorum-btn ${quorumMode === 'full' ? 'is-active' : ''}`}
                  aria-pressed={quorumMode === 'full'}
                  onClick={() => setQuorumMode('full')}
                >
                  Full House · {effectiveSeats}
                </button>
              </div>
            )}
          </div>

          {isMajlisRadial ? (
            <svg
              viewBox="0 0 720 332"
              className="arch-blueprint-svg story-majlis-svg"
              role="img"
              aria-label={`${activeChamber?.name ?? 'Consultative Council'} 360 degree circular council layout`}
            >
              {/* Crisp Architectural Crosshairs & Concentric Blueprint Rings */}
              <line x1="160" y1="166" x2="560" y2="166" stroke="var(--border)" strokeWidth="0.8" />
              <line x1="360" y1="14" x2="360" y2="318" stroke="var(--border)" strokeWidth="0.8" />
              <g transform="translate(360, 166)">
                <motion.circle
                  cx="0"
                  cy="0"
                  r="152"
                  fill="none"
                  stroke="var(--country-secondary)"
                  strokeWidth="1"
                  strokeDasharray="4 10"
                  animate={reduced ? undefined : { rotate: 360 }}
                  transition={{ duration: 90, repeat: Infinity, ease: 'linear' }}
                  opacity="0.55"
                />
              </g>
              <circle cx="360" cy="166" r="102" fill="none" stroke="var(--border-strong)" strokeWidth="0.8" opacity="0.5" />
              <circle cx="360" cy="166" r="48" fill="none" stroke="var(--country-primary)" strokeWidth="1.4" />
              {dots.map((pt, i) => (
                <circle
                  key={i}
                  cx={pt.x}
                  cy={pt.y}
                  r={dots.length > 140 ? 4.2 : 5.4}
                  fill={i % 2 === 0 ? 'var(--country-primary)' : 'var(--country-secondary)'}
                  opacity={activeChamber?.suspended ? 0.4 : 0.92}
                />
              ))}
              <text x="360" y="164" textAnchor="middle" className="arch-center-num tabular-nums">
                {effectiveSeats}
              </text>
              <text x="360" y="183" textAnchor="middle" className="arch-center-sub">
                360° MAJLIS
              </text>
            </svg>
          ) : (
            <svg
              viewBox="0 0 720 318"
              className="arch-blueprint-svg"
              role="img"
              aria-label={`${activeChamber?.name ?? 'Chamber'} architectural floorplan`}
            >
              {/* Hairline Architectural Construction Arcs & Axis */}
              <line x1="68" y1="286" x2="652" y2="286" stroke="var(--border-strong)" strokeWidth="0.9" />
              <line x1="360" y1="18" x2="360" y2="286" stroke="var(--border)" strokeWidth="0.7" strokeDasharray="3 7" />
              <circle cx="360" cy="286" r="270" fill="none" stroke="var(--border)" strokeWidth="0.8" />
              <circle cx="360" cy="286" r="78" fill="none" stroke="var(--border-strong)" strokeWidth="0.9" />

              {/* Animated Sweeping Quorum Arc */}
              {allowQuorum && (
                <motion.path
                  d={describeHemicycleArc(360, 286, 270, activeFraction)}
                  fill="none"
                  stroke={quorumMode === 'super' ? 'var(--country-secondary)' : 'var(--country-primary)'}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  initial={reduced ? undefined : { pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: reduced ? 0 : 0.65, ease: [0.22, 1, 0.36, 1] }}
                />
              )}

              {/* Seats */}
              {dots.map((pt, i) => {
                const filled = allowQuorum
                  ? i < Math.round(activeFraction * dots.length)
                  : true
                return (
                  <circle
                    key={i}
                    cx={pt.x}
                    cy={pt.y}
                    r={dots.length > 360 ? 3.5 : dots.length > 180 ? 4.6 : 6.2}
                    fill={
                      filled
                        ? quorumMode === 'super' && allowQuorum
                          ? 'var(--country-secondary)'
                          : 'var(--country-primary)'
                        : 'rgba(148,163,184,0.22)'
                    }
                    opacity={activeChamber?.suspended ? 0.38 : 0.96}
                    style={{ transition: reduced ? 'none' : 'fill 0.32s ease, opacity 0.32s ease' }}
                  />
                )
              })}

              {/* Center Architectural Callout */}
              <text x="360" y="250" textAnchor="middle" className="arch-center-num tabular-nums">
                {allowQuorum ? activeThresholdSeats : effectiveSeats}
              </text>
              <text x="360" y="272" textAnchor="middle" className="arch-center-sub tabular-nums">
                {allowQuorum
                  ? quorumMode === 'super'
                    ? `2/3 SUPERMAJORITY · OF ${effectiveSeats}`
                    : quorumMode === 'full'
                      ? `FULL CHAMBER SEATS`
                      : `MAJORITY · OF ${effectiveSeats}`
                  : `TOTAL ${chamberRoleLabel.toUpperCase()} SEATS`}
              </text>
            </svg>
          )}

          {/* Crisp Single-Row Open-Canvas Statutory Ledger (replaces redundant "CHAMBER FACTS" card!) */}
          <dl className="arch-ledger-strip">
            <div>
              <dt>Structure</dt>
              <dd>{housesWord}</dd>
            </div>
            <div>
              <dt>Seats</dt>
              <dd className="tabular-nums">{effectiveSeats}</dd>
            </div>
            <div>
              <dt>Majority Threshold</dt>
              <dd className="tabular-nums">
                {allowQuorum ? `Majority Needed to Pass a Law (${simpleMajority} seats)` : isAppointedOrIndirectUpper ? 'Appointed / Indirect' : 'Not applicable'}
              </dd>
            </div>
            <div>
              <dt>2/3 Supermajority</dt>
              <dd className="tabular-nums">{allowQuorum ? `${superMajority} seats` : 'Not applicable'}</dd>
            </div>
            <div>
              <dt>Term Cycle</dt>
              <dd>{formatTermYears(activeChamber?.term_years ?? country.legislature.term_years)}</dd>
            </div>
          </dl>

          {effectiveSeats > 560 && !isMajlisRadial && (
            <p className="story-muted" style={{ fontSize: '0.78rem', marginTop: 8 }}>
              Scale note: 1 blueprint point ≈ {Math.round(effectiveSeats / 560)} statutory seats.
            </p>
          )}
        </div>
      ) : (
        <div className="arch-open-band">
          <p className="story-muted">No active national seat count is recorded for {country.name}.</p>
        </div>
      )}

      {country.iso2 === 'KZ' && <KazakhstanMergerSwitch />}

      {/* Minimal Open-Canvas Administrative Units Line */}
      <div className="arch-admin-strip">
        <span className="story-kicker">Administrative Units</span>
        <strong className="arch-admin-val">{country.admin_divisions_count}</strong>
        <span className="story-muted">{adminPair.detail}</span>
      </div>
    </div>
  )
}
