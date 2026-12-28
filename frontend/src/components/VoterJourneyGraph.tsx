import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useScroll } from 'framer-motion'
import { ExternalLink } from 'lucide-react'
import { useMotion } from '../context/MotionContext'

export interface JourneyNode {
  num: string
  title: string
  summary: string
  detail: string
}

interface VoterJourneyGraphProps {
  countryIso: string
  stages: JourneyNode[]
  officialUrl: string | null
  ariaLabel: string
}

const ROMANS = ['I', 'II', 'III', 'IV'] as const

/**
 * Scroll-driven Glowing Fluid-Glass Node Capsules & Gradient-Light Bezier Streams
 * for Chapter IV (Voting Rules & Adaptive Citizen Journey).
 */
export function VoterJourneyGraph({ countryIso, stages, officialUrl, ariaLabel }: VoterJourneyGraphProps) {
  const { reduced } = useMotion()
  const wrapRef = useRef<HTMLDivElement>(null)
  const pathRef = useRef<SVGPathElement>(null)
  const [activeIdx, setActiveIdx] = useState(0)
  const [dotPos, setDotPos] = useState<{ x: number; y: number; progress: number }>({
    x: 115,
    y: 30,
    progress: 0.04,
  })

  const { scrollYProgress } = useScroll({
    target: wrapRef,
    offset: ['start 82%', 'end 38%'],
  })

  useEffect(() => {
    setActiveIdx(0)
    setDotPos({ x: 115, y: 30, progress: 0.04 })
  }, [countryIso])

  useEffect(() => {
    if (reduced) return
    return scrollYProgress.on('change', (latest) => {
      const clamped = Math.max(0, Math.min(1, latest))
      const pEl = pathRef.current
      if (pEl && typeof pEl.getTotalLength === 'function' && typeof pEl.getPointAtLength === 'function') {
        const pt = pEl.getPointAtLength(pEl.getTotalLength() * clamped)
        setDotPos({ x: pt.x, y: pt.y, progress: clamped })
      }
      if (clamped > 0.05) {
        setActiveIdx(Math.min(3, Math.floor(clamped * 3.99)))
      }
    })
  }, [scrollYProgress, reduced])

  const xs = [115, 345, 575, 805]
  const fullCurve =
    `M ${xs[0]} 30 C ${xs[0] + 85} 6, ${xs[1] - 85} 54, ${xs[1]} 30 ` +
    `C ${xs[1] + 85} 54, ${xs[2] - 85} 6, ${xs[2]} 30 ` +
    `C ${xs[2] + 85} 6, ${xs[3] - 85} 54, ${xs[3]} 30`

  const active = stages[activeIdx] ?? stages[0]

  return (
    <div ref={wrapRef} className="fluid-glass-stage" role="region" aria-label={ariaLabel}>
      <div className="fluid-node-row" role="tablist" aria-label={`${ariaLabel} stage tabs`}>
        {stages.map((st, idx) => {
          const isActive = activeIdx === idx
          return (
            <button
              key={st.num}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-label={`${st.num} ${st.title}`}
              onClick={() => {
                setActiveIdx(idx)
                setDotPos({ x: xs[idx] ?? 115, y: 30, progress: idx / 3 })
              }}
              className={`fluid-node-capsule ${isActive ? 'is-active' : ''}`}
            >
              {isActive && (
                <motion.span
                  layoutId={`journey-fluid-halo-${countryIso}`}
                  className="fluid-node-halo"
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  aria-hidden="true"
                />
              )}
              <span className="fluid-node-index">{ROMANS[idx] ?? st.num}</span>
              <div className="fluid-node-text">
                <div className="fluid-node-title">{st.title}</div>
                <div className="fluid-node-sub">{st.summary}</div>
              </div>
            </button>
          )
        })}
      </div>

      <div className="fluid-bezier-wrap" aria-hidden="true">
        <svg viewBox="0 0 920 60" className="arch-rail-svg">
          <defs>
            <linearGradient id={`liq-jour-${countryIso}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="var(--country-primary)" />
              <stop offset="50%" stopColor="var(--country-glow, #ffffff)" />
              <stop offset="100%" stopColor="var(--country-secondary, var(--country-primary))" />
            </linearGradient>
          </defs>
          <path ref={pathRef} d={fullCurve} fill="none" stroke="rgba(148,163,184,0.28)" strokeWidth="2.2" strokeLinecap="round" />
          {!reduced && (
            <path
              d={fullCurve}
              fill="none"
              stroke={`url(#liq-jour-${countryIso})`}
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeDasharray="68 112"
              className="liquid-light-stream"
            />
          )}
          {xs.map((x, idx) => (
            <circle
              key={`jb-${idx}`}
              cx={x}
              cy={30}
              r={idx === activeIdx ? 7 : 4.5}
              fill={idx === activeIdx ? 'var(--country-glow, #ffffff)' : 'var(--bg-elevated)'}
              stroke="var(--country-primary)"
              strokeWidth="2"
            />
          ))}
          {!reduced && (
            <g className="signal-pulse-packet" transform={`translate(${dotPos.x.toFixed(1)}, ${dotPos.y.toFixed(1)})`}>
              <circle r="8" fill="none" stroke="var(--country-glow)" strokeWidth="1.4" strokeOpacity="0.65" />
              <circle r="3.8" fill="#FFFFFF" stroke="var(--country-primary)" strokeWidth="1.6" />
            </g>
          )}
        </svg>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={`${countryIso}-vj-fluid-${activeIdx}`}
          initial={reduced ? undefined : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduced ? undefined : { opacity: 0, y: -6 }}
          transition={{ duration: reduced ? 0 : 0.22 }}
          className="fluid-detail-lens"
        >
          <div className="fluid-lens-col">
            <span className="eyebrow-ink" style={{ color: 'var(--country-glow)' }}>
              Stage {ROMANS[activeIdx] ?? active.num} · {active.summary}
            </span>
            <h3 className="fluid-lens-title">{active.title}</h3>
            <p className="fluid-lens-body">{active.detail}</p>
          </div>
          <div className="fluid-lens-meta">
            <div className="eyebrow-ink">Reference Authority</div>
            {officialUrl ? (
              <a
                href={officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="glass-cta-primary"
                style={{ background: 'var(--country-vivid-gradient)', marginTop: 10, padding: '10px 18px', fontSize: '0.8rem' }}
              >
                Official Portal <ExternalLink size={12} aria-hidden="true" />
              </a>
            ) : (
              <div className="fluid-lens-foot" style={{ marginTop: 8 }}>
                No public portal URL recorded.
              </div>
            )}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
