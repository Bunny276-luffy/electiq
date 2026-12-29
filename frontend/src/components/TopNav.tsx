import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import {
  Activity,
  ChevronDown,
  Globe2,
  Moon,
  Search,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { ALL_COUNTRIES, getCountryByIso2 } from '../data/electoralData'
import { getCountryArt } from '../data/countryArtManifest'
import { useTheme } from '../context/ThemeContext'
import { useMotion } from '../context/MotionContext'
import { useAtlasStore } from '../store/useAtlasStore'
import { playCurtainWhoosh, playNavClick } from '../utils/webAudio'
import { SpotlightSearchModal } from './SpotlightSearchModal'

export function TopNav() {
  const { mode, toggleMode } = useTheme()
  const { motion, toggleMotion } = useMotion()
  const soundEnabled = useAtlasStore((s) => s.soundEnabled)
  const toggleSound = useAtlasStore((s) => s.toggleSound)
  const triggerWipe = useAtlasStore((s) => s.triggerWipe)
  const location = useLocation()
  const navigate = useNavigate()
  const params = useParams<{ iso2?: string }>()
  const currentCountry = getCountryByIso2(params.iso2)

  const isCinema =
    location.pathname === '/' ||
    location.pathname === '/presentation' ||
    location.pathname.startsWith('/country/')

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
    const target = getCountryByIso2(iso2)
    if (target && motion === 'full') {
      const art = getCountryArt(target)
      triggerWipe(art.wipeStyle, art.accentLight, art.secondaryHex, target.name)
      playCurtainWhoosh()
    } else {
      playNavClick()
    }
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
          <Link to="/" className="brand-link" aria-label="ElectIQ Sovereign 48 home">
            <span className="brand-mark" aria-hidden="true">
              <Globe2 size={16} />
            </span>
            <div>
              <div className="brand-title">ElectIQ</div>
              <div className="brand-sub">SOVEREIGN 48</div>
            </div>
          </Link>

          <nav className="nav-links editorial-nav-links" aria-label="Primary navigation">
            <Link to="/" className={`editorial-nav-link ${location.pathname === '/' ? 'active' : ''}`}>
              Atlas
            </Link>
            <Link to="/presentation" className={`editorial-nav-link ${location.pathname === '/presentation' ? 'active' : ''}`}>
              Presentation
            </Link>
            <Link to="/knowledge" className={`editorial-nav-link ${location.pathname === '/knowledge' ? 'active' : ''}`}>
              Compare &amp; Quiz
            </Link>
          </nav>

          <div className="nav-actions">
            <button
              type="button"
              className="nav-ghost-btn"
              onClick={() => setSpotlightOpen(true)}
              aria-label="Open Spotlight Search (Ctrl+K)"
            >
              <Search size={14} aria-hidden="true" />
              <span className="spotlight-label">Search</span>
            </button>

            <div className="switcher-wrap" ref={wrapRef}>
              <button
                type="button"
                className="nav-ghost-btn switcher-compact"
                onClick={() => setOpen((v) => !v)}
                aria-expanded={open}
                aria-haspopup="listbox"
                aria-label="Switch Country"
              >
                {currentCountry && (
                  <img
                    src={currentCountry.images.flag.url}
                    alt=""
                    style={{ width: 18, height: 12, objectFit: 'cover', borderRadius: 2 }}
                  />
                )}
                <span className="switcher-label">
                  {currentCountry ? currentCountry.name : 'Countries'}
                </span>
                <ChevronDown size={13} aria-hidden="true" />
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

            {/* Single sleek compact utility cluster (Sound · Motion · Theme) */}
            <div className="nav-utility-cluster" role="group" aria-label="Display preferences">
              <button
                type="button"
                className="nav-cluster-btn"
                onClick={() => {
                  toggleSound()
                  if (!soundEnabled) window.setTimeout(() => playNavClick(), 25)
                }}
                title={soundEnabled ? 'Sound Effects: On' : 'Sound Effects: Muted'}
                aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
                aria-pressed={soundEnabled}
              >
                {soundEnabled ? <Volume2 size={14} style={{ color: 'var(--atlas-gold)' }} aria-hidden="true" /> : <VolumeX size={14} style={{ opacity: 0.6 }} aria-hidden="true" />}
              </button>

              <button
                type="button"
                className="nav-cluster-btn"
                onClick={() => {
                  playNavClick()
                  toggleMotion()
                }}
                title={`Motion: ${motion === 'full' ? 'Cinema (Full)' : 'Quiet (Reduced)'}`}
                aria-label={`Toggle motion preference (currently ${motion})`}
                aria-pressed={motion === 'reduced'}
              >
                <Activity size={14} style={{ opacity: motion === 'reduced' ? 0.45 : 1 }} aria-hidden="true" />
              </button>

              <button
                type="button"
                className="nav-cluster-btn"
                onClick={toggleMode}
                title={mode === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                aria-label={mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              >
                {mode === 'dark' ? <Sun size={14} aria-hidden="true" /> : <Moon size={14} aria-hidden="true" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      <SpotlightSearchModal open={spotlightOpen} onClose={() => setSpotlightOpen(false)} />
    </>
  )
}
