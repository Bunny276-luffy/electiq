import { motion } from 'framer-motion'
import type { ExhibitionStageProps } from './types'

/**
 * Editorial Choreography 1 — Sticky Split-Scroll Monograph
 * Sticky narrative sidebar paired with spacious full-frame 16:10 stacked plates.
 * Zero truncated titles, zero squished slivers, click-to-open MediaVaultLightbox!
 */
export function StickyMonographGallery({
  items,
  accentHex,
  stageKey,
  reduced = false,
  nativeHint,
  onOpenLightbox,
}: ExhibitionStageProps) {
  if (items.length === 0) return null

  return (
    <div
      className="ex-monograph-root"
      data-exhibition-method="sticky_monograph"
      data-stage-key={stageKey}
    >
      <aside className="ex-monograph-aside">
        <span className="ex-monograph-count" style={{ color: accentHex }}>
          {String(items.length).padStart(2, '0')} Plates
        </span>
        {nativeHint && (
          <p className="ex-monograph-native notranslate" translate="no">
            {nativeHint}
          </p>
        )}
        <p className="ex-monograph-lead">
          Each plate is presented unobstructed in full landscape proportion. Select any photograph to inspect full resolution and source attribution.
        </p>
        <ul className="ex-monograph-index">
          {items.map((item, idx) => (
            <li key={item.id}>
              <button
                type="button"
                className="ex-monograph-jump"
                onClick={() => onOpenLightbox?.(item, idx, items)}
              >
                <span className="ex-idx-num" style={{ color: accentHex }}>
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span>{item.title}</span>
              </button>
            </li>
          ))}
        </ul>
      </aside>

      <div className="ex-monograph-stack">
        {items.map((item, idx) => (
          <motion.article
            key={item.id}
            className="ex-monograph-plate"
            initial={reduced ? undefined : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.16 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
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
        ))}
      </div>
    </div>
  )
}
