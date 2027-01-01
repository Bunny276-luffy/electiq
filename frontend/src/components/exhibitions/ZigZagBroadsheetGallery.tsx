import { motion } from 'framer-motion'
import type { ExhibitionStageProps } from './types'

/**
 * Editorial Choreography 2 — Alternating Asymmetric Zig-Zag Broadsheet
 * Generous 3:2 full-frame editorial plates alternating image/prose rhythm.
 */
export function ZigZagBroadsheetGallery({
  items,
  accentHex,
  stageKey,
  reduced = false,
  onOpenLightbox,
}: ExhibitionStageProps) {
  if (items.length === 0) return null

  return (
    <div
      className="ex-zigzag-root"
      data-exhibition-method="zigzag_broadsheet"
      data-stage-key={stageKey}
    >
      {items.map((item, idx) => {
        const isReversed = idx % 2 === 1
        return (
          <motion.article
            key={item.id}
            className={`ex-zigzag-row ${isReversed ? 'is-reversed' : ''}`}
            initial={reduced ? undefined : { opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.16 }}
            transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
          >
            <button
              type="button"
              className="ex-plate-btn ex-zigzag-media"
              onClick={() => onOpenLightbox?.(item, idx, items)}
              aria-label={`View full photograph: ${item.title}`}
            >
              <div className="ex-frame-3x2">
                <img src={item.url} alt={item.alt} className="as-cover-img" loading="lazy" decoding="async" />
              </div>
            </button>

            <div className="ex-zigzag-copy">
              <div className="ex-inline-meta">
                <span className="ex-zigzag-num" style={{ color: accentHex }}>
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span className="as-kicker">{item.kicker}</span>
                {item.badge && <span className="as-unesco-chip">{item.badge}</span>}
              </div>
              <h3 className="ex-plate-title is-lg">{item.title}</h3>
              <p className="ex-plate-desc">{item.description}</p>
              {item.credit && <span className="as-credit-mini">{item.credit}</span>}
            </div>
          </motion.article>
        )
      })}
    </div>
  )
}
