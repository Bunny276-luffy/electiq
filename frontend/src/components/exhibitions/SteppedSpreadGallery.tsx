import type { ExhibitionStageProps } from './types'

/**
 * Editorial Choreography 5 — Stepped Shoji / Terrace Editorial Spread
 * Calm, spacious 2-column stepped horizontal offset with zero overlap, zero empty grid holes, and full 16:10 plates.
 */
export function SteppedSpreadGallery({
  items,
  accentHex,
  stageKey,
  onOpenLightbox,
}: ExhibitionStageProps) {
  if (items.length === 0) return null
  const hasOddLead = items.length % 2 === 1

  return (
    <div
      className="ex-stepped-root"
      data-exhibition-method="stepped_spread"
      data-stage-key={stageKey}
    >
      {items.map((item, idx) => {
        const isSpanFull = hasOddLead && idx === 0
        const pairIdx = hasOddLead ? idx - 1 : idx
        const isOffset = !isSpanFull && pairIdx % 2 === 1
        return (
          <article
            key={item.id}
            className={`ex-stepped-card ${isSpanFull ? 'is-span-full' : ''} ${isOffset ? 'is-stepped-down' : ''}`}
          >
            <button
              type="button"
              className="ex-plate-btn"
              onClick={() => onOpenLightbox?.(item, idx, items)}
              aria-label={`View full photograph: ${item.title}`}
            >
              <div className="ex-frame-16x10">
                <img src={item.url} alt={item.alt} className="as-cover-img" loading="eager" decoding="async" />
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
          </article>
        )
      })}
    </div>
  )
}
