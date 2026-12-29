import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, ExternalLink, X } from 'lucide-react'
import { useI18n } from '../../i18n/I18nContext'
import type { CountryRecord, MediaVaultAsset } from '../../types/electiq'

interface MediaVaultLightboxProps {
  country: CountryRecord
}

/**
 * Archival Civic & Heritage Plates strip + keyboard-accessible Lightbox modal.
 * Displays the country's verified `media_vault` (3 extra Wikimedia Commons photos)
 * alongside full title, role, photographer/author, and license attribution.
 */
export function MediaVaultLightbox({ country }: MediaVaultLightboxProps) {
  const { t } = useI18n()
  const vault: MediaVaultAsset[] = country.media_vault ?? []
  const [activeIdx, setActiveIdx] = useState<number | null>(null)

  useEffect(() => {
    setActiveIdx(null)
  }, [country.iso2])

  useEffect(() => {
    if (activeIdx === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveIdx(null)
      if (e.key === 'ArrowRight') setActiveIdx((i) => (i === null ? null : (i + 1) % vault.length))
      if (e.key === 'ArrowLeft') setActiveIdx((i) => (i === null ? null : (i - 1 + vault.length) % vault.length))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [activeIdx, vault.length])

  if (vault.length === 0) return null

  const roleLabel = (role: MediaVaultAsset['role']) => {
    if (role === 'civic_seat') return t('role_civic_seat')
    if (role === 'judicial_or_chamber') return t('role_judicial_or_chamber')
    return t('role_cultural_monument')
  }

  const activeItem = activeIdx !== null ? vault[activeIdx] : null

  return (
    <div className="mv-section" aria-label={t('archival_plates_title')}>
      <div className="mv-header">
        <h3 className="mv-title">{t('archival_plates_title')}</h3>
        <p className="mv-sub">{t('archival_plates_sub')}</p>
      </div>

      <div className="mv-strip" role="list">
        {vault.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            role="listitem"
            className="mv-card"
            onClick={() => setActiveIdx(idx)}
            aria-label={`Inspect ${item.title} (${roleLabel(item.role)})`}
          >
            <div className="mv-thumb-wrap">
              <img src={item.url} alt={item.title} className="mv-thumb" loading="lazy" decoding="async" />
              <span className="mv-role-tag">{roleLabel(item.role)}</span>
            </div>
            <div className="mv-meta">
              <div className="mv-card-title">{item.title}</div>
              <div className="mv-card-credit">
                {item.author} · {item.license}
              </div>
            </div>
          </button>
        ))}
      </div>

      <AnimatePresence>
        {activeItem && (
          <motion.div
            className="mv-lightbox-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label={activeItem.title}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setActiveIdx(null)}
          >
            <motion.div
              className="mv-lightbox-dialog"
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.22 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mv-lb-topbar">
                <span className="mv-role-inline">{roleLabel(activeItem.role)}</span>
                <button
                  type="button"
                  className="mv-lb-close"
                  onClick={() => setActiveIdx(null)}
                  aria-label={t('close_lightbox')}
                >
                  <X size={18} aria-hidden="true" />
                </button>
              </div>

              <div className="mv-lb-stage">
                <img src={activeItem.url} alt={activeItem.title} className="mv-lb-img" />
                {vault.length > 1 && (
                  <>
                    <button
                      type="button"
                      className="mv-lb-nav is-prev"
                      onClick={() => setActiveIdx((i) => (i === null ? 0 : (i - 1 + vault.length) % vault.length))}
                      aria-label="Previous archive photo"
                    >
                      <ChevronLeft size={20} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="mv-lb-nav is-next"
                      onClick={() => setActiveIdx((i) => (i === null ? 0 : (i + 1) % vault.length))}
                      aria-label="Next archive photo"
                    >
                      <ChevronRight size={20} aria-hidden="true" />
                    </button>
                  </>
                )}
              </div>

              <div className="mv-lb-caption">
                <div>
                  <h4 className="mv-lb-title">{activeItem.title}</h4>
                  <p className="mv-lb-credit">
                    {activeItem.author} · {activeItem.license} · {activeItem.width}×{activeItem.height}
                  </p>
                </div>
                <a
                  href={activeItem.commons_page}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mv-lb-link"
                >
                  Wikimedia Commons <ExternalLink size={12} aria-hidden="true" />
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
