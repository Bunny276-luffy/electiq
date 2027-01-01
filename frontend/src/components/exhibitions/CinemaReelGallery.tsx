import { useRef } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { ExhibitionStageProps } from './types'

/**
 * Editorial Choreography 4 — Single-Plane Full-Aspect Horizontal Cinema Reel
 * Unobstructed 16:10 plates on one flat horizontal plane (ZERO tilt/overlap!),
 * with crisp ← / → buttons and natural horizontal drag/scroll support.
 */
export function CinemaReelGallery({
  items,
  accentHex,
  stageKey,
  onOpenLightbox,
}: ExhibitionStageProps) {
  const trackRef = useRef<HTMLDivElement | null>(null)
  const dragRef = useRef<{ active: boolean; startX: number; scrollLeft: number; moved: boolean }>({
    active: false,
    startX: 0,
    scrollLeft: 0,
    moved: false,
  })

  if (items.length === 0) return null

  const nudge = (dir: -1 | 1) => {
    const el = trackRef.current
    if (!el) return
    const step = Math.max(360, Math.round(el.clientWidth * 0.72))
    el.scrollBy({ left: dir * step, behavior: 'smooth' })
  }

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = trackRef.current
    if (!el) return
    dragRef.current = { active: true, startX: e.clientX, scrollLeft: el.scrollLeft, moved: false }
  }

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = trackRef.current
    if (!el || !dragRef.current.active) return
    const dx = e.clientX - dragRef.current.startX
    if (Math.abs(dx) > 6) dragRef.current.moved = true
    el.scrollLeft = dragRef.current.scrollLeft - dx
  }

  const onPointerUp = () => {
    dragRef.current.active = false
  }

  return (
    <div
      className="ex-reel-root"
      data-exhibition-method="cinema_reel"
      data-stage-key={stageKey}
    >
      <div className="ex-reel-controls">
        <span className="as-kicker" style={{ color: accentHex }}>
          Drag horizontally or use arrows · {String(items.length).padStart(2, '0')} full-frame plates
        </span>
        <div className="ex-reel-arrows">
          <button
            type="button"
            className="ex-reel-btn"
            onClick={() => nudge(-1)}
            aria-label="Scroll cinema reel left"
          >
            <ChevronLeft size={18} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="ex-reel-btn"
            onClick={() => nudge(1)}
            aria-label="Scroll cinema reel right"
          >
            <ChevronRight size={18} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div
        ref={trackRef}
        className="ex-reel-track"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={onPointerUp}
      >
        {items.map((item, idx) => (
          <article key={item.id} className="ex-reel-card">
            <button
              type="button"
              className="ex-plate-btn"
              onClick={() => {
                if (dragRef.current.moved) {
                  dragRef.current.moved = false
                  return
                }
                onOpenLightbox?.(item, idx, items)
              }}
              aria-label={`View full photograph: ${item.title}`}
            >
              <div className="ex-frame-16x10">
                <img
                  src={item.url}
                  alt={item.alt}
                  className="as-cover-img"
                  loading="eager"
                  decoding="async"
                  draggable={false}
                />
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
          </article>
        ))}
      </div>
    </div>
  )
}
