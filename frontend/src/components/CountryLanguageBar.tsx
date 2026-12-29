import { useEffect, useMemo, useRef, useState } from 'react'
import { ChevronDown, Globe, Search } from 'lucide-react'
import { useI18n } from '../i18n/I18nContext'
import { getCountryLanguages } from '../i18n/countryLanguagesManifest'
import { LOCALE_BY_CODE, type UiLocale } from '../i18n/localesMeta'

interface CountryLanguageBarProps {
  iso2: string
  countryName?: string
  maxInline?: number
  variant?: 'hero' | 'dossier'
}

/**
 * Prominent Per-Country "English <-> National & Regional Languages" 1-Click Switcher.
 * Always renders English alongside that nation's official national language pill(s).
 * For multilingual countries (e.g., India with 24 constitutional codes), shows the top
 * pills inline plus a sleek searchable "+19 Regional Languages ▾" popover drawer.
 */
export function CountryLanguageBar({
  iso2,
  countryName,
  maxInline = 5,
  variant = 'hero',
}: CountryLanguageBarProps) {
  const { locale, setLocale } = useI18n()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [query, setQuery] = useState('')
  const wrapRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const codes = useMemo(() => getCountryLanguages(iso2), [iso2])
  const inlineCodes = useMemo(() => codes.slice(0, maxInline), [codes, maxInline])
  const extraCodes = useMemo(() => codes.slice(maxInline), [codes, maxInline])

  const filteredExtra = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = extraCodes
      .map((c) => LOCALE_BY_CODE.get(c))
      .filter((m): m is NonNullable<typeof m> => Boolean(m))
    if (!q) return list
    return list.filter(
      (m) =>
        m.nativeName.toLowerCase().includes(q) ||
        m.englishName.toLowerCase().includes(q) ||
        m.code.toLowerCase().includes(q)
    )
  }, [extraCodes, query])

  useEffect(() => {
    if (!drawerOpen) {
      setQuery('')
      return
    }
    const id = window.setTimeout(() => inputRef.current?.focus(), 20)
    return () => window.clearTimeout(id)
  }, [drawerOpen])

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setDrawerOpen(false)
      }
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    window.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      window.removeEventListener('keydown', onKey)
    }
  }, [])

  const activeIsInExtra = extraCodes.includes(locale)
  const activeExtraMeta = activeIsInExtra ? LOCALE_BY_CODE.get(locale) : undefined

  const pick = (code: UiLocale) => {
    setLocale(code)
    setDrawerOpen(false)
  }

  return (
    <div
      ref={wrapRef}
      className={`country-lang-bar is-${variant}`}
      role="group"
      aria-label={`${countryName ?? iso2} national and regional language switcher`}
    >
      <Globe size={13} className="clb-globe-icon" aria-hidden="true" />
      <div className="clb-pills">
        {inlineCodes.map((code) => {
          const meta = LOCALE_BY_CODE.get(code)
          if (!meta) return null
          const active = locale === code
          return (
            <button
              key={code}
              type="button"
              data-clb-locale={code}
              className={`clb-pill ${active ? 'is-active' : ''}`}
              aria-pressed={active}
              onClick={() => pick(code)}
            >
              <span dir={meta.dir} style={{ unicodeBidi: 'isolate' }}>
                {meta.nativeName}
              </span>
            </button>
          )
        })}

        {extraCodes.length > 0 && (
          <div className="clb-more-wrap">
            <button
              type="button"
              className={`clb-pill clb-more-btn ${activeIsInExtra ? 'is-active' : ''}`}
              aria-expanded={drawerOpen}
              aria-haspopup="listbox"
              onClick={() => setDrawerOpen((v) => !v)}
            >
              <span>
                {activeExtraMeta
                  ? activeExtraMeta.nativeName
                  : `+${extraCodes.length} Regional`}
              </span>
              <ChevronDown size={12} aria-hidden="true" />
            </button>

            {drawerOpen && (
              <div
                className="clb-drawer"
                role="dialog"
                aria-label={`${countryName ?? iso2} regional languages`}
              >
                <div className="lang-popover-search">
                  <Search size={13} aria-hidden="true" style={{ opacity: 0.6 }} />
                  <input
                    ref={inputRef}
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={`Search ${codes.length} languages…`}
                    aria-label="Filter regional languages"
                  />
                </div>
                <div className="lang-popover-list" role="listbox" data-lenis-prevent>
                  {filteredExtra.map((meta) => {
                    const active = locale === meta.code
                    return (
                      <button
                        key={meta.code}
                        type="button"
                        role="option"
                        aria-selected={active}
                        data-clb-option={meta.code}
                        className={`lang-popover-item ${active ? 'is-active' : ''}`}
                        onClick={() => pick(meta.code)}
                      >
                        <span className="lang-item-names">
                          <span className="lang-item-native" dir={meta.dir}>
                            {meta.nativeName}
                          </span>
                          <span className="lang-item-en">
                            {meta.englishName}
                            {meta.dir === 'rtl' ? ' · RTL' : ''}
                          </span>
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
