import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import type { ExhibitionStageProps } from './types'

/**
 * Exhibition Engine 7 — Orbital3DRingStage
 * True 3D `preserve-3d` curved cylinder/ellipse ring used AT MOST on ONE page
 * of select countries (never repeated across 4 pages!).
 */
export function Orbital3DRingStage({ items, accentHex, stageKey, reduced = false }: ExhibitionStageProps) {
  const shown = items.slice(0, 5)
  const count = shown.length
  const [activeIdx, setActiveIdx] = useState(0)
  const [hovered, setHovered] = useState(false)

  useEffect(() => { setActiveIdx(0) }, [stageKey])

  useEffect(() => {
    if (reduced || hovered || count <= 1) return
    const timer = window.setInterval(() => setActiveIdx((i) => (i + 1) % count), 3900)
    return () => window.clearInterval(timer)
  }, [reduced, hovered, count])

  if (count === 0) return null
  const active = shown[activeIdx]

  return (
    <div
      className="ex-ring-root"
      data-exhibition-method="orbital_ring"
      data-stage-key={stageKey}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="ex-ring-viewport">
        {shown.map((item, idx) => {
          let offset = idx - activeIdx
          if (offset > count / 2) offset -= count
          if (offset < -count / 2) offset += count
          const abs = Math.abs(offset)
          const isFront = offset === 0
          return (
            <motion.figure
              key={item.id}
              className={`ex-ring-card ${isFront ? 'is-front' : ''}`}
              onClick={() => setActiveIdx(idx)}
              animate={{
                x: offset * 240,
                z: isFront ? 0 : -150 * abs,
                rotateY: offset * -26,
                scale: isFront ? 1 : Math.max(0.7, 0.88 - abs * 0.1),
                opacity: isFront ? 1 : Math.max(0.28, 0.65 - abs * 0.22),
              }}
              transition={{ duration: reduced ? 0.14 : 0.62, ease: [0.22, 1, 0.36, 1] }}
              style={{ zIndex: 10 - abs, borderColor: isFront ? `${accentHex}99` : undefined }}
            >
              <img src={item.url} alt={item.alt} className="as-cover-img" draggable={false} />
            </motion.figure>
          )
        })}
      </div>

      <div className="ex-ring-caption">
        <div className="ex-inline-meta">
          <span className="as-kicker">{active.kicker}</span>
          {active.badge && <span className="as-unesco-chip">{active.badge}</span>}
        </div>
        <h3 className="ex-ring-title">{active.title}</h3>
        <p className="ex-ring-desc">{active.description}</p>
      </div>
    </div>
  )
}
