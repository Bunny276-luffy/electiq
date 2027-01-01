import { useEffect, useRef, type ReactNode } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'
import Lenis from 'lenis'
import { useMotion } from './MotionContext'

function pageScrollGroup(pathname: string): string {
  const m = pathname.match(/^\/country\/([A-Za-z]{2})(\/|$)/)
  if (m) return `country:${m[1].toUpperCase()}`
  return pathname
}

export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const { reduced } = useMotion()
  const { pathname } = useLocation()
  const navType = useNavigationType()
  const lenisRef = useRef<Lenis | null>(null)
  const prevGroupRef = useRef<string>(pageScrollGroup(pathname))

  const isPresentation = /^\/country\/[A-Za-z]{2}(?:\/|$)/.test(pathname)

  useEffect(() => {
    if (reduced || isPresentation || typeof window === 'undefined') {
      lenisRef.current?.destroy()
      lenisRef.current = null
      ;(window as unknown as { __electiqLenis?: Lenis | null }).__electiqLenis = null
      return
    }
    if (typeof window.requestAnimationFrame !== 'function') return

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.3,
    })
    lenisRef.current = lenis
    ;(window as unknown as { __electiqLenis?: Lenis | null }).__electiqLenis = lenis

    let rafId = 0
    const raf = (time: number) => {
      lenis.raf(time)
      rafId = window.requestAnimationFrame(raf)
    }
    rafId = window.requestAnimationFrame(raf)

    return () => {
      window.cancelAnimationFrame(rafId)
      lenis.destroy()
      lenisRef.current = null
      ;(window as unknown as { __electiqLenis?: Lenis | null }).__electiqLenis = null
    }
  }, [reduced, isPresentation])

  useEffect(() => {
    const nextGroup = pageScrollGroup(pathname)
    const groupChanged = nextGroup !== prevGroupRef.current
    prevGroupRef.current = nextGroup

    // NEVER reset scroll when switching sub-chapters (/country/IN <-> /divisions /formation /rules)
    // and preserve browser Back/Forward (POP) scroll restoration cleanly.
    if (!groupChanged || navType === 'POP') return

    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true })
    } else if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo(0, 0)
    }
  }, [pathname, navType])

  return <>{children}</>
}
