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
 * Scroll-driven single-ink-dot Ballot Journey & Architectural Stepped Schematic
 * for Chapter IV (Voting Rules / Adaptive Citizen Journey).
 * As the reader scrolls through Chapter IV, one crisp ink dot physically travels
 * along the orthogonal SVG rail via path.getPointAtLength(), drawing the line
 * behind it and illuminating each numbered plate (I -> II -> III -> IV).
 */
export function VoterJourneyGraph({ countryIso, stages, officialUrl, ariaLabel }: VoterJourneyGraphProps) {
  const { reduced } = useMotion()
  const wrapRef = useRef<HTMLDivElement>(null)
  const pathRef = useRef<SVGPathElement>(null)
  const [activeIdx, setActiveIdx] = useState(0)
  const [scrollDriven, setScrollDriven] = useState(false)
  const [dotPos, setDotPos] = useState<{ x: number; y: number; progress: number }>({
    x: 115,
    y: 34,
    progress: 0.04,
  })

  const { scrollYProgress } = useScroll({
    target: wrapRef,
    offset: ['start 82%', 'end 38%'],
  })

  useEffect(() => {
    setActiveIdx(0)
    setScrollDriven(false)
    setDotPos({ x: 115, y: 34, progress: 0.04 })
  }, [countryIso])

  useEffect(() => {
    if (reduced) return
    return scrollYProgress.on('change', (latest) => {
      const clamped = Math.max(0, Math.min(1, latest))
      if (clamped > 0.03 && clamped < 0.99) {
        setScrollDriven(true)
      }
      const pEl = pathRef.current
      if (pEl && typeof pEl.getTotalLength === 'function' && typeof pEl.getPointAtLength === 'function') {
        const total = pEl.getTotalLength()
        const pt = pEl.getPointAtLength(total * clamped)
        setDotPos({ x: pt.x, y: pt.y, progress: clamped })
      } else {
        setDotPos((prev) => ({ ...prev, progress: clamped }))
      }
      const nextStage = Math.min(3, Math.floor(clamped * 3.99))
      if (clamped > 0.05) {
        setActiveIdx(nextStage)
      }
    })
  }, [scrollYProgress, reduced])

  const stations = [
    { x: 115, y: 34 },
    { x: 345, y: 20 },
    { x: 575, y: 34 },
    { x: 805, y: 20 },
  ]
  const mainRailPath =
    `M ${stations[0].x} ${stations[0].y} ` +
    `H 230 V ${stations[1].y} H ${stations[1].x} ` +
    `H 460 V ${stations[2].y} H ${stations[2].x} ` +
    `H 690 V ${stations[3].y} H ${stations[3].x}`

  const handleSelectTab = (idx: number) => {
    setScrollDriven(false)
    setActiveIdx(idx)
    const st = stations[idx] ?? stations[0]
    setDotPos({ x: st.x, y: st.y, progress: (idx + 0.04) / 3.04 })
  }

  const active = stages[activeIdx] ?? stages[0]
  const drawFraction = scrollDriven ? Math.max(0.02, dotPos.progress) : (activeIdx + 0.04) / 3.04

  return (
    <div ref={wrapRef} className="arch-schematic" role="region" aria-label={ariaLabel}>
      {/* Sharp numbered editorial tabs I · II · III · IV */}
      <div className="arch-tabs" role="tablist" aria-label={`${ariaLabel} stage tabs`}>
        {stages.map((st, idx) => {
          const isActive = activeIdx === idx
          return (
            <button
              key={st.num}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-label={`${st.num} ${st.title}`}
              onMouseDown={(e) => {
                if (e.button === 1) e.preventDefault()
              }}
              onClick={() => handleSelectTab(idx)}
              className={`arch-tab ${isActive ? 'active' : ''}`}
            >
              <div className="arch-tab-num-row">
                <span className="arch-tab-roman">{ROMANS[idx] ?? st.num}</span>
                <span className="arch-tab-code tabular-nums">{st.num}</span>
              </div>
              <div className="arch-tab-label">{st.title}</div>
              <div className="arch-tab-sub">{st.summary}</div>
              {isActive && (
                <motion.span
                  layoutId={`journey-arch-rule-${countryIso}`}
                  className="arch-tab-active-rule"
                  transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                />
              )}
            </button>
          )
        })}
      </div>

      {/* Crisp orthogonal stepped hairline connectors + scroll-driven single ink dot */}
      <div className="arch-rail-wrap" aria-hidden="true">
        <svg viewBox="0 0 920 56" className="arch-rail-svg">
          {stations.map((st, idx) => (
            <line
              key={`vj-tick-${idx}`}
              x1={st.x}
              y1="0"
              x2={st.x}
              y2={st.y - 6}
              stroke={idx === activeIdx ? 'var(--country-primary)' : 'var(--border-strong)'}
              strokeWidth={idx === activeIdx ? 1.5 : 1}
              strokeDasharray={idx === activeIdx ? undefined : '2 4'}
            />
          ))}

          {/* Base guide rail */}
          <path ref={pathRef} d={mainRailPath} fill="none" stroke="var(--border-strong)" strokeWidth="1.25" />

          {/* Ink trail drawn behind traveling dot */}
          <motion.path
            d={mainRailPath}
            fill="none"
            stroke="var(--country-primary)"
            strokeWidth="2"
            initial={false}
            animate={{ pathLength: drawFraction }}
            transition={{ duration: reduced || scrollDriven ? 0 : 0.42, ease: [0.22, 1, 0.36, 1] }}
          />

          {/* Square architectural stations */}
          {stations.map((st, idx) => {
            const isActive = idx === activeIdx
            const isPast = idx < activeIdx
            return (
              <g key={`vj-st-${idx}`} transform={`translate(${st.x}, ${st.y})`}>
                {isActive && (
                  <rect
                    x="-8"
                    y="-8"
                    width="16"
                    height="16"
                    fill="none"
                    stroke="var(--country-primary)"
                    strokeWidth="1"
                    strokeOpacity="0.55"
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

          {/* Single physical traveling ink dot (scroll-driven via getPointAtLength) */}
          {!reduced && (
            <g className="signal-pulse-packet" transform={`translate(${dotPos.x.toFixed(1)}, ${dotPos.y.toFixed(1)})`}>
              <circle r="7" fill="none" stroke="var(--country-primary)" strokeWidth="1.1" strokeOpacity="0.45" />
              <circle r="3.4" fill="var(--country-primary)" stroke="var(--bg)" strokeWidth="1" />
            </g>
          )}
        </svg>
      </div>

      {/* Clean serif/sans-serif typographic columns below */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`${countryIso}-vj-arch-${activeIdx}`}
          initial={reduced ? undefined : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduced ? undefined : { opacity: 0, y: -4 }}
          transition={{ duration: reduced ? 0 : 0.18, ease: [0.22, 1, 0.36, 1] }}
          className="arch-columns"
        >
          <div className="arch-col arch-col-index">
            <div className="eyebrow-ink">Stage {ROMANS[activeIdx] ?? active.num} of IV</div>
            <h3 className="arch-col-title">{active.title}</h3>
            <div className="arch-col-tag">{active.summary}</div>
          </div>

          <div className="arch-col arch-col-prose">
            <div className="eyebrow-ink">Procedure &amp; Statutory Scope</div>
            <p className="arch-prose-body">{active.detail}</p>
          </div>

          <div className="arch-col arch-col-meta">
            <div className="eyebrow-ink">Reference Portal</div>
            {officialUrl ? (
              <>
                <div className="arch-meta-value">Primary Election Authority</div>
                <a
                  href={officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary btn-sm"
                  style={{ marginTop: 12, alignSelf: 'flex-start', borderRadius: 2 }}
                >
                  Official Portal <ExternalLink size={12} aria-hidden="true" />
                </a>
              </>
            ) : (
              <div className="arch-meta-foot" style={{ marginTop: 6 }}>
                No active public portal URL recorded for this framework.
              </div>
            )}
            <div className="arch-step-ticks" aria-hidden="true">
              {stages.map((s, i) => (
                <span
                  key={s.num}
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
