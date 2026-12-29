import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import {
  Activity,
  BookOpen,
  ChevronDown,
  Globe2,
  Moon,
  Presentation,
  Search,
  Sun,
} from 'lucide-react'
import { ALL_COUNTRIES, getCountryByIso2 } from '../data/electoralData'
import { useTheme } from '../context/ThemeContext'
import { useMotion } from '../context/MotionContext'
import { SpotlightSearchModal } from './SpotlightSearchModal'

export function TopNav() {
  const { mode, toggleMode } = useTheme()
  const { motion, toggleMotion } = useMotion()
  const location = useLocation()
  const navigate = useNavigate()
  const params = useParams<{ iso2?: string }>()
  const currentCountry = getCountryByIso2(params.iso2)

  const isHomeOrDeck = location.pathname === '/' || location.pathname === '/presentation'
  const isCinema = isHomeOrDeck

  const [open, setOpen] = useState(false)
  const [spotlightOpen, setSpotlightOpen] = useState(false)
  const [query, setQuery] = useState('')
  const wrapRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return ALL_COUNTRIES
    return ALL_COUNTRIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.native_name.toLowerCase().includes(q) ||
        c.capital.toLowerCase().includes(q) ||
        c.iso2.toLowerCase().includes(q) ||
        c.subregion.toLowerCase().includes(q) ||
        c.emb.name.toLowerCase().includes(q)
    )
  }, [query])

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSpotlightOpen((prev) => !prev)
        setOpen(false)
      } else if (e.key === 'Escape') {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', onDown)
    window.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      window.removeEventListener('keydown', onKey)
    }
  }, [])

  useEffect(() => {
    if (!open) {
      setQuery('')
      return
    }
    const id = window.setTimeout(() => searchRef.current?.focus(), 20)
    return () => window.clearTimeout(id)
  }, [open])

  const handleSelectCountry = (iso2: string) => {
    setOpen(false)
    const subMatch = location.pathname.match(/^\/country\/[A-Za-z]{2}\/(divisions|formation|rules)$/)
    if (subMatch) {
      navigate(`/country/${iso2}/${subMatch[1]}`)
    } else {
      navigate(`/country/${iso2}`)
    }
  }

  return (
    <>
      <header className={`top-nav ${isCinema ? 'cinema-nav' : ''}`}>
        <div className="top-nav-inner">
          <Link to="/" className="brand-link" aria-label="ElectIQ The Living Atlas home">
            <span className="brand-mark" aria-hidden="true">
              <Globe2 size={17} />
            </span>
            <div>
              <div className="brand-title">ElectIQ</div>
              <div className="brand-sub">The Living Atlas</div>
            </div>
          </Link>

          <nav className="nav-links" aria-label="Primary navigation">
            <Link to="/" className={`nav-pill ${location.pathname === '/' ? 'active' : ''}`}>
              <Globe2 size={14} aria-hidden="true" />
              Atlas
            </Link>
            <Link to="/presentation" className={`nav-pill ${location.pathname === '/presentation' ? 'active' : ''}`}>
              <Presentation size={14} aria-hidden="true" />
              Presentation
            </Link>
            <Link to="/knowledge" className={`nav-pill ${location.pathname === '/knowledge' ? 'active' : ''}`}>
              <BookOpen size={14} aria-hidden="true" />
              Knowledge &amp; Cluster
            </Link>
          </nav>

          <div className="nav-actions">
            <button
              type="button"
              className="spotlight-trigger"
              onClick={() => setSpotlightOpen(true)}
              aria-label="Open Spotlight Search (Ctrl+K)"
            >
              <Search size={14} aria-hidden="true" />
              <span className="spotlight-label">Search</span>
              <kbd className="kbd-hint">Ctrl K</kbd>
            </button>

            <div className="switcher-wrap" ref={wrapRef}>
              <button
                type="button"
                className="switcher-trigger"
                onClick={() => setOpen((v) => !v)}
                aria-expanded={open}
                aria-haspopup="listbox"
                aria-label="Switch Country"
              >
                {currentCountry && (
                  <img
                    src={currentCountry.images.flag.url}
                    alt=""
                    style={{ width: 20, height: 13, objectFit: 'cover', borderRadius: 2 }}
                  />
                )}
                <span className="switcher-label">
                  {currentCountry ? currentCountry.name : 'Switch Country'}
                </span>
                <ChevronDown size={14} aria-hidden="true" />
              </button>

              {open && (
                <div className="switcher-popover" role="listbox" aria-label="Select Asian country">
                  <div className="switcher-search">
                    <Search size={14} aria-hidden="true" style={{ opacity: 0.6 }} />
                    <input
                      ref={searchRef}
                      type="text"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Find country, capital, or EMB..."
                      aria-label="Filter countries"
                    />
                  </div>
                  <div className="switcher-list" data-lenis-prevent>
                    {filtered.map((c) => (
                      <button
                        key={c.iso2}
                        type="button"
                        role="option"
                        aria-selected={currentCountry?.iso2 === c.iso2}
                        className={`switcher-item ${currentCountry?.iso2 === c.iso2 ? 'active' : ''}`}
                        onClick={() => handleSelectCountry(c.iso2)}
                      >
                        <img
                          src={c.images.flag.url}
                          alt=""
                          style={{ width: 24, height: 16, objectFit: 'cover', borderRadius: 2, flexShrink: 0 }}
                        />
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div style={{ fontSize: '0.84rem', fontWeight: 600, lineHeight: 1.2 }}>{c.name}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            {c.native_name} · {c.subregion}
                          </div>
                        </div>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{c.iso2}</span>
                      </button>
                    ))}
                    {filtered.length === 0 && (
                      <div style={{ padding: '16px', textAlign: 'center', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                        No country matches “{query}”
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              className="icon-btn"
              onClick={toggleMotion}
              title={`Motion: ${motion === 'full' ? 'Full' : 'Reduced'}`}
              aria-label={`Toggle motion preference (currently ${motion})`}
              aria-pressed={motion === 'reduced'}
            >
              <Activity size={15} style={{ opacity: motion === 'reduced' ? 0.4 : 1 }} aria-hidden="true" />
            </button>

            <button
              type="button"
              className="icon-btn"
              onClick={toggleMode}
              title={mode === 'dark' ? 'Switch to Warm Ivory Reading Mode' : 'Switch to Midnight Dark Mode'}
              aria-label={mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {mode === 'dark' ? <Sun size={15} aria-hidden="true" /> : <Moon size={15} aria-hidden="true" />}
            </button>
          </div>
        </div>
      </header>

      <SpotlightSearchModal open={spotlightOpen} onClose={() => setSpotlightOpen(false)} />
    </>
  )
}
