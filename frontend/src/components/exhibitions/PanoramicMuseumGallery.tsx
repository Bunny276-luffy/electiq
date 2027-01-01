import { motion } from 'framer-motion'
import type { ExhibitionStageProps } from './types'

/**
 * Editorial Choreography 3 — Panoramic Lead Horizon + 2×2 Museum Plates
 * Lead full-width 16:9 panoramic plate followed by a balanced 2×2 grid of 16:10 museum plates.
 */
export function PanoramicMuseumGallery({
  items,
  stageKey,
  reduced = false,
  onOpenLightbox,
}: ExhibitionStageProps) {
  if (items.length === 0) return null
  const [lead, ...rest] = items

  return (
    <div
      className="ex-panmuseum-root"
      data-exhibition-method="panoramic_museum"
      data-stage-key={stageKey}
    >
      <motion.article
        className="ex-panmuseum-lead"
        initial={reduced ? undefined : { opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.14 }}
        transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
      >
        <button
          type="button"
          className="ex-plate-btn"
          onClick={() => onOpenLightbox?.(lead, 0, items)}
          aria-label={`View full photograph: ${lead.title}`}
        >
          <div className="ex-frame-16x9">
            <img src={lead.url} alt={lead.alt} className="as-cover-img" loading="lazy" decoding="async" />
          </div>
        </button>
        <div className="ex-panmuseum-lead-copy">
          <div>
            <div className="ex-inline-meta">
              <span className="as-kicker">{lead.kicker}</span>
              {lead.badge && <span className="as-unesco-chip">{lead.badge}</span>}
            </div>
            <h3 className="ex-plate-title is-lg">{lead.title}</h3>
          </div>
          <div className="ex-panmuseum-lead-aside">
            <p className="ex-plate-desc">{lead.description}</p>
            {lead.credit && <span className="as-credit-mini">{lead.credit}</span>}
          </div>
        </div>
      </motion.article>

      {rest.length > 0 && (
        <div className={`ex-panmuseum-grid ${rest.length === 3 ? 'is-cols-3' : 'is-cols-2'}`}>
          {rest.map((item, offsetIdx) => {
            const idx = offsetIdx + 1
            return (
              <motion.article
                key={item.id}
                className="ex-museum-card"
                initial={reduced ? undefined : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.14 }}
                transition={{ duration: 0.42, delay: Math.min(offsetIdx * 0.06, 0.18), ease: [0.22, 1, 0.36, 1] }}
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
      )}
    </div>
  )
}
