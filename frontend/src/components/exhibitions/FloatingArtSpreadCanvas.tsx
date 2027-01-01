import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import type { ExhibitionStageProps } from './types'

/**
 * Exhibition Engine 3 — FloatingArtSpreadCanvas
 * Cursor-parallax spatial tabletop collage arranging 3–4 plates simultaneously
 * across an airy museum spread; moving the cursor gently tilts/pans the plane!
 */
export function FloatingArtSpreadCanvas({ items, accentHex, stageKey, reduced = false }: ExhibitionStageProps) {
  const shown = items.slice(0, 4)
  const [activeIdx, setActiveIdx] = useState(0)
  const [tilt, setTilt] = useState({ x: 0, y: 0 })
  const [hovered, setHovered] = useState(false)

  useEffect(() => { setActiveIdx(0) }, [stageKey])

  useEffect(() => {
    if (reduced || hovered || shown.length <= 1) return
    const timer = window.setInterval(() => setActiveIdx((i) => (i + 1) % shown.length), 3800)
    return () => window.clearInterval(timer)
  }, [reduced, hovered, shown.length])

  if (shown.length === 0) return null
  const active = shown[Math.min(activeIdx, shown.length - 1)]

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reduced) return
    const r = e.currentTarget.getBoundingClientRect()
    setTilt({
      x: ((e.clientX - r.left) / r.width - 0.5) * 2,
      y: ((e.clientY - r.top) / r.height - 0.5) * 2,
    })
  }

  return (
    <div
      className="ex-spread-root"
      data-exhibition-method="floating_spread"
      data-stage-key={stageKey}
      onMouseMove={onMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => { setHovered(false); setTilt({ x: 0, y: 0 }) }}
    >
      <div className="ex-spread-table">
        {shown.map((item, idx) => {
          const isActive = idx === activeIdx
          const depth = (idx + 1) * 6
          return (
            <motion.figure
              key={item.id}
              className={`ex-spread-plate is-slot-${idx} ${isActive ? 'is-focused' : ''}`}
              onMouseEnter={() => setActiveIdx(idx)}
              animate={{
                x: reduced ? 0 : -tilt.x * depth,
                y: reduced ? 0 : -tilt.y * (depth * 0.7),
                scale: isActive ? 1.04 : 0.94,
                opacity: isActive ? 1 : 0.62,
              }}
              transition={{ type: 'spring', stiffness: 120, damping: 20 }}
              style={isActive ? { borderColor: `${accentHex}AA`, zIndex: 8 } : undefined}
            >
              <img src={item.url} alt={item.alt} className="as-cover-img" loading="eager" decoding="async" />
              <span className="ex-spread-tag">{String(idx + 1).padStart(2, '0')} · {item.title.split(',')[0]}</span>
            </motion.figure>
          )
        })}
      </div>

      <aside className="ex-spread-caption">
        <div className="ex-inline-meta">
          <span className="as-kicker">{active.kicker}</span>
          {active.badge && <span className="as-unesco-chip">{active.badge}</span>}
        </div>
        <h3 className="ex-spread-title">{active.title}</h3>
        <p className="ex-spread-desc">{active.description}</p>
        {active.credit && <span className="as-credit-mini">{active.credit}</span>}
      </aside>
    </div>
  )
}
