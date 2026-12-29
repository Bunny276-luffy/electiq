import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import { ALL_COUNTRIES, SUBREGIONS, getSubregionCounts } from '../data/electoralData'
import { useI18n } from '../i18n/I18nContext'
import type { Subregion } from '../types/electiq'

/**
 * Full 48-Country Horizontal Architectural Exhibition Slider.
 * - Includes ALL 48 sovereign Asian nations (no truncation!).
 * - Instant Sub-Region filter pills with live dataset counts.
 * - Smooth CSS scroll-snap + arrow controls + live `01 / 48` counter.
 */
export function ArchitecturalGalleryStrip() {
  const [filter, setFilter] = useState<Subregion | 'ALL'>('ALL')
  const { t, tCountry, formatSubregion } = useI18n()
  const [activeIndex, setActiveIndex] = useState(1)
  const trackRef = useRef<HTMLDivElement>(null)
  const subCounts = useMemo(() => getSubregionCounts(), [])

  const exhibits = useMemo(() => {
    const list =
      filter === 'ALL'
        ? ALL_COUNTRIES
        : ALL_COUNTRIES.filter((c) => c.subregion === filter)
    return [...list].sort((a, b) => a.name.localeCompare(b.name))
  }, [filter])

  useEffect(() => {
    setActiveIndex(1)
    if (trackRef.current && typeof trackRef.current.scrollTo === 'function') {
      trackRef.current.scrollTo({ left: 0, behavior: 'auto' })
    }
  }, [filter])

  const handleScroll = useCallback(() => {
    const el = trackRef.current
    if (!el) return
    const card = el.querySelector<HTMLElement>('.gallery-placard')
    if (!card) return
    const step = card.offsetWidth + 24
    const idx = Math.min(exhibits.length, Math.max(1, Math.round(el.scrollLeft / Math.max(1, step)) + 1))
    setActiveIndex(idx)
  }, [exhibits.length])

  const scrollByCards = (dir: -1 | 1) => {
    const el = trackRef.current
    if (!el) return
    const card = el.querySelector<HTMLElement>('.gallery-placard')
    const step = card ? card.offsetWidth + 24 : 360
    el.scrollBy({ left: dir * step * 2, behavior: 'smooth' })
  }

  return (
    <section className="gallery-section" aria-labelledby="gallery-heading">
      <div className="container" style={{ marginBottom: 24 }}>
        <div className="atlas-section-header" style={{ marginBottom: 20 }}>
          <div>
            <div className="eyebrow">{t('gallery_eyebrow')}</div>
            <h2 id="gallery-heading" className="atlas-section-title">
              {t('gallery_title')}
            </h2>
            <p style={{ color: 'var(--atlas-ivory-muted)', maxWidth: 640, marginTop: 10, fontSize: '0.94rem' }}>
              {t('gallery_sub')}
            </p>
          </div>
          <Link to="/knowledge" className="btn btn-ghost-ivory btn-sm">
            {t('gallery_cluster_cta')} <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
        </div>

        {/* Sub-Region Filter Pills + Live Counter + Arrow Controls */}
        <div className="gallery-controls-bar">
          <div className="gallery-filter-pills" role="tablist" aria-label="Filter architectural gallery by sub-region">
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'ALL'}
              className={`gallery-filter-pill ${filter === 'ALL' ? 'is-active' : ''}`}
              onClick={() => setFilter('ALL')}
            >
              {t('legend_all')} 48
            </button>
            {SUBREGIONS.map((sr) => (
              <button
                key={sr}
                type="button"
                role="tab"
                aria-selected={filter === sr}
                className={`gallery-filter-pill ${filter === sr ? 'is-active' : ''}`}
                onClick={() => setFilter(sr)}
              >
                {formatSubregion(sr)} ({subCounts[sr]})
              </button>
            ))}
          </div>

          <div className="gallery-nav-cluster">
            <span className="gallery-counter tabular-nums" aria-live="polite">
              {String(activeIndex).padStart(2, '0')} / {String(exhibits.length).padStart(2, '0')}
            </span>
            <button
              type="button"
              className="gallery-arrow-btn"
              onClick={() => scrollByCards(-1)}
              aria-label="Scroll gallery left"
            >
              <ArrowLeft size={15} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="gallery-arrow-btn"
              onClick={() => scrollByCards(1)}
              aria-label="Scroll gallery right"
            >
              <ArrowRight size={15} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      <div
        ref={trackRef}
        className="gallery-track gallery-snap-track"
        role="list"
        aria-label={`Asian architectural exhibition (${exhibits.length} countries)`}
        onScroll={handleScroll}
      >
        {exhibits.map((c, idx) => {
          const isEager = Math.abs(idx - (activeIndex - 1)) <= 3
          const isTall = idx % 3 === 0
          const loc = tCountry(c)
          return (
            <article
              key={c.iso2}
              role="listitem"
              className={`gallery-placard gallery-snap-card ${isTall ? 'tall' : ''}`}
            >
              <Link to={`/country/${c.iso2}`} style={{ display: 'block' }}>
                <div className="gallery-photo-frame">
                  <img
                    src={c.images.landmark.url}
                    alt={c.images.landmark.label ?? `${loc.name}`}
                    loading={isEager ? 'eager' : 'lazy'}
                    decoding="async"
                  />
                  <span className="gallery-card-num tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                </div>
              </Link>
              <div className="gallery-meta">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                    <img
                      src={c.images.flag.url}
                      alt=""
                      style={{ width: 22, height: 14, objectFit: 'cover', borderRadius: 2, flexShrink: 0 }}
                    />
                    <Link
                      to={`/country/${c.iso2}`}
                      style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem', fontWeight: 600 }}
                    >
                      {loc.name}
                    </Link>
                  </div>
                  <span style={{ fontSize: '0.7rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--atlas-gold)', whiteSpace: 'nowrap' }}>
                    {formatSubregion(c.subregion)}
                  </span>
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--atlas-ivory-muted)', marginTop: 4 }}>
                  {c.specialty?.title ?? c.images.landmark.label ?? loc.capital}
                </div>
                <div style={{ fontSize: '0.74rem', color: 'var(--atlas-ivory-subtle)', marginTop: 6 }}>
                  {c.images.landmark.label ?? loc.capital} · {c.images.landmark.photographer_or_author}
                </div>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
