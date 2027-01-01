import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import type { ExhibitionStageProps } from './types'

/**
 * Exhibition Engine 1 — AccordionLouverGallery
 * Expanding vertical architectural strips sitting side-by-side (`flex: 1` -> `flex: 4.4`)
 * Responds fluidly to pointer hover AND runs a calm autonomous cycle when idle.
 */
export function AccordionLouverGallery({ items, accentHex, stageKey, reduced = false }: ExhibitionStageProps) {
  const shown = items.slice(0, 5)
  const [activeIdx, setActiveIdx] = useState(0)
  const [hovered, setHovered] = useState(false)

  useEffect(() => { setActiveIdx(0) }, [stageKey])

  useEffect(() => {
    if (reduced || hovered || shown.length <= 1) return
    const timer = window.setInterval(() => {
      setActiveIdx((i) => (i + 1) % shown.length)
    }, 3900)
    return () => window.clearInterval(timer)
  }, [reduced, hovered, shown.length])

  if (shown.length === 0) return null

  return (
    <div
      className="ex-louver-root"
      data-exhibition-method="accordion_louver"
      data-stage-key={stageKey}
      data-active-index={activeIdx + 1}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {shown.map((item, idx) => {
        const isActive = idx === activeIdx
        return (
          <motion.article
            key={item.id}
            className={`ex-louver-strip ${isActive ? 'is-expanded' : ''}`}
            onMouseEnter={() => setActiveIdx(idx)}
            onFocus={() => setActiveIdx(idx)}
            tabIndex={0}
            layout={!reduced}
            transition={{ duration: reduced ? 0.12 : 0.55, ease: [0.22, 1, 0.36, 1] }}
            style={isActive ? { borderColor: `${accentHex}88` } : undefined}
          >
            <img
              src={item.url}
              alt={item.alt}
              className="ex-louver-img"
              loading="eager"
              decoding="async"
            />
            <div className="ex-louver-scrim" aria-hidden="true" />
            <span className="ex-louver-num">{String(idx + 1).padStart(2, '0')}</span>

            <div className={`ex-louver-copy ${isActive ? 'is-visible' : ''}`}>
              <div className="ex-inline-meta">
                <span className="as-kicker">{item.kicker}</span>
                {item.badge && <span className="as-unesco-chip">{item.badge}</span>}
              </div>
              <h3 className="ex-louver-title">{item.title}</h3>
              {isActive && <p className="ex-louver-desc">{item.description}</p>}
            </div>
          </motion.article>
        )
      })}
    </div>
  )
}
