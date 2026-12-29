import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, BookOpen, Search, X } from 'lucide-react'
import { ALL_COUNTRIES } from '../data/electoralData'
import { useI18n } from '../i18n/I18nContext'

interface SpotlightSearchModalProps {
  open: boolean
  onClose: () => void
}

export function SpotlightSearchModal({ open, onClose }: SpotlightSearchModalProps) {
  const navigate = useNavigate()
  const { t, tCountry, formatSubregion } = useI18n()
  const inputRef = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState('')
  const [cursor, setCursor] = useState(0)

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return ALL_COUNTRIES.slice(0, 12)
    return ALL_COUNTRIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        tCountry(c).name.toLowerCase().includes(q) ||
        c.native_name.toLowerCase().includes(q) ||
        c.iso2.toLowerCase().includes(q) ||
        c.iso3.toLowerCase().includes(q) ||
        c.capital.toLowerCase().includes(q) ||
        c.subregion.toLowerCase().includes(q) ||
        c.emb.name.toLowerCase().includes(q) ||
        tCountry(c).emb_name.toLowerCase().includes(q) ||
        c.emb.emb_model.toLowerCase().includes(q) ||
        (c.specialty?.title?.toLowerCase().includes(q) ?? false) ||
        c.legislature.electoral_system_type.toLowerCase().includes(q)
    ).slice(0, 14)
  }, [query, tCountry])

  useEffect(() => {
    if (!open) return
    setQuery('')
    setCursor(0)
    const id = window.setTimeout(() => inputRef.current?.focus(), 20)
    return () => window.clearTimeout(id)
  }, [open])

  if (!open) return null

  const go = (path: string) => {
    onClose()
    navigate(path)
  }

  return (
    <div
      className="spotlight-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={t('nav_search')}
      onClick={onClose}
    >
      <div className="spotlight-modal" onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '14px 18px',
            borderBottom: '1px solid var(--border)',
          }}
        >
          <Search size={17} aria-hidden="true" style={{ opacity: 0.6 }} />
          <input
            ref={inputRef}
            type="text"
            placeholder={t('search_ph')}
            aria-label={t('nav_search')}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setCursor(0)
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') onClose()
              if (e.key === 'ArrowDown') {
                e.preventDefault()
                setCursor((i) => Math.min(matches.length - 1, i + 1))
              }
              if (e.key === 'ArrowUp') {
                e.preventDefault()
                setCursor((i) => Math.max(0, i - 1))
              }
              if (e.key === 'Enter' && matches[cursor]) {
                go(`/country/${matches[cursor].iso2}`)
              }
            }}
            style={{
              flex: 1,
              border: 'none',
              background: 'transparent',
              outline: 'none',
              fontSize: '0.94rem',
              color: 'var(--text)',
            }}
          />
          <kbd className="kbd-hint">Esc</kbd>
          <button
            type="button"
            className="icon-btn"
            style={{ width: 28, height: 28 }}
            onClick={onClose}
            aria-label={t('close_lightbox')}
          >
            <X size={14} aria-hidden="true" />
          </button>
        </div>

        <div
          style={{
            display: 'flex',
            gap: 8,
            flexWrap: 'wrap',
            padding: '10px 16px',
            borderBottom: '1px solid var(--border)',
          }}
        >
          <button type="button" className="tab-btn" onClick={() => go('/knowledge')}>
            <BookOpen size={12} aria-hidden="true" style={{ marginInlineEnd: 5, verticalAlign: '-2px' }} />
            {t('search_quiz_cta')}
          </button>
        </div>

        <div data-lenis-prevent style={{ maxHeight: 'min(360px, 55dvh)', overflowY: 'auto', padding: 8 }} role="listbox">
          {matches.length === 0 ? (
            <div style={{ padding: '18px', textAlign: 'center', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
              {t('search_empty')} “{query}”.
            </div>
          ) : (
            matches.map((c, idx) => {
              const loc = tCountry(c)
              return (
                <button
                  key={c.iso2}
                  type="button"
                  role="option"
                  aria-selected={idx === cursor}
                  className={`switcher-item ${idx === cursor ? 'active' : ''}`}
                  onMouseEnter={() => setCursor(idx)}
                  onClick={() => go(`/country/${c.iso2}`)}
                >
                  <img
                    src={c.images.flag.url}
                    alt=""
                    style={{ width: 26, height: 17, objectFit: 'cover', borderRadius: 2, flexShrink: 0 }}
                  />
                  <span style={{ flex: 1, minWidth: 0, textAlign: 'start' }}>
                    <strong style={{ fontSize: '0.88rem' }}>{loc.name}</strong>{' '}
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>{c.native_name}</span>
                    <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {formatSubregion(c.subregion)} · {loc.emb_name}
                    </span>
                  </span>
                  <ArrowRight size={14} aria-hidden="true" style={{ color: 'var(--text-muted)' }} />
                </button>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}
