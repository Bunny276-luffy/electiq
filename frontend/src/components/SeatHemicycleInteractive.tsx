import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { useMotion } from '../context/MotionContext'
import { useAnimatedNumber } from '../hooks/useAnimatedNumber'
import { formatChamberRole } from '../data/countryIdentity'

interface SeatHemicycleInteractiveProps {
  title: string
  subtitle?: string
  totalSeats: number
  electedSeats?: number | null
  accentHex?: string
  allowSimulator?: boolean
}

interface SeatDot {
  id: number
  x: number
  y: number
  row: number
  angle: number
  orderIndex: number
  isReservedOrExtra: boolean
}

export function getMajorityStatus(seats: number, total: number): {
  majority: number
  supermajority: number
  label: string
  tier: 'minority' | 'simple' | 'super'
} {
  const majority = Math.floor(total / 2) + 1
  const supermajority = Math.ceil((total * 2) / 3)
  if (seats >= supermajority) {
    return {
      majority,
      supermajority,
      label: '2/3 Constitutional Amendment Threshold Reached',
      tier: 'super',
    }
  }
  if (seats >= majority) {
    return {
      majority,
      supermajority,
      label: 'Simple Legislative Majority Reached',
      tier: 'simple',
    }
  }
  return {
    majority,
    supermajority,
    label: 'Minority / Hung Chamber',
    tier: 'minority',
  }
}

export function SeatHemicycleInteractive({
  title,
  subtitle,
  totalSeats,
  electedSeats,
  accentHex = 'var(--country-primary)',
  allowSimulator = true,
}: SeatHemicycleInteractiveProps) {
  const { reduced } = useMotion()
  const [hoveredSeat, setHoveredSeat] = useState<SeatDot | null>(null)
  const [hoveredRow, setHoveredRow] = useState<number | null>(null)
  const safeTotal = Math.max(1, Math.min(totalSeats, 3000))
  const hasDistinctElected = electedSeats !== undefined && electedSeats !== null && electedSeats > 0
  const majorityBase = hasDistinctElected ? Math.min(electedSeats, safeTotal) : safeTotal
  const majority = Math.floor(majorityBase / 2) + 1
  const supermajority = Math.ceil((majorityBase * 2) / 3)
  const displayDots = Math.min(safeTotal, 260)
  const scaleFactor = safeTotal / displayDots
  const primaryDisplay = hasDistinctElected ? electedSeats : safeTotal
  const animatedCount = useAnimatedNumber(primaryDisplay, 650)

  const [simEnabled, setSimEnabled] = useState(false)
  const [simSeats, setSimSeats] = useState<number>(majority)

  useEffect(() => {
    setSimSeats(majority)
    setSimEnabled(false)
  }, [title, majority])

  const reservedDots = useMemo(() => {
    if (!hasDistinctElected || electedSeats >= safeTotal) return 0
    return Math.round(((safeTotal - electedSeats) / safeTotal) * displayDots)
  }, [hasDistinctElected, electedSeats, safeTotal, displayDots])

  const dots = useMemo<SeatDot[]>(() => {
    const out: SeatDot[] = []
    const rows = displayDots > 180 ? 7 : displayDots > 90 ? 5 : displayDots > 35 ? 4 : 2
    const cx = 260
    const cy = 228
    const innerR = 78
    const outerR = 198
    const radii: number[] = []
    for (let r = 0; r < rows; r++) {
      radii.push(innerR + (r / (rows - 1)) * (outerR - innerR))
    }
    const sumR = radii.reduce((a, b) => a + b, 0)
    let assigned = 0
    const perRow = radii.map((rad, i) => {
      const n =
        i === rows - 1
          ? displayDots - assigned
          : Math.max(4, Math.round((rad / sumR) * displayDots))
      assigned += n
      return n
    })

    let id = 1
    for (let r = 0; r < rows; r++) {
      const count = Math.max(1, perRow[r])
      const rad = radii[r]
      for (let i = 0; i < count; i++) {
        const theta = Math.PI - (count === 1 ? 0.5 : i / (count - 1)) * Math.PI
        out.push({
          id,
          x: cx + Math.cos(theta) * rad,
          y: cy - Math.sin(theta) * rad,
          row: r + 1,
          angle: theta,
          orderIndex: 0,
          isReservedOrExtra: id > displayDots - reservedDots,
        })
        id++
      }
    }
    // Sort left-to-right by angle so coalition simulator sweeps smoothly across the chamber
    const sorted = [...out].sort((a, b) => b.angle - a.angle)
    sorted.forEach((d, idx) => {
      d.orderIndex = idx
    })
    return out
  }, [displayDots, reservedDots])

  const activeSimDotCutoff = Math.round((simSeats / majorityBase) * displayDots)
  const simStatus = getMajorityStatus(simSeats, majorityBase)
  const simPct = Math.round((simSeats / majorityBase) * 100)
  const majPct = (majority / majorityBase) * 100
  const supPct = (supermajority / majorityBase) * 100

  const electedPct = Math.round(
    ((safeTotal - (hasDistinctElected ? Math.max(0, safeTotal - electedSeats) : 0)) / safeTotal) * 100
  )

  const secondaryColor = 'var(--text-muted)'
  const cleanSubtitle = subtitle ? formatChamberRole(subtitle) : undefined
  const showSimControls = allowSimulator && majorityBase >= 12

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12, flexWrap: 'wrap' }}>
        <div>
          <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem', fontWeight: 600 }}>{title}</h4>
          {cleanSubtitle && (
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 2 }}>
              {cleanSubtitle}
            </div>
          )}
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <span
            className="tabular-nums"
            style={{
              fontSize: '0.75rem',
              fontWeight: 600,
              color: 'var(--country-primary)',
              padding: '3px 9px',
              borderRadius: 0,
              border: '1px solid var(--country-primary)',
              letterSpacing: '0.03em',
            }}
          >
            Majority: {majority} seats
          </span>
          <span
            className="tabular-nums"
            style={{
              fontSize: '0.75rem',
              fontWeight: 500,
              color: 'var(--text-muted)',
              padding: '3px 9px',
              border: '1px solid var(--border-strong)',
            }}
          >
            2/3: {supermajority}
          </span>
          <span className="tabular-nums" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            {scaleFactor > 1.05 ? `1 dot ≈ ${scaleFactor.toFixed(1)} seats` : '1:1 seats'}
          </span>
        </div>
      </div>

      <svg
        viewBox="0 0 520 262"
        style={{ width: '100%', height: 'auto', display: 'block', overflow: 'visible' }}
        role="img"
        aria-label={`Animated parliamentary hemicycle representing ${majorityBase} active seats with ${majority}-seat majority threshold`}
      >
        <path d="M 60 228 A 200 200 0 0 1 460 228" fill="none" stroke="var(--border)" strokeWidth="1" strokeDasharray="3 5" />
        <path d="M 182 228 A 78 78 0 0 1 338 228" fill="none" stroke="var(--border)" strokeWidth="1" />

        {/* Ink-Pour Cascade Seat Dots */}
        {dots.map((dot, idx) => {
          const isHov = hoveredSeat?.id === dot.id
          const rowHighlighted = hoveredRow !== null && dot.row === hoveredRow
          const inCoalition = !simEnabled || dot.orderIndex < activeSimDotCutoff
          const waveDelay = reduced ? 0 : Math.min(((Math.PI - dot.angle) / Math.PI) * 0.42 + dot.row * 0.035, 0.7)
          const fill = simEnabled
            ? inCoalition
              ? accentHex
              : 'transparent'
            : dot.isReservedOrExtra
              ? secondaryColor
              : accentHex

          return (
            <motion.circle
              key={`${title}-${dot.id}`}
              cx={dot.x}
              cy={dot.y}
              r={isHov ? 6.4 : rowHighlighted ? 5.0 : 4.1}
              fill={fill}
              stroke={simEnabled && !inCoalition ? 'var(--border-strong)' : 'none'}
              strokeWidth={simEnabled && !inCoalition ? 1 : 0}
              fillOpacity={
                simEnabled
                  ? inCoalition
                    ? 0.94
                    : 0
                  : hoveredRow !== null && !rowHighlighted
                    ? 0.25
                    : dot.isReservedOrExtra
                      ? 0.8
                      : 0.92
              }
              initial={reduced ? undefined : { opacity: 0, scale: 0.15 }}
              whileInView={reduced ? undefined : { opacity: 1, scale: 1 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.28, delay: waveDelay }}
              style={{
                cursor: 'pointer',
                transformOrigin: `${dot.x}px ${dot.y}px`,
              }}
              onMouseEnter={() => {
                setHoveredSeat(dot)
                setHoveredRow(dot.row)
              }}
              onMouseLeave={() => {
                setHoveredSeat(null)
                setHoveredRow(null)
              }}
              className={idx % 2 === 0 && !reduced && !simEnabled ? 'hemicycle-dot' : undefined}
            />
          )
        })}

        {/* Crisp 50% + 1 Simple Majority Ink Threshold Line */}
        <motion.line
          x1="260"
          y1="22"
          x2="260"
          y2="148"
          stroke="var(--text)"
          strokeWidth="1.6"
          strokeDasharray="4 3"
          initial={reduced ? undefined : { pathLength: 0, opacity: 0 }}
          whileInView={reduced ? undefined : { pathLength: 1, opacity: 0.9 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65, delay: 0.15 }}
          style={{ pointerEvents: 'none' }}
        />
        <text x="260" y="14" textAnchor="middle" fontSize="12" fontWeight="600" fill="var(--text)">
          50% + 1 ({majority})
        </text>

        {/* Crisp 2/3 Supermajority Ink Threshold Marker */}
        {showSimControls && (
          <g style={{ pointerEvents: 'none' }}>
            <line
              x1={260 + Math.cos(Math.PI / 3) * 78}
              y1={228 - Math.sin(Math.PI / 3) * 78}
              x2={260 + Math.cos(Math.PI / 3) * 204}
              y2={228 - Math.sin(Math.PI / 3) * 204}
              stroke="var(--country-primary)"
              strokeWidth="1.2"
              strokeDasharray="2 3"
              opacity="0.72"
            />
            <text
              x={260 + Math.cos(Math.PI / 3) * 212}
              y={228 - Math.sin(Math.PI / 3) * 212}
              textAnchor="start"
              fontSize="12"
              fill="var(--country-primary)"
              fontWeight="600"
            >
              2/3 ({supermajority})
            </text>
          </g>
        )}

        <text
          x="260"
          y="196"
          textAnchor="middle"
          fontSize="40"
          fontFamily="var(--font-serif)"
          fontWeight="600"
          fill="var(--text)"
        >
          {simEnabled ? simSeats : animatedCount}
        </text>
        <text x="260" y="218" textAnchor="middle" fontSize="12" letterSpacing="0.8" fill="var(--text-muted)">
          {simEnabled
            ? `SIMULATED · ${simPct}% OF ${majorityBase}`
            : hasDistinctElected && electedSeats !== safeTotal
              ? `ELECTED · ${safeTotal} CAP`
              : 'STATUTORY SEATS'}
        </text>
      </svg>

      {/* Hypothetical Majority Simulator Scrubber (for elected multi-member chambers) */}
      {showSimControls && (
        <div className="hemicycle-sim-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <span className="eyebrow-ink" style={{ color: 'var(--text)', fontWeight: 700 }}>
              Hypothetical Seat Simulation (Not Party Results)
            </span>
            <button
              type="button"
              className="arch-cycle-btn"
              onClick={() => {
                setSimEnabled(false)
                setSimSeats(majority)
              }}
            >
              Reset ({majority})
            </button>
          </div>

          <div style={{ position: 'relative', padding: '14px 0 8px' }}>
            <div className="sim-threshold-tick" style={{ left: `${majPct}%` }} aria-hidden="true">
              <span>{majority}</span>
            </div>
            <div className="sim-threshold-tick is-super" style={{ left: `${supPct}%` }} aria-hidden="true">
              <span>{supermajority}</span>
            </div>
            <input
              type="range"
              min={0}
              max={majorityBase}
              value={simSeats}
              aria-label={`Hypothetical seat allocation simulator for ${title}`}
              className="editorial-range"
              onChange={(e) => {
                setSimEnabled(true)
                setSimSeats(Number(e.target.value))
              }}
            />
          </div>

          <div
            className="sim-outcome-bar"
            data-sim-tier={simStatus.tier}
            aria-live="polite"
          >
            <strong className="tabular-nums" style={{ color: simStatus.tier === 'minority' ? 'var(--text-muted)' : 'var(--country-primary)' }}>
              {simSeats} / {majorityBase} seats ({simPct}%)
            </strong>
            <span style={{ color: 'var(--text)', fontWeight: 600 }}>
              {simStatus.label}
            </span>
          </div>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ height: 4, borderRadius: 0, background: 'var(--border)', overflow: 'hidden', display: 'flex' }}>
          <div style={{ width: `${electedPct}%`, background: accentHex }} />
          {electedPct < 100 && <div style={{ flex: 1, background: secondaryColor }} />}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.78rem', color: 'var(--text-muted)', flexWrap: 'wrap', gap: 8 }}>
          <span>
            {hoveredSeat
              ? `Seat Marker #${hoveredSeat.id} · Row ${hoveredSeat.row} — ${
                  hoveredSeat.isReservedOrExtra ? 'Reserved / Nominated / Vacant Statutory' : 'Primary / Elected Seat'
                }`
              : 'Hover any seat marker to pulse its chamber row & inspect tier'}
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 12 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: accentHex }} /> Primary
            </span>
            {reservedDots > 0 && (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: secondaryColor }} /> Reserved / Vacant
              </span>
            )}
          </span>
        </div>
      </div>
    </div>
  )
}
