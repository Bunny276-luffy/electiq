import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, ExternalLink, X } from 'lucide-react'
import type { ExhibitionPlate } from './types'

export interface MediaVaultLightboxProps {
  items: ExhibitionPlate[]
  activeIndex: number | null
  onClose: () => void
  onChangeIndex: (index: number) => void
}

/**
 * Full-screen unobstructed MediaVaultLightbox for inspecting any photograph
 * across Hero, Capital, Destinations, Heritage, Festivals, and Cuisines.
 */
export function MediaVaultLightbox({ items, activeIndex, onClose, onChangeIndex }: MediaVaultLightboxProps) {
  const isOpen = activeIndex !== null && items.length > 0 && Boolean(items[activeIndex])

  useEffect(() => {
    if (!isOpen || activeIndex === null) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight' && items.length > 1) onChangeIndex((activeIndex + 1) % items.length)
      if (e.key === 'ArrowLeft' && items.length > 1) onChangeIndex((activeIndex - 1 + items.length) % items.length)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [isOpen, activeIndex, items.length, onClose, onChangeIndex])

  const active = isOpen && activeIndex !== null ? items[activeIndex] : null

  return (
    <AnimatePresence>
      {active && activeIndex !== null && (
        <motion.div
          className="ex-lightbox-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={active.title}
          data-media-lightbox="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
        >
          <motion.div
            className="ex-lightbox-dialog"
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="ex-lightbox-topbar">
              <div className="ex-lightbox-meta-row">
                <span className="as-kicker">{active.kicker}</span>
                {active.badge && <span className="as-unesco-chip">{active.badge}</span>}
                <span className="ex-lightbox-counter">
                  {String(activeIndex + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
                </span>
              </div>
              <button
                type="button"
                className="ex-lightbox-close"
                onClick={onClose}
                aria-label="Close photograph viewer"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <div className="ex-lightbox-stage">
              <img src={active.url} alt={active.alt} className="ex-lightbox-img" />
              {items.length > 1 && (
                <>
                  <button
                    type="button"
                    className="ex-lightbox-nav is-prev"
                    onClick={() => onChangeIndex((activeIndex - 1 + items.length) % items.length)}
                    aria-label="Previous photograph"
                  >
                    <ChevronLeft size={22} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="ex-lightbox-nav is-next"
                    onClick={() => onChangeIndex((activeIndex + 1) % items.length)}
                    aria-label="Next photograph"
                  >
                    <ChevronRight size={22} aria-hidden="true" />
                  </button>
                </>
              )}
            </div>

            <div className="ex-lightbox-footer">
              <div>
                <h3 className="ex-lightbox-title">{active.title}</h3>
                {active.description && <p className="ex-lightbox-desc">{active.description}</p>}
                {active.credit && <span className="as-credit-mini">{active.credit}</span>}
              </div>
              {active.commonsPage && (
                <a
                  href={active.commonsPage}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ex-lightbox-source"
                >
                  <span>Wikimedia Commons</span>
                  <ExternalLink size={12} aria-hidden="true" />
                </a>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
