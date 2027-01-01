import { useState } from 'react'
import { motion } from 'framer-motion'
import type { ExhibitionStageProps } from './types'

/**
 * Exhibition Engine 6 — EditorialBentoShowcase
 * Asymmetric interlocking mosaic (1 large focal plate + companion plates).
 * Hovering any plate smoothly spotlights & illuminates its story with ZERO "..." truncation!
 */
export function EditorialBentoShowcase({ items, accentHex, stageKey, reduced = false }: ExhibitionStageProps) {
  const shown = items.slice(0, 4)
  const [focusIdx, setFocusIdx] = useState(0)

  if (shown.length === 0) return null

  return (
    <div
      className={`ex-bento-root count-${shown.length}`}
      data-exhibition-method="editorial_bento"
      data-stage-key={stageKey}
    >
      {shown.map((item, idx) => {
        const isHero = idx === 0
        const isFocus = idx === focusIdx
        return (
          <motion.article
            key={item.id}
            className={`ex-bento-cell is-cell-${idx} ${isHero ? 'is-hero' : ''} ${isFocus ? 'is-focused' : ''}`}
            onMouseEnter={() => setFocusIdx(idx)}
            animate={reduced ? undefined : { scale: isFocus ? 1.015 : 0.99 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            style={isFocus ? { borderColor: `${accentHex}99` } : undefined}
          >
            <div className="ex-bento-media">
              <img src={item.url} alt={item.alt} className="as-cover-img" loading="eager" decoding="async" />
            </div>
            <div className="ex-bento-body">
              <div className="ex-inline-meta">
                <span className="as-kicker">{item.kicker}</span>
                {item.badge && <span className="as-unesco-chip">{item.badge}</span>}
              </div>
              <h3 className="ex-bento-title">{item.title}</h3>
              <p className="ex-bento-desc">{item.description}</p>
            </div>
          </motion.article>
        )
      })}
    </div>
  )
}
