import { useEffect, useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import { useMotion } from '../context/MotionContext'

export interface KineticTextProps {
  children: string
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span'
  id?: string
  className?: string
  delay?: number
  /** Split into masked lines (sentence/clause chunks) for editorial upward reveal */
  splitLines?: boolean
}

const EASE = [0.22, 1, 0.36, 1] as const

/**
 * Scroll-Triggered Masked Kinetic Typography:
 * - Reveals headings and concise cultural prose via smooth translate3d(0, 100%, 0) -> translate3d(0, 0, 0).
 * - Uses useInView with amount: 'some' so nothing ever stays stuck invisible on short viewports.
 * - Immediately static when reduced motion is preferred.
 */
export function KineticText({
  children,
  as = 'p',
  id,
  className = '',
  delay = 0,
  splitLines = false,
}: KineticTextProps) {
  const { reduced } = useMotion()
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, amount: 'some' })
  const seenRef = useRef(false)

  useEffect(() => {
    if (inView) seenRef.current = true
  }, [inView])

  const Tag = as

  if (reduced) {
    return <Tag id={id} className={className}>{children}</Tag>
  }

  const lines = splitLines
    ? children.split(/(?<=[.!?—·])\s+/).filter(Boolean)
    : [children]

  return (
    <Tag id={id} className={`kt-root ${className}`.trim()}>
      <span ref={ref} className="kt-probe">
        {lines.map((line, i) => (
          <span key={i} className="kt-mask" style={{ display: splitLines ? 'block' : 'inline-block', overflow: 'hidden', verticalAlign: 'bottom' }}>
            <motion.span
              className="kt-line"
              style={{ display: 'inline-block', willChange: 'transform, opacity' }}
              initial={{ y: '100%', opacity: 0.01 }}
              animate={inView || seenRef.current ? { y: '0%', opacity: 1 } : { y: '100%', opacity: 0.01 }}
              transition={{
                duration: 0.62,
                delay: delay + i * 0.07,
                ease: EASE,
              }}
            >
              {line}
              {splitLines && i < lines.length - 1 ? ' ' : ''}
            </motion.span>
          </span>
        ))}
      </span>
    </Tag>
  )
}
