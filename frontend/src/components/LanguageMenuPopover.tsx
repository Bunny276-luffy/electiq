import { useEffect, useMemo, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Check, ChevronDown, Globe, Search } from 'lucide-react'
import { useI18n } from '../i18n/I18nContext'
import { getCountryByIso2 } from '../data/electoralData'
import { getCountryLanguages } from '../i18n/countryLanguagesManifest'
import { SUPPORTED_LOCALES, type UiLocale } from '../i18n/localesMeta'

/**
 * Custom frosted-glass searchable popover supporting all 70 Asian & Global
 * national/regional constitutional languages. When viewing `/country/:iso2`, pins
 * that country's official & regional languages at the very top of the menu!
 */
export function LanguageMenuPopover() {
  const { locale, setLocale, loading, tCountry } = useI18n()
  const params = useParams<{ iso2?: string }>()
  const currentCountry = getCountryByIso2(params.iso2)
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [highlightIdx, setHighlightIdx] = useState(0)
  const wrapRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  const currentMeta = useMemo(
    () => SUPPORTED_LOCALES.find((l) => l.code === locale) ?? SUPPORTED_LOCALES[0],
    [locale]
  )

  const pinnedCodes = useMemo(
    () => (currentCountry ? new Set<UiLocale>(getCountryLanguages(currentCountry.iso2)) : new Set<UiLocale>()),
    [currentCountry]
  )

  const { pinnedList, allList } = useMemo(() => {
    const q = query.trim().toLowerCase()
    const match = (l: (typeof SUPPORTED_LOCALES)[number]) =>
      !q ||
      l.nativeName.toLowerCase().includes(q) ||
      l.englishName.toLowerCase().includes(q) ||
      l.code.toLowerCase().includes(q)
    const filtered = SUPPORTED_LOCALES.filter(match)
    if (!currentCountry) return { pinnedList: [], allList: filtered }
    return {
      pinnedList: filtered.filter((l) => pinnedCodes.has(l.code)),
      allList: filtered.filter((l) => !pinnedCodes.has(l.code)),
    }
  }, [query, currentCountry, pinnedCodes])

  const flat = useMemo(() => [...pinnedList, ...allList], [pinnedList, allList])

  useEffect(() => {
    setHighlightIdx(0)
  }, [query])

  useEffect(() => {
    if (!open) {
      setQuery('')
      return
    }
    const id = window.setTimeout(() => inputRef.current?.focus(), 20)
    return () => window.clearTimeout(id)
  }, [open])

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', onDown)
    window.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  const pick = (code: UiLocale) => {
    setLocale(code)
    setOpen(false)
  }

  const onListKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setHighlightIdx((i) => Math.min(flat.length - 1, i + 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setHighlightIdx((i) => Math.max(0, i - 1))
    } else if (e.key === 'Enter' && flat[highlightIdx]) {
      e.preventDefault()
      pick(flat[highlightIdx].code)
    } else if (e.key === 'Escape') {
      setOpen(false)
    }
  }

  const renderItem = (item: (typeof SUPPORTED_LOCALES)[number], idx: number) => {
    const active = item.code === locale
    const hi = idx === highlightIdx
    return (
      <button
        key={item.code}
        type="button"
        role="option"
        aria-selected={active}
        data-locale-option={item.code}
        className={`lang-popover-item ${active ? 'is-active' : ''} ${hi ? 'is-highlighted' : ''}`}
        onMouseEnter={() => setHighlightIdx(idx)}
        onClick={() => pick(item.code)}
      >
        <span className="lang-item-names">
          <span className="lang-item-native" dir={item.dir}>
            {item.nativeName}
          </span>
          <span className="lang-item-en">
            {item.englishName}
            {item.dir === 'rtl' ? ' · RTL' : ''}
          </span>
        </span>
        {active && <Check size={14} aria-hidden="true" className="lang-item-check" />}
      </button>
    )
  }

  return (
    <div className="lang-popover-wrap" ref={wrapRef}>
      <button
        type="button"
        className="nav-ghost-btn lang-trigger-btn"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={`Select UI language (currently ${currentMeta.englishName})`}
        onClick={() => setOpen((v) => !v)}
      >
        <Globe size={13} aria-hidden="true" style={{ opacity: 0.85 }} />
        <span className="lang-trigger-label">
          {loading ? '…' : currentMeta.nativeName}
        </span>
        <ChevronDown size={12} aria-hidden="true" style={{ opacity: 0.7 }} />
      </button>

      {open && (
        <div
          className="lang-popover-panel"
          role="dialog"
          aria-label={`Language selector (${SUPPORTED_LOCALES.length} Asian and global languages)`}
          onKeyDown={onListKeyDown}
        >
          <div className="lang-popover-search">
            <Search size={13} aria-hidden="true" style={{ opacity: 0.6 }} />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${SUPPORTED_LOCALES.length} languages…`}
              aria-label="Filter languages"
            />
          </div>
          <div
            ref={listRef}
            className="lang-popover-list"
            role="listbox"
            aria-label="Available languages"
            data-lenis-prevent
          >
            {pinnedList.length > 0 && currentCountry && (
              <>
                <div className="lang-group-header" data-pinned-header={currentCountry.iso2}>
                  {tCountry(currentCountry).name} — National &amp; Regional Languages
                </div>
                {pinnedList.map((item, i) => renderItem(item, i))}
              </>
            )}
            {allList.length > 0 && (
              <>
                {pinnedList.length > 0 && (
                  <div className="lang-group-header">
                    All {SUPPORTED_LOCALES.length} Asian Atlas Languages
                  </div>
                )}
                {allList.map((item, i) => renderItem(item, pinnedList.length + i))}
              </>
            )}
            {flat.length === 0 && (
              <div className="lang-popover-empty">No language matches “{query}”</div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
