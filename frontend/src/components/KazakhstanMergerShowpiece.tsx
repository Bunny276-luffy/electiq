import { useEffect, useMemo, useRef, useState } from 'react'
import { Pause, Play, RotateCcw } from 'lucide-react'
import { useMotion } from '../context/MotionContext'

interface MergerDot {
  id: number
  origin: 'majilis' | 'senate'
  bx: number
  by: number
  ax: number
  ay: number
  dissolved: boolean
}

function buildArcPoints(
  count: number,
  cx: number,
  cy: number,
  innerR: number,
  outerR: number,
  rows: number
): Array<[number, number]> {
  const radii: number[] = []
  for (let r = 0; r < rows; r++) {
    radii.push(innerR + (rows === 1 ? 0 : (r / (rows - 1)) * (outerR - innerR)))
  }
  const sumR = radii.reduce((a, b) => a + b, 0)
  let assigned = 0
  const perRow = radii.map((rad, i) => {
    const n = i === rows - 1 ? count - assigned : Math.max(4, Math.round((rad / sumR) * count))
    assigned += n
    return n
  })

  const pts: Array<[number, number]> = []
  for (let r = 0; r < rows; r++) {
    const c = Math.max(1, perRow[r])
    const rad = radii[r]
    for (let i = 0; i < c; i++) {
      const theta = Math.PI - (c === 1 ? 0.5 : i / (c - 1)) * Math.PI
      pts.push([cx + Math.cos(theta) * rad, cy - Math.sin(theta) * rad])
    }
  }
  return pts
}

/**
 * Showpiece Interactive: Kazakhstan's August 2026 Bicameral-to-Kurultai Merger.
 * Smoothly scrubs or plays 148 ink dots transitioning from two separate chambers
 * (98 Mäjilis + 50 Senate) into the single unified 145-seat Kurultai hemicycle
 * (with 3 net seats dissolving as hollow rings).
 */
export function KazakhstanMergerShowpiece() {
  const { reduced } = useMotion()
  const [progress, setProgress] = useState<number>(reduced ? 1 : 0)
  const [playing, setPlaying] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const dots = useMemo<MergerDot[]>(() => {
    const majPts = buildArcPoints(98, 250, 224, 62, 138, 4)
    const senPts = buildArcPoints(50, 620, 224, 54, 112, 3)
    const kurPts = buildArcPoints(145, 435, 240, 78, 198, 5)

    const all: MergerDot[] = []
    let k = 0
    majPts.forEach(([bx, by], idx) => {
      const target = kurPts[k] ?? [435, 240]
      all.push({
        id: idx + 1,
        origin: 'majilis',
        bx,
        by,
        ax: target[0],
        ay: target[1],
        dissolved: false,
      })
      k++
    })
    senPts.forEach(([bx, by], idx) => {
      const dissolved = idx >= 47 // 98 + 47 = 145 seated; 3 seats net dissolved
      const target = dissolved ? [435 + (idx - 48) * 28, 165] : kurPts[k] ?? [435, 240]
      all.push({
        id: 99 + idx,
        origin: 'senate',
        bx,
        by,
        ax: target[0],
        ay: target[1],
        dissolved,
      })
      if (!dissolved) k++
    })
    return all
  }, [])

  // Play animation loop when triggered
  useEffect(() => {
    if (!playing || reduced) return
    let raf = 0
    let last = performance.now()
    const target = progress >= 0.98 ? 0 : 1
    const dir = target > progress ? 1 : -1

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      setProgress((prev) => {
        const next = prev + dir * dt * 0.42
        if ((dir > 0 && next >= 1) || (dir < 0 && next <= 0)) {
          setPlaying(false)
          return dir > 0 ? 1 : 0
        }
        return next
      })
      raf = window.requestAnimationFrame(step)
    }
    raf = window.requestAnimationFrame(step)
    return () => window.cancelAnimationFrame(raf)
  }, [playing, reduced])

  // Render 60 FPS HTML5 Canvas schematic
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const W = 870
    const H = 285
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = W * dpr
    canvas.height = H * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, W, H)

    const isDark = document.documentElement.getAttribute('data-theme') === 'dark'
    const inkPrimary = isDark ? '#67E8F9' : '#0369A1'
    const inkSenate = isDark ? '#EAB308' : '#A16207'
    const inkMuted = isDark ? 'rgba(246,243,235,0.28)' : 'rgba(20,24,33,0.22)'
    const inkText = isDark ? '#F6F3EB' : '#141821'
    const inkSub = isDark ? '#A6ADBC' : '#525763'

    // Cubic ease-in-out
    const eased = progress < 0.5 ? 4 * progress ** 3 : 1 - ((-2 * progress + 2) ** 3) / 2

    // Subtle baseline arcs
    ctx.strokeStyle = inkMuted
    ctx.lineWidth = 1
    ctx.setLineDash([3, 4])
    if (eased < 0.85) {
      ctx.globalAlpha = 1 - eased
      ctx.beginPath()
      ctx.arc(250, 224, 146, Math.PI, 0)
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(620, 224, 120, Math.PI, 0)
      ctx.stroke()
    }
    if (eased > 0.15) {
      ctx.globalAlpha = eased
      ctx.beginPath()
      ctx.arc(435, 240, 206, Math.PI, 0)
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(435, 240, 72, Math.PI, 0)
      ctx.stroke()
    }
    ctx.setLineDash([])
    ctx.globalAlpha = 1

    // Labels cleanly cross-fading with zero mid-flight overlap
    ctx.textAlign = 'center'
    if (eased < 0.38) {
      ctx.globalAlpha = Math.max(0, 1 - eased / 0.38)
      ctx.fillStyle = inkText
      ctx.font = '600 13px Inter, sans-serif'
      ctx.fillText('MÄJILIS · 98 SEATS', 250, 250)
      ctx.fillText('SENATE · 50 SEATS', 620, 250)
      ctx.fillStyle = inkSub
      ctx.font = '500 12px Inter, sans-serif'
      ctx.fillText('Pre-Aug 2026 Lower Chamber', 250, 269)
      ctx.fillText('Pre-Aug 2026 Upper Chamber', 620, 269)
    }
    if (eased > 0.58) {
      ctx.globalAlpha = Math.max(0, (eased - 0.58) / 0.42)
      ctx.fillStyle = inkText
      ctx.font = '600 14px Inter, sans-serif'
      ctx.fillText('UNIFIED KURULTAI · 145 SEATS', 435, 268)
    }
    ctx.globalAlpha = 1

    // Spring-curved seat dot trajectories
    for (const d of dots) {
      const arcLift = Math.sin(eased * Math.PI) * (d.origin === 'majilis' ? -34 : -48)
      const x = d.bx + (d.ax - d.bx) * eased
      const y = d.by + (d.ay - d.by) * eased + arcLift

      if (d.dissolved) {
        const ringAlpha = 1 - eased * 0.68
        ctx.globalAlpha = Math.max(0.22, ringAlpha)
        ctx.beginPath()
        ctx.arc(x, y, 4.6, 0, Math.PI * 2)
        if (eased < 0.55) {
          ctx.fillStyle = inkSenate
          ctx.fill()
        } else {
          ctx.strokeStyle = inkSenate
          ctx.lineWidth = 1.4
          ctx.stroke()
        }
        ctx.globalAlpha = 1
      } else {
        ctx.beginPath()
        ctx.arc(x, y, 4.4, 0, Math.PI * 2)
        ctx.fillStyle = d.origin === 'senate' && eased < 0.72 ? inkSenate : inkPrimary
        ctx.fill()
      }
    }

    // Dissolve annotation once merged
    if (eased > 0.78) {
      ctx.globalAlpha = (eased - 0.78) / 0.22
      ctx.fillStyle = inkSenate
      ctx.font = '600 12px Inter, sans-serif'
      ctx.fillText('3 seats dissolved (148 → 145)', 435, 193)
      ctx.globalAlpha = 1
    }
  }, [progress, dots])

  const pct = Math.round(progress * 100)
  const stageLabel =
    progress < 0.2
      ? 'Pre-Aug 2026 Bicameral (98 + 50 = 148 seats)'
      : progress > 0.8
        ? 'Aug 2026 Unicameral Reform (145-Seat Kurultai)'
        : 'Merging Chambers — Reallocating Parliamentary Seats'

  return (
    <section className="kz-merger-shell" aria-label="Kazakhstan 2026 Bicameral-to-Kurultai Merger Scrubber">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 14, paddingBottom: 16, borderBottom: '1px solid var(--border)' }}>
        <div>
          <div className="eyebrow-ink" style={{ color: 'var(--country-primary)' }}>
            Constitutional Reform Showpiece · August 2026
          </div>
          <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(1.65rem, 2.8vw, 2.3rem)', fontWeight: 500, marginTop: 4 }}>
            Bicameral-to-Kurultai Chamber Merger
          </h3>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginTop: 6, maxWidth: 680 }}>
            Scrub or play how Kazakhstan’s constitutional reform dissolved the separate Mäjilis (98) and Senate (50) into
            a single 145-seat unicameral <strong style={{ color: 'var(--text)' }}>Kurultai</strong> (3 net seats removed as hollow rings).
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          {!reduced && (
            <button
              type="button"
              className="arch-cycle-btn"
              style={{ borderColor: 'var(--country-primary)', color: 'var(--country-primary)' }}
              onClick={() => setPlaying((v) => !v)}
              aria-label={playing ? 'Pause merger animation' : 'Play merger animation'}
            >
              {playing ? <Pause size={12} aria-hidden="true" /> : <Play size={12} aria-hidden="true" />}
              <span>{playing ? 'Pause' : progress >= 0.98 ? 'Replay' : 'Play Merger'}</span>
            </button>
          )}
          <button
            type="button"
            className="arch-cycle-btn"
            onClick={() => {
              setPlaying(false)
              setProgress(0)
            }}
            aria-label="Reset to pre-2026 bicameral layout"
          >
            <RotateCcw size={12} aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* 60 FPS Canvas Merger Stage */}
      <div className="kz-merger-canvas-wrap">
        <canvas
          ref={canvasRef}
          style={{ width: '100%', maxWidth: 870, height: 'auto', display: 'block', margin: '0 auto' }}
          aria-hidden="true"
        />
      </div>

      {/* Scrubber Control */}
      <div style={{ paddingTop: 14, borderTop: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem', letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 8 }}>
          <span>Before · 98 + 50 (148)</span>
          <strong style={{ color: 'var(--text)' }} data-testid="kz-merger-stage">{stageLabel}</strong>
          <span>After · 145 Kurultai</span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          value={pct}
          aria-label="Kazakhstan 2026 bicameral to unicameral Kurultai merger scrubber"
          className="editorial-range"
          onChange={(e) => {
            setPlaying(false)
            setProgress(Number(e.target.value) / 100)
          }}
        />
      </div>

      <div className="kz-merger-metrics">
        <div>
          <div className="ed-stat-label">Before Reform</div>
          <div className="kz-merger-num tabular-nums">148</div>
          <div className="ed-stat-note">98 Mäjilis + 50 Senate</div>
        </div>
        <div>
          <div className="ed-stat-label">After Reform</div>
          <div className="kz-merger-num tabular-nums" style={{ color: 'var(--country-primary)' }}>145</div>
          <div className="ed-stat-note">Unified unicameral Kurultai</div>
        </div>
        <div>
          <div className="ed-stat-label">Net Change</div>
          <div className="kz-merger-num tabular-nums">−3</div>
          <div className="ed-stat-note">Hollow rings fade out</div>
        </div>
      </div>
    </section>
  )
}
