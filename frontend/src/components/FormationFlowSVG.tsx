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
 * Glowing Fluid-Glass Node Capsules connected by animated Gradient-Light Bezier Streams
 * (replaces boxy sharp orthogonal diagrams!). Clicking or hovering morphs a frosted-glass
 * spotlight halo onto the active node and cross-dissolves the detail lens below.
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
      metaValue: `${country.legislature.structure} — ${formatPrimarySeats(country)}`,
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

  const active = nodes[activeIdx]
  const xs = [115, 345, 575, 805]
  const curves = [
    `M ${xs[0]} 30 C ${xs[0] + 85} 6, ${xs[1] - 85} 54, ${xs[1]} 30`,
    `M ${xs[1]} 30 C ${xs[1] + 85} 54, ${xs[2] - 85} 6, ${xs[2]} 30`,
    `M ${xs[2]} 30 C ${xs[2] + 85} 6, ${xs[3] - 85} 54, ${xs[3]} 30`,
  ]
  const fullCurve = `${curves[0]} C ${xs[1] + 85} 54, ${xs[2] - 85} 6, ${xs[2]} 30 C ${xs[2] + 85} 6, ${xs[3] - 85} 54, ${xs[3]} 30`

  return (
    <div
      className="fluid-glass-stage"
      role="region"
      aria-label={`Fluid glass appointment conduit for ${country.emb.name}`}
    >
      <div className="fluid-stage-head">
        <span className="eyebrow-ink" style={{ color: 'var(--country-glow)' }}>
          Fluid-Glass Appointment Conduit · I – IV
        </span>
        {!reduced && (
          <button
            type="button"
            className="glass-pill-btn"
            onClick={() => {
              setAutoCycle((v) => !v)
              setUserPaused(false)
            }}
            aria-label={autoCycle && !userPaused ? 'Pause stage cycle' : 'Auto-cycle stages'}
          >
            {autoCycle && !userPaused ? <Pause size={12} aria-hidden="true" /> : <Play size={12} aria-hidden="true" />}
            <span>{autoCycle && !userPaused ? 'Auto-Cycling' : 'Cycle Stages'}</span>
          </button>
        )}
      </div>

      {/* Glowing Fluid-Glass Node Capsules */}
      <div className="fluid-node-row" role="tablist" aria-label="Formation conduit stage tabs">
        {nodes.map((node, idx) => {
          const isActive = activeIdx === idx
          return (
            <button
              key={node.num}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-label={`${node.num} ${node.label}`}
              onClick={() => handleSelectNode(idx)}
              onMouseEnter={() => {
                if (!userPaused) setActiveIdx(idx)
              }}
              className={`fluid-node-capsule ${isActive ? 'is-active' : ''}`}
            >
              {isActive && (
                <motion.span
                  layoutId={`formation-fluid-halo-${country.iso2}`}
                  className="fluid-node-halo"
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  aria-hidden="true"
                />
              )}
              <span className="fluid-node-index">{node.roman}</span>
              <div className="fluid-node-text">
                <div className="fluid-node-title">{node.label}</div>
                <div className="fluid-node-sub">{node.sub}</div>
              </div>
            </button>
          )
        })}
      </div>

      {/* Animated Gradient-Light Bezier Streams */}
      <div className="fluid-bezier-wrap" aria-hidden="true">
        <svg viewBox="0 0 920 60" className="arch-rail-svg">
          <defs>
            <linearGradient id={`liq-form-${country.iso2}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="var(--country-primary)" />
              <stop offset="50%" stopColor="var(--country-glow, #ffffff)" />
              <stop offset="100%" stopColor="var(--country-secondary, var(--country-primary))" />
            </linearGradient>
          </defs>

          <path d={fullCurve} fill="none" stroke="rgba(148,163,184,0.28)" strokeWidth="2.2" strokeLinecap="round" />
          {!reduced && (
            <path
              d={fullCurve}
              fill="none"
              stroke={`url(#liq-form-${country.iso2})`}
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeDasharray="68 112"
              className="liquid-light-stream"
            />
          )}
          {!reduced && (
            <path
              d={fullCurve}
              fill="none"
              stroke={`url(#liq-form-${country.iso2})`}
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeDasharray="40 140"
              opacity="0.65"
              className="liquid-light-stream is-reverse"
            />
          )}

          {xs.map((x, idx) => (
            <circle
              key={`fb-${idx}`}
              cx={x}
              cy={30}
              r={idx === activeIdx ? 7 : 4.5}
              fill={idx === activeIdx ? 'var(--country-glow, #ffffff)' : 'var(--bg-elevated)'}
              stroke="var(--country-primary)"
              strokeWidth="2"
            />
          ))}
        </svg>
      </div>

      {/* Frosted Detail Lens */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`${country.iso2}-fluid-lens-${activeIdx}`}
          initial={reduced ? undefined : { opacity: 0, y: 8, scale: 0.99 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={reduced ? undefined : { opacity: 0, y: -6 }}
          transition={{ duration: reduced ? 0 : 0.22 }}
          className="fluid-detail-lens"
        >
          <div className="fluid-lens-col">
            <span className="eyebrow-ink" style={{ color: 'var(--country-glow)' }}>
              Stage {active.roman} · {active.sub}
            </span>
            <h3 className="fluid-lens-title">{active.label}</h3>
            <p className="fluid-lens-body">{active.detail}</p>
          </div>

          <div className="fluid-lens-meta">
            <div className="eyebrow-ink">{active.metaLabel}</div>
            <div className="fluid-lens-stat">{active.metaValue}</div>
            <div className="fluid-lens-foot">{active.foot}</div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
