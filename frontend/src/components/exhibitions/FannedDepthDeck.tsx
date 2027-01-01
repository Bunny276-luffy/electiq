import { useEffect, useState } from 'react'
import { AnimatePresence, motion, type PanInfo } from 'framer-motion'
import type { ExhibitionStageProps } from './types'

/**
 * Exhibition Engine 5 — FannedDepthDeck
 * Tactile layered archival prints resting in a diagonal depth stack that
 * smoothly peel and deal automatically (plus respond to horizontal drag/wheel-X!).
 */
export function FannedDepthDeck({ items, accentHex, stageKey, reduced = false }: ExhibitionStageProps) {
  const count = items.length
  const [idx, setIdx] = useState(0)
  const [hovered, setHovered] = useState(false)

  useEffect(() => { setIdx(0) }, [stageKey])

  useEffect(() => {
    if (reduced || hovered || count <= 1) return
    const timer = window.setInterval(() => setIdx((i) => (i + 1) % count), 3900)
    return () => window.clearInterval(timer)
  }, [reduced, hovered, count])

  if (count === 0) return null
  const safeIdx = ((idx % count) + count) % count
  const active = items[safeIdx]
  const back1 = items[(safeIdx + 1) % count]
  const back2 = items[(safeIdx + 2) % count]

  const onDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.x < -45 || info.velocity.x < -260) setIdx((i) => (i + 1) % count)
    else if (info.offset.x > 45 || info.velocity.x > 260) setIdx((i) => (i - 1 + count) % count)
  }

  return (
    <div
      className="ex-deck-root"
      data-exhibition-method="fanned_deck"
      data-stage-key={stageKey}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <motion.div
        className="ex-deck-stack"
        drag={count > 1 ? 'x' : false}
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.22}
        onDragEnd={onDragEnd}
      >
        {count > 2 && (
          <div className="ex-deck-back is-b2" aria-hidden="true">
            <img src={back2.url} alt="" className="as-cover-img" draggable={false} />
          </div>
        )}
        {count > 1 && (
          <div
            className="ex-deck-back is-b1"
            aria-hidden="true"
            onClick={() => setIdx((i) => (i + 1) % count)}
          >
            <img src={back1.url} alt="" className="as-cover-img" draggable={false} />
          </div>
        )}
        <AnimatePresence mode="wait">
          <motion.figure
            key={active.id}
            className="ex-deck-front"
            initial={reduced ? { opacity: 0 } : { opacity: 0, x: 52, y: 24, rotate: 3.5, scale: 0.94 }}
            animate={{ opacity: 1, x: 0, y: 0, rotate: -1, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, x: -64, y: -20, rotate: -4, scale: 0.92 }}
            transition={{ duration: reduced ? 0.14 : 0.48, ease: [0.22, 1, 0.36, 1] }}
            style={{ borderColor: `${accentHex}55` }}
          >
            <img src={active.url} alt={active.alt} className="as-cover-img" draggable={false} />
          </motion.figure>
        </AnimatePresence>
      </motion.div>

      <aside className="ex-deck-copy">
        <div className="ex-inline-meta">
          <span className="as-kicker">{active.kicker}</span>
          {active.badge && <span className="as-unesco-chip">{active.badge}</span>}
        </div>
        <h3 className="ex-deck-title">{active.title}</h3>
        <p className="ex-deck-desc">{active.description}</p>
        <div className="ex-deck-meter">
          <span className="as-kicker">{String(safeIdx + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}</span>
          <div className="ex-mini-track">
            <div className="ex-mini-fill" style={{ width: `${((safeIdx + 1) / count) * 100}%`, background: accentHex }} />
          </div>
        </div>
      </aside>
    </div>
  )
}
