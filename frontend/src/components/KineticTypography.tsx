import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, useInView } from 'framer-motion'
import { useMotion } from '../context/MotionContext'

const EASE_OUT_EXPO = [0.22, 1, 0.36, 1] as const

/**
 * Check if a string contains RTL or connected/abugida scripts where
 * character-level splitting would break ligatures or vowel signs.
 * We always split by WHOLE WORDS or LINES for maximum script safety.
 */
function splitWholeWords(text: string): string[] {
  return text.trim().split(/\s+/).filter(Boolean)
}

function useSafeInView(ref: React.RefObject<HTMLElement | null>) {
  const inView = useInView(ref, { once: true, amount: 'some' })
  const [revealed, setRevealed] = useState(false)

  useEffect(() => {
    if (inView) {
      setRevealed(true)
      return
    }
    const el = ref.current
    if (!el || typeof window === 'undefined') {
      setRevealed(true)
      return
    }
    // Immediate geometry check (also catches elements above the current scroll offset!)
    const check = () => {
      const node = ref.current
      if (!node) return
      const rect = node.getBoundingClientRect()
      if (rect.top < window.innerHeight * 1.08 && rect.bottom > -window.innerHeight * 0.5) {
        setRevealed(true)
      } else if (rect.bottom <= 0) {
        // Already scrolled past — ensure never stuck invisible
        setRevealed(true)
      }
    }
    check()
    const onScroll = () => check()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [inView, ref])

  return inView || revealed
}

export interface KineticDisplayTitleProps {
  children: string
  as?: 'h1' | 'h2' | 'h3' | 'span'
  id?: string
  className?: string
  delay?: number
  /** Per-word stagger in seconds (default 55ms) */
  stagger?: number
  /** Trigger immediately on mount (useful for hero titles & curtain) */
  immediate?: boolean
  /** Optional custom easing bezier */
  ease?: readonly [number, number, number, number]
}

/**
 * Masked word-level display title reveal (GPU-composited transform3d + opacity).
 * - Never splits connected ligatures character-by-character (Arabic, Indic, Thai, Tibetan, etc.)
 * - Includes descender/diacritic safe padding-bottom: 0.12em so g, j, p, y & matras never clip!
 * - Honors MotionContext reduced mode.
 */
export function KineticDisplayTitle({
  children,
  as = 'h2',
  id,
  className = '',
  delay = 0,
  stagger = 0.055,
  immediate = false,
  ease = EASE_OUT_EXPO,
}: KineticDisplayTitleProps) {
  const { reduced } = useMotion()
  const ref = useRef<HTMLSpanElement>(null)
  const visible = useSafeInView(ref)
  const shouldShow = reduced || immediate || visible
  const words = useMemo(() => splitWholeWords(children), [children])
  const Tag = as

  if (reduced) {
    return (
      <Tag id={id} className={`kdt-root ${className}`.trim()} data-kinetic="display">
        {children}
      </Tag>
    )
  }

  return (
    <Tag
      id={id}
      className={`kdt-root ${className}`.trim()}
      data-kinetic="display"
      aria-label={children}
      style={{ perspective: '900px' }}
    >
      <span ref={ref} className="kdt-wrap" aria-hidden="true" style={{ display: 'inline' }}>
        {words.map((word, i) => (
          <span key={`${word}-${i}`} style={{ display: 'inline' }}>
            <span
              className="kdt-word-mask"
              style={{
                display: 'inline-block',
                overflow: 'hidden',
                verticalAlign: 'bottom',
                paddingBottom: '0.12em',
                marginBottom: '-0.08em',
              }}
            >
              <motion.span
                className="kdt-word"
                style={{
                  display: 'inline-block',
                  transformOrigin: '50% 100%',
                  willChange: 'transform, opacity',
                }}
                initial={{ y: '108%', rotateX: 12, opacity: 0.01 }}
                animate={
                  shouldShow
                    ? { y: '0%', rotateX: 0, opacity: 1 }
                    : { y: '108%', rotateX: 12, opacity: 0.01 }
                }
                transition={{
                  duration: 0.72,
                  delay: delay + Math.min(i, 12) * stagger,
                  ease: ease as [number, number, number, number],
                }}
              >
                {word}
              </motion.span>
            </span>
            {i < words.length - 1 ? ' ' : null}
          </span>
        ))}
      </span>
    </Tag>
  )
}

export interface KineticEditorialProseProps {
  children: string
  as?: 'p' | 'div' | 'span'
  className?: string
  delay?: number
  splitSentences?: boolean
}

/**
 * Staggered paragraph/sentence vertical mask-glide + opacity bloom
 * (y: 22 -> 0, opacity: 0 -> 1, duration: 0.68s).
 */
export function KineticEditorialProse({
  children,
  as = 'p',
  className = '',
  delay = 0,
  splitSentences = false,
}: KineticEditorialProseProps) {
  const { reduced } = useMotion()
  const ref = useRef<HTMLSpanElement>(null)
  const visible = useSafeInView(ref)
  const chunks = useMemo(() => {
    if (!splitSentences) return [children]
    const parts = children.split(/(?<=[.!?।۔])\s+/).filter(Boolean)
    return parts.length > 0 ? parts : [children]
  }, [children, splitSentences])
  const Tag = as

  if (reduced) {
    return (
      <Tag className={`kep-root ${className}`.trim()} data-kinetic="prose">
        {children}
      </Tag>
    )
  }

  return (
    <Tag className={`kep-root ${className}`.trim()} data-kinetic="prose">
      <span ref={ref} style={{ display: 'inline' }}>
        {chunks.map((chunk, i) => (
          <motion.span
            key={i}
            style={{
              display: splitSentences ? 'inline-block' : 'inline',
              willChange: 'transform, opacity',
            }}
            initial={{ y: 22, opacity: 0 }}
            animate={visible ? { y: 0, opacity: 1 } : { y: 22, opacity: 0 }}
            transition={{
              duration: 0.68,
              delay: delay + Math.min(i, 6) * 0.08,
              ease: EASE_OUT_EXPO as [number, number, number, number],
            }}
          >
            {chunk}
            {splitSentences && i < chunks.length - 1 ? ' ' : ''}
          </motion.span>
        ))}
      </span>
    </Tag>
  )
}

export interface KineticRankFigureProps {
  value: string
  className?: string
  delay?: number
  withRule?: boolean
}

/**
 * Tabular lining rank numeral (#01..#05, I..V, era callouts) that glides into
 * position with an expanding hairline rule (scaleX: 0 -> 1, transform-origin: inline-start).
 */
export function KineticRankFigure({
  value,
  className = '',
  delay = 0,
  withRule = true,
}: KineticRankFigureProps) {
  const { reduced } = useMotion()
  const ref = useRef<HTMLSpanElement>(null)
  const visible = useSafeInView(ref)

  if (reduced) {
    return (
      <span className={`krf-root tabular-nums ${className}`.trim()} data-kinetic="rank">
        <span className="krf-val">{value}</span>
        {withRule && <span className="krf-rule" aria-hidden="true" />}
      </span>
    )
  }

  return (
    <span ref={ref} className={`krf-root tabular-nums ${className}`.trim()} data-kinetic="rank">
      <span className="krf-mask" style={{ display: 'inline-block', overflow: 'hidden', verticalAlign: 'bottom', paddingBottom: '0.08em' }}>
        <motion.span
          className="krf-val"
          style={{ display: 'inline-block', willChange: 'transform, opacity' }}
          initial={{ y: '92%', opacity: 0 }}
          animate={visible ? { y: '0%', opacity: 1 } : { y: '92%', opacity: 0 }}
          transition={{ duration: 0.56, delay, ease: EASE_OUT_EXPO as [number, number, number, number] }}
        >
          {value}
        </motion.span>
      </span>
      {withRule && (
        <motion.span
          className="krf-rule"
          aria-hidden="true"
          style={{ transformOrigin: 'left center', willChange: 'transform' }}
          initial={{ scaleX: 0 }}
          animate={visible ? { scaleX: 1 } : { scaleX: 0 }}
          transition={{ duration: 0.64, delay: delay + 0.08, ease: EASE_OUT_EXPO as [number, number, number, number] }}
        />
      )}
    </span>
  )
}
