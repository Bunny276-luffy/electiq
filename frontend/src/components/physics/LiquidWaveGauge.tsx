import { useEffect, useRef } from 'react'
import { useMotion } from '../../context/MotionContext'

interface LiquidWaveGaugeProps {
  label: string
  valueLabel: string
  sublabel: string
  fillPct: number
  color: string
  secondaryColor?: string
}

/**
 * STATE 2 — LIQUID: Dual-sine fluid sloshing wave tank inside statutory comparison
 * gauges (Assembly Scale, Voting Age, Seat Share, Representation Ratio).
 * Static settled level under Motion: Reduced.
 */
export function LiquidWaveGauge({
  label,
  valueLabel,
  sublabel,
  fillPct,
  color,
  secondaryColor = '#ffffff',
}: LiquidWaveGaugeProps) {
  const { reduced } = useMotion()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pct = Math.max(4, Math.min(96, fillPct))

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const W = 220
    const H = 128
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = W * dpr
    canvas.height = H * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    let raf = 0
    const start = performance.now()
    const draw = (now: number) => {
      const t = reduced ? 0 : (now - start) / 1000
      ctx.clearRect(0, 0, W, H)

      const levelY = H - (pct / 100) * H

      // Back translucent wave
      ctx.beginPath()
      ctx.moveTo(0, H)
      for (let x = 0; x <= W; x += 4) {
        const y = levelY + Math.sin(x * 0.045 - t * 2.1) * 4.5 + Math.cos(x * 0.02 + t * 1.4) * 2
        ctx.lineTo(x, y)
      }
      ctx.lineTo(W, H)
      ctx.closePath()
      ctx.fillStyle = color
      ctx.globalAlpha = 0.42
      ctx.fill()

      // Front primary wave
      ctx.beginPath()
      ctx.moveTo(0, H)
      for (let x = 0; x <= W; x += 4) {
        const y = levelY + Math.sin(x * 0.052 + t * 2.6) * 4 + 2
        ctx.lineTo(x, y)
      }
      ctx.lineTo(W, H)
      ctx.closePath()
      const grad = ctx.createLinearGradient(0, levelY - 6, 0, H)
      grad.addColorStop(0, secondaryColor)
      grad.addColorStop(0.28, color)
      grad.addColorStop(1, color)
      ctx.fillStyle = grad
      ctx.globalAlpha = 0.85
      ctx.fill()
      ctx.globalAlpha = 1

      if (!reduced) {
        raf = window.requestAnimationFrame(draw)
      }
    }
    raf = window.requestAnimationFrame(draw)
    return () => {
      if (raf) window.cancelAnimationFrame(raf)
    }
  }, [pct, color, secondaryColor, reduced])

  return (
    <div className="liquid-wave-tank" data-physics-state="liquid">
      <div className="liquid-wave-frame">
        <canvas ref={canvasRef} className="liquid-wave-canvas" aria-hidden="true" />
        <div className="liquid-wave-overlay">
          <div className="liquid-wave-val tabular-nums">{valueLabel}</div>
          <div className="liquid-wave-sub">{sublabel}</div>
        </div>
      </div>
      <div className="liquid-wave-label">{label}</div>
    </div>
  )
}
