import { useEffect, useRef, useState } from 'react'
import { useMotion } from '../context/MotionContext'

export function useAnimatedNumber(target: number | null, durationMs = 450): number | null {
  const { reduced } = useMotion()
  const [display, setDisplay] = useState<number | null>(target)
  const prevRef = useRef<number>(target ?? 0)

  useEffect(() => {
    if (target === null) {
      setDisplay(null)
      return
    }
    if (reduced || typeof window === 'undefined' || typeof window.requestAnimationFrame !== 'function') {
      prevRef.current = target
      setDisplay(target)
      return
    }

    const startVal = prevRef.current
    const startTime = performance.now()
    let rafId = 0

    const step = (now: number) => {
      const progress = Math.min(1, (now - startTime) / durationMs)
      const eased = 1 - (1 - progress) ** 3
      const next = Math.round(startVal + (target - startVal) * eased)
      prevRef.current = next
      setDisplay(next)
      if (progress < 1) {
        rafId = window.requestAnimationFrame(step)
      } else {
        prevRef.current = target
      }
    }

    rafId = window.requestAnimationFrame(step)
    return () => window.cancelAnimationFrame(rafId)
  }, [target, durationMs, reduced])

  return display
}
