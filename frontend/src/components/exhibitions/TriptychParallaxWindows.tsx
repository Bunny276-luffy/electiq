import { useState } from 'react'
import { motion } from 'framer-motion'
import type { ExhibitionStageProps } from './types'

/**
 * Exhibition Engine 4 — TriptychParallaxWindows
 * Three generous side-by-side architectural windows with gentle opposing
 * internal vertical parallax drift (-y / +y / -y) and cursor-spotlight glow.
 */
export function TriptychParallaxWindows({ items, accentHex, stageKey, reduced = false }: ExhibitionStageProps) {
  const shown = items.slice(0, 3)
  const [focusIdx, setFocusIdx] = useState<number | null>(null)

  if (shown.length === 0) return null

  return (
    <div
      className="ex-triptych-root"
      data-exhibition-method="triptych_windows"
      data-stage-key={stageKey}
    >
      {shown.map((item, idx) => {
        const isLit = focusIdx === idx
        const dir = idx % 2 === 0 ? -1 : 1
        return (
          <motion.article
            key={item.id}
            className={`ex-triptych-col is-col-${idx} ${isLit ? 'is-lit' : ''}`}
            onMouseEnter={() => setFocusIdx(idx)}
            onMouseLeave={() => setFocusIdx(null)}
            animate={reduced ? undefined : { y: isLit ? -8 : 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            style={isLit ? { borderColor: `${accentHex}99` } : undefined}
          >
            <div className="ex-triptych-window">
              <motion.img
                src={item.url}
                alt={item.alt}
                className="ex-triptych-img"
                loading="eager"
                decoding="async"
                animate={
                  reduced
                    ? undefined
                    : { y: [dir * -6, dir * 6, dir * -6] }
                }
                transition={
                  reduced
                    ? undefined
                    : { duration: 10 + idx * 2, repeat: Infinity, ease: 'easeInOut' }
                }
              />
            </div>
            <div className="ex-triptych-copy">
              <span className="as-kicker">{item.kicker}</span>
              <h3 className="ex-triptych-title">{item.title}</h3>
              <p className="ex-triptych-desc">{item.description}</p>
            </div>
          </motion.article>
        )
      })}
    </div>
  )
}
