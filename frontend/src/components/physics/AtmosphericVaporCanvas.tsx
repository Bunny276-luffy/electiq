import { useEffect, useRef } from 'react'
import { useMotion } from '../../context/MotionContext'

interface AtmosphericVaporCanvasProps {
  primaryColor: string
  secondaryColor: string
  className?: string
}

/**
 * STATE 1 — GAS: Multi-layered drifting mist clouds, volumetric light-beam dispersion,
 * and buoyant vapor motes reacting softly to scroll velocity and cursor movement.
 * Auto-pauses when document.hidden or Motion: Reduced is active.
 */
export function AtmosphericVaporCanvas({
  primaryColor,
  secondaryColor,
  className = '',
}: AtmosphericVaporCanvasProps) {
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
    let cursorX = 0.5
    let cursorY = 0.35
    let scrollVel = 0
    let lastScrollY = window.scrollY

    const resize = () => {
      w = canvas.parentElement?.clientWidth || window.innerWidth
      h = canvas.parentElement?.clientHeight || window.innerHeight
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()

    const onMove = (e: MouseEvent) => {
      cursorX = e.clientX / Math.max(1, window.innerWidth)
      cursorY = e.clientY / Math.max(1, window.innerHeight)
    }
    const onScroll = () => {
      const nowY = window.scrollY
      scrollVel = Math.max(-18, Math.min(18, nowY - lastScrollY))
      lastScrollY = nowY
    }

    window.addEventListener('resize', resize)
    window.addEventListener('mousemove', onMove, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })

    const clouds = Array.from({ length: 5 }, (_, i) => ({
      bx: (i + 0.5) / 5,
      by: 0.2 + (i % 3) * 0.28,
      r: 220 + (i % 3) * 90,
      speed: 0.08 + i * 0.025,
      phase: i * 1.4,
      alt: i % 2 === 0,
    }))
    const motes = Array.from({ length: 28 }, (_, i) => ({
      x: ((i * 73) % 100) / 100,
      y: ((i * 41) % 100) / 100,
      r: 1.2 + (i % 3) * 0.85,
      vy: 0.0005 + (i % 4) * 0.00025,
      phase: i * 0.9,
      alt: i % 2 === 0,
    }))

    let raf = 0
    const start = performance.now()
    const draw = (now: number) => {
      raf = window.requestAnimationFrame(draw)
      if (document.hidden) return
      const t = (now - start) / 1000
      scrollVel *= 0.9
      ctx.clearRect(0, 0, w, h)

      // Drifting soft vapor plumes
      for (const c of clouds) {
        const cx = (c.bx + Math.sin(t * c.speed + c.phase) * 0.08 + (cursorX - 0.5) * 0.06) * w
        const cy = (c.by + Math.cos(t * c.speed * 0.8 + c.phase) * 0.05 + (cursorY - 0.5) * 0.04) * h
        const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, c.r)
        grad.addColorStop(0, c.alt ? `${primaryColor}20` : `${secondaryColor}1c`)
        grad.addColorStop(1, 'transparent')
        ctx.fillStyle = grad
        ctx.beginPath()
        ctx.arc(cx, cy, c.r, 0, Math.PI * 2)
        ctx.fill()
      }

      // Buoyant rising vapor motes
      for (const m of motes) {
        m.y -= m.vy + Math.abs(scrollVel) * 0.00018
        if (m.y < -0.05) m.y = 1.05
        const mx = (m.x + Math.sin(t * 0.65 + m.phase) * 0.015) * w
        const my = m.y * h
        ctx.globalAlpha = 0.28 + Math.sin(t * 1.5 + m.phase) * 0.14
        ctx.fillStyle = m.alt ? primaryColor : secondaryColor
        ctx.beginPath()
        ctx.arc(mx, my, m.r, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1
    }
    raf = window.requestAnimationFrame(draw)

    return () => {
      window.cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('scroll', onScroll)
    }
  }, [reduced, primaryColor, secondaryColor])

  if (reduced) return null
  return (
    <canvas
      ref={canvasRef}
      className={`physics-vapor-canvas ${className}`}
      data-physics-state="gas"
      aria-hidden="true"
    />
  )
}
