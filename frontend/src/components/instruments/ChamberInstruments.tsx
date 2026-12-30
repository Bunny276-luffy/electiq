import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useInView } from 'framer-motion'
import { useMotion } from '../../context/MotionContext'

export type ChamberInstrumentVariant =
  | 'bicameral_amphitheater'
  | 'majlis_rosette'
  | 'rotunda_ring'
  | 'kurultai_morph'
  | 'stepped_amphitheater'
  | 'shoji_chamber'
  | 'iwan_dome_plan'

export interface ChamberMetricItem {
  label: string
  seats: number
}

export interface ChamberInstrumentProps {
  variant: ChamberInstrumentVariant
  /** Optional explicit true chamber name (e.g. "Lok Sabha (House of the People)") */
  chamberName?: string
  chamberSubtitle?: string
  seats: number
  simpleMaj: number
  superMaj: number
  showThresholds: boolean
  chambers: ChamberMetricItem[]
  simpleLabel: string
  superLabel: string
  fullLabel: string
  nonElectoralBadge: string
  nonElectoralNote: string
  /** Optional Kazakhstan fusion state */
  isKazakhstan?: boolean
  kzAfter?: boolean
  onToggleKz?: (after: boolean) => void
}

const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const

/** Strip duplicate inline ratio parentheticals like "Simple Majority (50%+1)" -> "Simple Majority". */
function cleanLabel(raw: string): string {
  return raw.replace(/\s*\([^)]*%[^)]*\)\s*/g, '').trim()
}

/**
 * Pure kinetic animated numeral counter triggered via useInView.
 * Strictly renders lining tabular numerals ("lnum" 1, "tnum" 1) so 150 NEVER looks like I50.
 */
function KineticNumeral({
  value,
  className = '',
  inView,
  durationMs = 680,
}: {
  value: number
  className?: string
  inView: boolean
  durationMs?: number
}) {
  const { reduced } = useMotion()
  const [display, setDisplay] = useState<number>(value)
  const hasAnimatedRef = useRef<string>('')

  useEffect(() => {
    const key = `${value}`
    if (value <= 0 || reduced || !inView || typeof window === 'undefined' || typeof window.requestAnimationFrame !== 'function') {
      setDisplay(value)
      return
    }
    if (hasAnimatedRef.current === key) {
      setDisplay(value)
      return
    }
    hasAnimatedRef.current = key

    const startVal = Math.max(0, Math.round(value * 0.45))
    const startTime = performance.now()
    let rafId = 0

    const step = (now: number) => {
      const progress = Math.min(1, (now - startTime) / durationMs)
      const eased = 1 - Math.pow(1 - progress, 3)
      const next = Math.round(startVal + (value - startVal) * eased)
      setDisplay(next)
      if (progress < 1) {
        rafId = window.requestAnimationFrame(step)
      } else {
        setDisplay(value)
      }
    }

    rafId = window.requestAnimationFrame(step)
    return () => window.cancelAnimationFrame(rafId)
  }, [value, inView, reduced, durationMs])

  return (
    <span className={`ci-ed-num tabular-nums ${className}`.trim()} aria-label={String(value)}>
      {value > 0 ? display : '—'}
    </span>
  )
}

/**
 * Dignified Editorial Constitutional Statement + Clean Horizontal Spec Ledger.
 * - ZERO SVG dot hemicycles, gauges, rings, arcs, bars, or linear tick diagrams.
 * - ZERO vertical stacked duplicate number lists (no triple 543, no 150/76/100/150 stack).
 * - ZERO hanging old-style numerals (enforces lining-nums tabular-nums everywhere).
 * - ZERO duplicate "(50%+1) (50% + 1)" parentheticals.
 */
export function ChamberInstrument({
  variant,
  chamberName,
  chamberSubtitle,
  seats,
  simpleMaj,
  superMaj,
  showThresholds,
  chambers,
  simpleLabel,
  superLabel,
  fullLabel,
  nonElectoralBadge,
  nonElectoralNote,
  isKazakhstan = false,
  kzAfter = false,
  onToggleKz,
}: ChamberInstrumentProps) {
  const { reduced } = useMotion()
  const rootRef = useRef<HTMLDivElement>(null)
  const inView = useInView(rootRef, { once: true, amount: 'some' })

  const primaryChamber = chambers[0] ?? null
  const secondaryChamber = chambers.length > 1 ? chambers[1] : null
  const isBicameral = Boolean(secondaryChamber && secondaryChamber.seats > 0)
  const cleanSimple = cleanLabel(simpleLabel)
  const cleanSuper = cleanLabel(superLabel)

  const motionProps = (delay = 0) =>
    reduced
      ? {}
      : {
          initial: { opacity: 0, y: 12 },
          animate: inView ? { opacity: 1, y: 0 } : { opacity: 1, y: 0 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 'some' as const },
          transition: { duration: 0.56, delay, ease: EASE_EDITORIAL },
        }

  // ── KAZAKHSTAN 2026 REFORM: Smooth Cross-Dissolving Editorial Statement ─────
  if (variant === 'kurultai_morph' && isKazakhstan) {
    return (
      <div
        ref={rootRef}
        className="ci-root ci-ed-root is-kurultai_morph"
        data-chamber-instrument="kurultai_morph"
        data-kinetic-typography="true"
        data-zero-svg-charts="true"
        data-lining-nums="true"
      >
        {onToggleKz && (
          <div className="ci-fusion-toggle ci-ed-toggle" role="group" aria-label="Kazakhstan before and after August 2026">
            <button
              type="button"
              className={`fm-tab-btn ${!kzAfter ? 'is-active' : ''}`}
              aria-pressed={!kzAfter}
              onClick={() => onToggleKz(false)}
            >
              Before Aug 2026 (148)
            </button>
            <button
              type="button"
              className={`fm-tab-btn ${kzAfter ? 'is-active' : ''}`}
              aria-pressed={kzAfter}
              onClick={() => onToggleKz(true)}
            >
              After Aug 2026 (145)
            </button>
          </div>
        )}

        <AnimatePresence mode="wait">
          {!kzAfter ? (
            <motion.div
              key="kz-before"
              className="ci-ed-statement-wrap"
              initial={reduced ? undefined : { opacity: 0, y: 10, filter: 'blur(3px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={reduced ? undefined : { opacity: 0, y: -10, filter: 'blur(3px)' }}
              transition={{ duration: reduced ? 0 : 0.38, ease: EASE_EDITORIAL }}
            >
              <div className="ci-ed-headline">
                <KineticNumeral value={148} inView={inView} className="ci-ed-hero-num is-accent" />
                <div className="ci-ed-title-stack">
                  <span className="ci-ed-chamber-name">Bicameral Parliament</span>
                  <span className="ci-ed-chamber-sub">98 Mäjilis &amp; 50 Senate Statutory Seats</span>
                </div>
              </div>
              <p className="ci-ed-prose">
                Before Aug 2026: Two separate chambers totaling 148 seats (98 Mäjilis + 50 Senate). Separate ordinary majorities govern each house (<strong className="tabular-nums">50</strong> Mäjilis and <strong className="tabular-nums">26</strong> Senate).
              </p>
              <div className="ci-ed-ledger">
                <div className="ci-ed-ledger-cell">
                  <span className="ci-ed-ledger-kicker">Lower Chamber</span>
                  <strong className="ci-ed-ledger-val tabular-nums">98</strong>
                  <span className="ci-ed-ledger-note">Mäjilis</span>
                </div>
                <div className="ci-ed-ledger-cell">
                  <span className="ci-ed-ledger-kicker">Upper Chamber</span>
                  <strong className="ci-ed-ledger-val tabular-nums">50</strong>
                  <span className="ci-ed-ledger-note">Senate</span>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="kz-after"
              className="ci-ed-statement-wrap"
              initial={reduced ? undefined : { opacity: 0, y: 10, filter: 'blur(3px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={reduced ? undefined : { opacity: 0, y: -10, filter: 'blur(3px)' }}
              transition={{ duration: reduced ? 0 : 0.38, ease: EASE_EDITORIAL }}
            >
              <div className="ci-ed-headline">
                <KineticNumeral value={145} inView={inView} className="ci-ed-hero-num is-accent" />
                <div className="ci-ed-title-stack">
                  <span className="ci-ed-chamber-name">Kurultai</span>
                  <span className="ci-ed-chamber-sub">Unicameral Assembly · −3 statutory seats</span>
                </div>
              </div>
              <p className="ci-ed-prose">
                After Aug 2026: One unified 145-seat unicameral Kurultai (−3 statutory seats). Ordinary bills pass with <strong className="tabular-nums">{simpleMaj}</strong> votes, while constitutional amendments require <strong className="tabular-nums">{superMaj}</strong>.
              </p>
              <div className="ci-ed-ledger">
                <div className="ci-ed-ledger-cell">
                  <span className="ci-ed-ledger-kicker">{cleanSimple}</span>
                  <strong className="ci-ed-ledger-val tabular-nums">{simpleMaj}</strong>
                  <span className="ci-ed-ledger-note">50% + 1</span>
                </div>
                <div className="ci-ed-ledger-cell">
                  <span className="ci-ed-ledger-kicker">{cleanSuper}</span>
                  <strong className="ci-ed-ledger-val is-secondary tabular-nums">{superMaj}</strong>
                  <span className="ci-ed-ledger-note">2/3 supermajority</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    )
  }

  // ── ALL OTHER 47 NATIONS: Editorial Constitutional Statement + Horizontal Ledger ─
  const isCentered = variant === 'majlis_rosette' || variant === 'iwan_dome_plan'

  return (
    <div
      ref={rootRef}
      className={`ci-root ci-ed-root is-${variant} ${isCentered ? 'is-centered' : ''}`}
      data-chamber-instrument={variant}
      data-kinetic-typography="true"
      data-zero-svg-charts="true"
      data-lining-nums="true"
    >
      {/* Single sculptural animated seat numeral + optional true chamber title */}
      <motion.div className={`ci-ed-headline ${isCentered ? 'is-centered' : ''}`} {...motionProps(0)}>
        <KineticNumeral value={seats} inView={inView} className="ci-ed-hero-num is-accent" />
        <div className="ci-ed-title-stack">
          {chamberName ? (
            <>
              <h2 className="ci-ed-chamber-name">{chamberName}</h2>
              {chamberSubtitle && <span className="ci-ed-chamber-sub">{chamberSubtitle}</span>}
            </>
          ) : (
            <>
              <span className="ci-ed-chamber-name">
                {showThresholds ? 'Statutory Seats' : 'Consultative Council Seats'}
              </span>
              {chamberSubtitle && chamberSubtitle !== fullLabel ? (
                <span className="ci-ed-chamber-sub">{chamberSubtitle}</span>
              ) : !showThresholds ? (
                <span className="ci-ed-chamber-sub">Non-Electoral / Consultative Framework</span>
              ) : null}
            </>
          )}
        </div>
      </motion.div>

      {/* Dignified human-written constitutional prose weaving figures naturally */}
      {showThresholds ? (
        <motion.p className={`ci-ed-prose ${isCentered ? 'is-centered' : ''}`} {...motionProps(0.1)}>
          Ordinary legislation passes with <strong className="ci-ed-inline-fig tabular-nums">{simpleMaj}</strong> votes, while constitutional amendments require a two-thirds supermajority of{' '}
          <strong className="ci-ed-inline-fig is-secondary tabular-nums">{superMaj}</strong>
          {isBicameral && primaryChamber && secondaryChamber ? (
            <>
              {' '}in the lower house, balanced alongside{' '}
              <strong className="ci-ed-inline-fig tabular-nums">{secondaryChamber.seats}</strong> seats in the{' '}
              <em>{secondaryChamber.label}</em>.
            </>
          ) : (
            <> across the <strong className="tabular-nums">{seats}</strong>-seat assembly.</>
          )}
        </motion.p>
      ) : (
        <motion.div className={`ci-ed-consult ${isCentered ? 'is-centered' : ''}`} {...motionProps(0.1)}>
          <span className="fm-kicker">{nonElectoralBadge}</span>
          <p className="ci-ed-prose">{nonElectoralNote}</p>
        </motion.div>
      )}

      {/* Clean Horizontal Spec Ledger (ZERO vertical repeated list, ZERO charts/dots/bars) */}
      {showThresholds && (
        <motion.div className={`ci-ed-ledger ${isCentered ? 'is-centered' : ''}`} {...motionProps(0.18)}>
          <div className="ci-ed-ledger-cell">
            <span className="ci-ed-ledger-kicker">{cleanSimple}</span>
            <strong className="ci-ed-ledger-val tabular-nums">{simpleMaj}</strong>
            <span className="ci-ed-ledger-note">50% + 1 seats</span>
          </div>
          <div className="ci-ed-ledger-cell">
            <span className="ci-ed-ledger-kicker">{cleanSuper}</span>
            <strong className="ci-ed-ledger-val is-secondary tabular-nums">{superMaj}</strong>
            <span className="ci-ed-ledger-note">Two-thirds</span>
          </div>
          {isBicameral && secondaryChamber && (
            <div className="ci-ed-ledger-cell">
              <span className="ci-ed-ledger-kicker">Upper House</span>
              <strong className="ci-ed-ledger-val tabular-nums">{secondaryChamber.seats}</strong>
              <span className="ci-ed-ledger-note">{secondaryChamber.label}</span>
            </div>
          )}
        </motion.div>
      )}
    </div>
  )
}
