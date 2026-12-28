import { useEffect, useRef } from 'react'
import { useMotion } from '../context/MotionContext'

interface VividCountryBackdropProps {
  primaryColor: string
  secondaryColor: string
}

/**
 * Lightweight 60 FPS full-page ambient motion canvas (delicate sweeping light-arcs
 * and drifting micro-sparks in each country's vivid national palette).
 * Auto-pauses when document.hidden or Motion: Reduced is active.
 */
export function VividCountryBackdrop({ primaryColor, secondaryColor }: VividCountryBackdropProps) {
  const { reduced } = useMotion()
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (reduced || typeof window === 'undefined') return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let w = window.innerWidth
    let h = window.innerHeight
    const resize = () => {
      w = window.innerWidth
      h = window.innerHeight
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)

    const count = 32
    const sparks = Array.from({ length: count }, (_, i) => ({
      x: ((i * 97) % 100) / 100 * w,
      y: ((i * 53) % 100) / 100 * h,
      r: 1.4 + (i % 3) * 0.9,
      vy: -0.22 - (i % 5) * 0.08,
      vx: ((i % 2 === 0 ? 1 : -1) * 0.14),
      alt: i % 2 === 0,
      phase: i * 0.7,
    }))

    let raf = 0
    const start = performance.now()
    const render = (now: number) => {
      raf = window.requestAnimationFrame(render)
      if (document.hidden) return
      const t = (now - start) / 1000
      ctx.clearRect(0, 0, w, h)

      // Gentle sweeping ribbon arcs
      ctx.save()
      ctx.globalAlpha = 0.08
      ctx.lineWidth = 1.6
      ctx.strokeStyle = primaryColor
      ctx.beginPath()
      ctx.arc(w * 0.85, h * 0.2, 260 + Math.sin(t * 0.4) * 28, 0, Math.PI * 2)
      ctx.stroke()
      ctx.strokeStyle = secondaryColor
      ctx.beginPath()
      ctx.arc(w * 0.12, h * 0.78, 220 + Math.cos(t * 0.35) * 24, 0, Math.PI * 2)
      ctx.stroke()
      ctx.restore()

      // Fine floating sparks
      for (const s of sparks) {
        s.y += s.vy
        s.x += s.vx + Math.sin(t * 0.7 + s.phase) * 0.12
        if (s.y < -12) s.y = h + 12
        if (s.x < -12) s.x = w + 12
        if (s.x > w + 12) s.x = -12
        ctx.globalAlpha = 0.24 + Math.sin(t * 1.4 + s.phase) * 0.1
        ctx.fillStyle = s.alt ? primaryColor : secondaryColor
        ctx.beginPath()
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1
    }
    raf = window.requestAnimationFrame(render)

    return () => {
      window.cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [reduced, primaryColor, secondaryColor])

  if (reduced) return null
  return <canvas ref={canvasRef} className="vivid-ambient-canvas" aria-hidden="true" />
}
