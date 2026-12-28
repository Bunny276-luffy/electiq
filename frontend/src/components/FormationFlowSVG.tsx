import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Pause, Play } from 'lucide-react'
import { formatFoundedYear, formatPrimarySeats } from '../data/electoralData'
import { useMotion } from '../context/MotionContext'
import type { CountryRecord } from '../types/electiq'

interface FormationFlowSVGProps {
  country: CountryRecord
}

const ROMANS = ['I', 'II', 'III', 'IV'] as const

/**
 * Architectural horizontal/stepped schematic for Chapter III (How It Formed).
 * Sharp numbered editorial tabs (I · II · III · IV), crisp orthogonal hairline connectors
 * with a subtle traveling ink-dot indicator, and clean serif/sans-serif typographic columns below.
 */
export function FormationFlowSVG({ country }: FormationFlowSVGProps) {
  const { reduced } = useMotion()
  const [activeIdx, setActiveIdx] = useState(0)
  const [autoCycle, setAutoCycle] = useState(true)
  const [userPaused, setUserPaused] = useState(false)

  useEffect(() => {
    setActiveIdx(0)
    setUserPaused(false)
  }, [country.iso2])

  const isConsultative = country.emb.emb_model === 'Consultative / Municipal Framework'
  const isGov = country.emb.emb_model === 'Governmental / Ministry'
  const isMixed = country.emb.emb_model === 'Mixed Supervisory'

  const nodes = [
    {
      num: '01',
      roman: ROMANS[0],
      label: 'Legal Mandate',
      sub: `Founded ${formatFoundedYear(country.emb.founded_year)}`,
      detail: country.emb.constitutional_basis,
      foot: 'Constitutional & statutory foundation',
      metaLabel: 'Charter Era',
      metaValue: formatFoundedYear(country.emb.founded_year),
    },
    {
      num: '02',
      roman: ROMANS[1],
      label: isConsultative
        ? 'Selection / Decree'
        : isMixed
          ? 'Dual Oversight'
          : isGov
            ? 'Executive / Diet'
            : 'Selection Panel',
      sub: country.emb.emb_model.split(' ')[0],
      detail: country.emb.commissioner_appointment,
      foot: 'Appointment & oversight rule',
      metaLabel: 'Model Type',
      metaValue: country.emb.emb_model,
    },
    {
      num: '03',
      roman: ROMANS[2],
      label: 'Authority',
      sub: country.capital,
      detail: country.emb.name,
      foot: `Seat of administration: ${country.capital}`,
      metaLabel: 'Headquarters',
      metaValue: country.capital,
    },
    {
      num: '04',
      roman: ROMANS[3],
      label: isConsultative ? 'Council Output' : 'Assembly',
      sub: formatPrimarySeats(country),
      detail: `${country.legislature.electoral_system_type} · ${country.legislature.voting_method}`,
      foot: `${country.legislature.structure} · ${formatPrimarySeats(country)}`,
      metaLabel: 'Structure',
      metaValue: `${country.legislature.structure} (${formatPrimarySeats(country)})`,
    },
  ]

  useEffect(() => {
    if (reduced || !autoCycle || userPaused) return
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % nodes.length)
    }, 4800)
    return () => window.clearInterval(timer)
  }, [reduced, autoCycle, userPaused, nodes.length])

  const handleSelectNode = (idx: number) => {
    setActiveIdx(idx)
    setUserPaused(true)
  }

  // Orthogonal stepped station coordinates matching the 4 equal editorial columns (12.5%, 37.5%, 62.5%, 87.5%)
  const stations = [
    { x: 115, y: 58 },
    { x: 345, y: 40 },
    { x: 575, y: 26 },
    { x: 805, y: 40 },
  ]
  const mainRailPath =
    `M ${stations[0].x} ${stations[0].y} ` +
    `H 230 V ${stations[1].y} H ${stations[1].x} ` +
    `H 460 V ${stations[2].y} H ${stations[2].x} ` +
    `H 690 V ${stations[3].y} H ${stations[3].x}`
  const returnRailPath = `M ${stations[3].x} ${stations[3].y + 12} V 84 H ${stations[0].x} V ${stations[0].y + 12}`

  const active = nodes[activeIdx]

  return (
    <div
      className="arch-schematic"
      role="region"
      aria-label={`Architectural appointment schematic for ${country.emb.name}`}
    >
      {/* Top schematic header */}
      <div className="arch-schematic-head">
        <span className="eyebrow-ink">Architectural Appointment Schematic · I – IV</span>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            Select a numbered plate to inspect
          </span>
          {!reduced && (
            <button
              type="button"
              className="arch-cycle-btn"
              onClick={() => {
                setAutoCycle((v) => !v)
                setUserPaused(false)
              }}
              aria-label={autoCycle && !userPaused ? 'Pause stage cycle' : 'Auto-cycle stages'}
            >
              {autoCycle && !userPaused ? <Pause size={12} aria-hidden="true" /> : <Play size={12} aria-hidden="true" />}
              <span>{autoCycle && !userPaused ? 'Cycling' : 'Cycle'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Sharp numbered editorial tabs I · II · III · IV */}
      <div className="arch-tabs" role="tablist" aria-label="Formation schematic stage tabs">
        {nodes.map((node, idx) => {
          const isActive = activeIdx === idx
          return (
            <button
              key={node.num}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-label={`${node.num} ${node.label}`}
              onMouseDown={(e) => {
                if (e.button === 1) e.preventDefault()
              }}
              onClick={() => handleSelectNode(idx)}
              className={`arch-tab ${isActive ? 'active' : ''}`}
            >
              <div className="arch-tab-num-row">
                <span className="arch-tab-roman">{node.roman}</span>
                <span className="arch-tab-code tabular-nums">{node.num}</span>
              </div>
              <div className="arch-tab-label">{node.label}</div>
              <div className="arch-tab-sub">{node.sub}</div>
              {isActive && (
                <motion.span
                  layoutId={`formation-arch-rule-${country.iso2}`}
                  className="arch-tab-active-rule"
                  transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                />
              )}
            </button>
          )
        })}
      </div>

      {/* Crisp orthogonal stepped hairline connectors + subtle traveling ink-dot indicator */}
      <div className="arch-rail-wrap" aria-hidden="true">
        <svg viewBox="0 0 920 108" className="arch-rail-svg">
          {/* Vertical hairline drop ticks linking tabs to stepped stations */}
          {stations.map((st, idx) => (
            <line
              key={`tick-${idx}`}
              x1={st.x}
              y1="0"
              x2={st.x}
              y2={st.y - 6}
              stroke={idx === activeIdx ? 'var(--country-primary)' : 'var(--border-strong)'}
              strokeWidth={idx === activeIdx ? 1.5 : 1}
              strokeDasharray={idx === activeIdx ? undefined : '2 4'}
            />
          ))}

          {/* Base stepped orthogonal hairline */}
          <path d={mainRailPath} fill="none" stroke="var(--border-strong)" strokeWidth="1.25" />

          {/* Active progressed hairline up to selected station */}
          <motion.path
            d={mainRailPath}
            fill="none"
            stroke="var(--country-primary)"
            strokeWidth="1.75"
            initial={false}
            animate={{ pathLength: (activeIdx + 0.04) / 3.04 }}
            transition={{ duration: reduced ? 0 : 0.45, ease: [0.22, 1, 0.36, 1] }}
          />

          {/* Subtle orthogonal return feedback rail */}
          <path d={returnRailPath} fill="none" stroke="var(--border)" strokeWidth="1" strokeDasharray="3 5" />
          <text x="460" y="99" textAnchor="middle" fontSize="12" letterSpacing="0.9" fill="var(--text-muted)">
            Constitutional Review &amp; Statutory Accountability Loop
          </text>

          {/* Subtle traveling ink-dot indicator (disabled when Motion: Reduced) */}
          {!reduced && (
            <g className="signal-pulse-packet">
              <circle r="5.5" fill="none" stroke="var(--country-primary)" strokeWidth="1" strokeOpacity="0.45">
                <animateMotion dur="5.6s" repeatCount="indefinite" path={mainRailPath} />
              </circle>
              <circle r="2.75" fill="var(--text)">
                <animateMotion dur="5.6s" repeatCount="indefinite" path={mainRailPath} />
              </circle>
            </g>
          )}

          {/* Crisp square architectural station markers */}
          {stations.map((st, idx) => {
            const isActive = idx === activeIdx
            const isPast = idx < activeIdx
            return (
              <g key={`st-${idx}`} transform={`translate(${st.x}, ${st.y})`}>
                {isActive && (
                  <rect
                    x="-8"
                    y="-8"
                    width="16"
                    height="16"
                    fill="none"
                    stroke="var(--country-primary)"
                    strokeWidth="1"
                    strokeOpacity="0.5"
                  />
                )}
                <rect
                  x="-4"
                  y="-4"
                  width="8"
                  height="8"
                  fill={isActive ? 'var(--country-primary)' : isPast ? 'var(--text)' : 'var(--bg)'}
                  stroke={isActive ? 'var(--country-primary)' : 'var(--border-strong)'}
                  strokeWidth="1.25"
                />
              </g>
            )
          })}
        </svg>
      </div>

      {/* Clean serif/sans-serif typographic columns below */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`${country.iso2}-arch-${activeIdx}`}
          initial={reduced ? undefined : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduced ? undefined : { opacity: 0, y: -4 }}
          transition={{ duration: reduced ? 0 : 0.18, ease: [0.22, 1, 0.36, 1] }}
          className="arch-columns"
        >
          <div className="arch-col arch-col-index">
            <div className="eyebrow-ink">Plate {active.roman} of IV</div>
            <h3 className="arch-col-title">{active.label}</h3>
            <div className="arch-col-tag">{active.sub}</div>
          </div>

          <div className="arch-col arch-col-prose">
            <div className="eyebrow-ink">Institutional Record</div>
            <p className="arch-prose-body">{active.detail}</p>
          </div>

          <div className="arch-col arch-col-meta">
            <div className="eyebrow-ink">{active.metaLabel}</div>
            <div className="arch-meta-value">{active.metaValue}</div>
            <div className="arch-meta-foot">{active.foot}</div>
            <div className="arch-step-ticks" aria-hidden="true">
              {nodes.map((n, i) => (
                <span
                  key={n.num}
                  className={i === activeIdx ? 'is-active' : i < activeIdx ? 'is-done' : undefined}
                />
              ))}
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
