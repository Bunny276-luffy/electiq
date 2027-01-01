import { useEffect, useRef } from 'react'

interface LenisLike {
  stop?: () => void
  start?: () => void
  scrollTo?: (target: number, opts?: { immediate?: boolean; force?: boolean }) => void
}

let activeLocks = 0
let cooldownTimer: number | null = null
let blockerAttached = false
let prevHtmlOverflow = ''
let prevBodyOverflow = ''
let prevHtmlOverscroll = ''
let prevBodyOverscroll = ''
const scrollDownHandlers = new Map<number, { fn: () => void; armedAt: number }>()
let nextHandlerId = 1

function getLenis(): LenisLike | null {
  if (typeof window === 'undefined') return null
  return (window as unknown as { __electiqLenis?: LenisLike | null }).__electiqLenis ?? null
}

function resetScrollTop() {
  if (typeof window === 'undefined') return
  const lenis = getLenis()
  lenis?.scrollTo?.(0, { immediate: true, force: true })
  if (typeof window.scrollTo === 'function') {
    try {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior })
    } catch {
      window.scrollTo(0, 0)
    }
  }
  if (document.documentElement) document.documentElement.scrollTop = 0
  if (document.body) document.body.scrollTop = 0
}

function captureBlockScrollEvent() {
  // Hard safety clamp in case browser compositor ever moved scrollY while locked
  if (window.scrollY !== 0) resetScrollTop()
}

function captureBlockWheel(e: WheelEvent) {
  if (e.cancelable) e.preventDefault()
  e.stopPropagation()
  if (e.deltaY > 15 && scrollDownHandlers.size > 0) {
    const entries = Array.from(scrollDownHandlers.values())
    const top = entries[entries.length - 1]
    // Ignore leftover wheel inertia from the exact same burst that just dismissed a previous overlay
    if (performance.now() >= 0 && Date.now() >= top.armedAt) {
      top.fn()
    }
  }
}

let lastTouchY: number | null = null
function captureTouchStart(e: TouchEvent) {
  lastTouchY = e.touches[0]?.clientY ?? null
}
function captureBlockTouchMove(e: TouchEvent) {
  if (e.cancelable) e.preventDefault()
  e.stopPropagation()
  if (lastTouchY !== null && scrollDownHandlers.size > 0) {
    const curY = e.touches[0]?.clientY ?? lastTouchY
    const dy = lastTouchY - curY
    if (dy > 22) {
      lastTouchY = null
      const entries = Array.from(scrollDownHandlers.values())
      const top = entries[entries.length - 1]
      if (Date.now() >= top.armedAt) {
        top.fn()
      }
    }
  }
}

function attachHardLock() {
  if (typeof window === 'undefined' || blockerAttached) return
  blockerAttached = true
  prevHtmlOverflow = document.documentElement.style.overflow
  prevBodyOverflow = document.body.style.overflow
  prevHtmlOverscroll = document.documentElement.style.overscrollBehavior
  prevBodyOverscroll = document.body.style.overscrollBehavior
  document.documentElement.style.overflow = 'hidden'
  document.body.style.overflow = 'hidden'
  document.documentElement.style.overscrollBehavior = 'none'
  document.body.style.overscrollBehavior = 'none'
  getLenis()?.stop?.()
  resetScrollTop()
  window.addEventListener('wheel', captureBlockWheel, { passive: false, capture: true })
  window.addEventListener('touchstart', captureTouchStart, { passive: true, capture: true })
  window.addEventListener('touchmove', captureBlockTouchMove, { passive: false, capture: true })
  window.addEventListener('scroll', captureBlockScrollEvent, { passive: true, capture: true })
}

function detachHardLock() {
  if (typeof window === 'undefined' || !blockerAttached) return
  blockerAttached = false
  window.removeEventListener('wheel', captureBlockWheel, { capture: true })
  window.removeEventListener('touchstart', captureTouchStart, { capture: true })
  window.removeEventListener('touchmove', captureBlockTouchMove, { capture: true })
  window.removeEventListener('scroll', captureBlockScrollEvent, { capture: true })
  resetScrollTop()
  document.documentElement.style.overflow = prevHtmlOverflow
  document.body.style.overflow = prevBodyOverflow
  document.documentElement.style.overscrollBehavior = prevHtmlOverscroll
  document.body.style.overscrollBehavior = prevBodyOverscroll
  const lenis = getLenis()
  lenis?.scrollTo?.(0, { immediate: true, force: true })
  lenis?.start?.()
  // One final micro-check on next frame so no queued compositor scroll survives
  if (typeof window.requestAnimationFrame === 'function') {
    window.requestAnimationFrame(() => resetScrollTop())
  }
}

/**
 * 3-Layer Ref-Counted Overlay Scroll Isolation:
 * - Layer 1: lenis.stop() + html/body overflow: hidden + overscroll-behavior: none
 * - Layer 2: capture-phase wheel/touchmove/scroll blockers (preventDefault + stopPropagation)
 *            with 450ms arming delay on handed-off overlays so one flick never blasts through two curtains
 * - Layer 3: mandatory 650ms post-exit trackpad-inertia absorber window + forced scrollTo(0) reset
 */
export function useOverlayScrollLock(
  active: boolean,
  cooldownMs = 650,
  onScrollDown?: () => void,
  armDelayMs = 0
) {
  const cbRef = useRef(onScrollDown)
  cbRef.current = onScrollDown

  useEffect(() => {
    if (!active || typeof window === 'undefined') return
    if (cooldownTimer !== null) {
      window.clearTimeout(cooldownTimer)
      cooldownTimer = null
    }
    const id = nextHandlerId++
    if (onScrollDown) {
      scrollDownHandlers.set(id, {
        fn: () => cbRef.current?.(),
        armedAt: armDelayMs > 0 ? Date.now() + armDelayMs : 0,
      })
    }
    activeLocks++
    attachHardLock()

    return () => {
      scrollDownHandlers.delete(id)
      activeLocks = Math.max(0, activeLocks - 1)
      if (activeLocks === 0) {
        resetScrollTop()
        cooldownTimer = window.setTimeout(() => {
          cooldownTimer = null
          if (activeLocks === 0) detachHardLock()
        }, cooldownMs)
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, cooldownMs])
}

/** Immediate hard reset helper called right as an overlay starts parting/exiting. */
export function triggerOverlayExitScrollReset(cooldownMs = 650) {
  if (typeof window === 'undefined') return
  getLenis()?.stop?.()
  resetScrollTop()
  if (cooldownTimer !== null) {
    window.clearTimeout(cooldownTimer)
  }
  cooldownTimer = window.setTimeout(() => {
    cooldownTimer = null
    if (activeLocks === 0) detachHardLock()
  }, cooldownMs)
}

/** Immediately release any lingering capture-phase wheel lock when entering a country portal. */
export function forceReleaseOverlayScrollLock() {
  if (typeof window === 'undefined') return
  if (cooldownTimer !== null) {
    window.clearTimeout(cooldownTimer)
    cooldownTimer = null
  }
  activeLocks = 0
  scrollDownHandlers.clear()
  detachHardLock()
}
