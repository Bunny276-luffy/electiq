import { motion } from 'framer-motion'
import type { ExhibitionStageProps } from './types'

/**
 * Editorial Choreography 5 — Stepped Shoji / Terrace Editorial Spread
 * Calm, spacious 2-column stepped horizontal offset with zero overlap and full 16:10 plates.
 */
export function SteppedSpreadGallery({
  items,
  accentHex,
  stageKey,
  reduced = false,
  onOpenLightbox,
}: ExhibitionStageProps) {
  if (items.length === 0) return null

  return (
    <div
      className="ex-stepped-root"
      data-exhibition-method="stepped_spread"
      data-stage-key={stageKey}
    >
      {items.map((item, idx) => {
        const isOffset = idx % 2 === 1
        return (
          <motion.article
            key={item.id}
            className={`ex-stepped-card ${isOffset ? 'is-stepped-down' : ''}`}
            initial={reduced ? undefined : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.14 }}
            transition={{ duration: 0.44, delay: isOffset ? 0.06 : 0, ease: [0.22, 1, 0.36, 1] }}
          >
            <button
              type="button"
              className="ex-plate-btn"
              onClick={() => onOpenLightbox?.(item, idx, items)}
              aria-label={`View full photograph: ${item.title}`}
            >
              <div className="ex-frame-16x10">
                <img src={item.url} alt={item.alt} className="as-cover-img" loading="lazy" decoding="async" />
              </div>
            </button>
            <div className="ex-plate-copy">
              <div className="ex-inline-meta">
                <span className="ex-zigzag-num" style={{ color: accentHex }}>
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span className="as-kicker">{item.kicker}</span>
                {item.badge && <span className="as-unesco-chip">{item.badge}</span>}
              </div>
              <h3 className="ex-plate-title">{item.title}</h3>
              <p className="ex-plate-desc">{item.description}</p>
              {item.credit && <span className="as-credit-mini">{item.credit}</span>}
            </div>
          </motion.article>
        )
      })}
    </div>
  )
}
