import { useEffect, useRef } from 'react'
import Matter from 'matter-js'
import { useMotion } from '../../context/MotionContext'

interface PhysicsTokenArenaProps {
  score: number
  answeredCount: number
  lastCorrect: boolean | null
  resetKey: number
}

/**
 * Matter.js 2D rigid-body physics token drop arena for the Knowledge Quiz.
 * Drops glowing physical restitution tokens for every answered question (cleanly disposed on unmount).
 */
export function PhysicsTokenArena({
  score,
  answeredCount,
  lastCorrect,
  resetKey,
}: PhysicsTokenArenaProps) {
  const { reduced } = useMotion()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const engineRef = useRef<Matter.Engine | null>(null)
  const bodiesRef = useRef<Array<{ body: Matter.Body; color: string; label: string }>>([])
  const countRef = useRef(0)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || typeof window === 'undefined' || reduced) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const W = canvas.width
    const H = canvas.height
    const engine = Matter.Engine.create({ gravity: { x: 0, y: 1.15, scale: 0.001 } })
    engineRef.current = engine
    bodiesRef.current = []
    countRef.current = 0

    const floor = Matter.Bodies.rectangle(W / 2, H + 12, W + 40, 26, { isStatic: true, restitution: 0.55 })
    const leftWall = Matter.Bodies.rectangle(-12, H / 2, 24, H * 2, { isStatic: true })
    const rightWall = Matter.Bodies.rectangle(W + 12, H / 2, 24, H * 2, { isStatic: true })
    Matter.Composite.add(engine.world, [floor, leftWall, rightWall])

    // Seed 3 ambient atlas orbs gently on reset
    for (let i = 0; i < 3; i++) {
      const b = Matter.Bodies.circle(80 + i * 70, 22 + i * 6, 12, {
        restitution: 0.68,
        friction: 0.08,
      })
      Matter.Composite.add(engine.world, b)
      bodiesRef.current.push({ body: b, color: '#C9A45C', label: '★' })
    }

    let rafId = 0
    let last = performance.now()
    const step = (now: number) => {
      const dt = Math.min(32, now - last)
      last = now
      Matter.Engine.update(engine, dt)
      ctx.clearRect(0, 0, W, H)

      for (const item of bodiesRef.current) {
        const { x, y } = item.body.position
        ctx.save()
        ctx.translate(x, y)
        ctx.rotate(item.body.angle)
        ctx.beginPath()
        ctx.arc(0, 0, 12, 0, Math.PI * 2)
        ctx.fillStyle = item.color
        ctx.fill()
        ctx.strokeStyle = 'rgba(255,255,255,0.45)'
        ctx.lineWidth = 1.5
        ctx.stroke()
        ctx.fillStyle = '#070b14'
        ctx.font = 'bold 10px Inter, sans-serif'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(item.label, 0, 0.5)
        ctx.restore()
      }
      rafId = window.requestAnimationFrame(step)
    }
    rafId = window.requestAnimationFrame(step)

    return () => {
      window.cancelAnimationFrame(rafId)
      Matter.World.clear(engine.world, false)
      Matter.Engine.clear(engine)
      engineRef.current = null
      bodiesRef.current = []
    }
  }, [resetKey, reduced])

  useEffect(() => {
    const engine = engineRef.current
    if (!engine || reduced || answeredCount <= countRef.current) return
    countRef.current = answeredCount
    const x = 44 + ((answeredCount * 53) % 240)
    const isOk = lastCorrect !== false
    const body = Matter.Bodies.circle(x, 14, 12, {
      restitution: 0.72,
      friction: 0.06,
      frictionAir: 0.01,
    })
    Matter.Body.setAngularVelocity(body, isOk ? 0.14 : -0.14)
    Matter.Composite.add(engine.world, body)
    bodiesRef.current.push({
      body,
      color: isOk ? '#5FB8A2' : '#E11D48',
      label: isOk ? '✓' : '!',
    })
  }, [answeredCount, lastCorrect, reduced])

  if (reduced) {
    return (
      <div className="physics-arena-static" aria-label="Quiz progress token tray">
        <span className="tabular-nums">
          <strong>{score}</strong> correct · <strong>{answeredCount}</strong> answered (Quiet mode)
        </span>
      </div>
    )
  }

  return (
    <div className="physics-arena-wrap" aria-label="Matter.js rigid-body quiz token tray">
      <div className="physics-arena-head">
        <span>MATTER.JS PHYSICS TOKENS</span>
        <span className="tabular-nums">{score}/{answeredCount} correct</span>
      </div>
      <canvas ref={canvasRef} width={340} height={86} className="physics-arena-canvas" />
    </div>
  )
}
