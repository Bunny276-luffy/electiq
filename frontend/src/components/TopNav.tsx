import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import {
  Activity,
  ChevronDown,
  Globe2,
  Menu,
  Search,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import { ALL_COUNTRIES, getCountryByIso2 } from '../data/electoralData'
import { getCountryArt } from '../data/countryArtManifest'
import { useMotion } from '../context/MotionContext'
import { useSound } from '../context/SoundContext'
import { useAtlasStore } from '../store/useAtlasStore'
import { useI18n } from '../i18n/I18nContext'
import { LanguageMenuPopover } from './LanguageMenuPopover'
import { playCurtainWhoosh, playNavClick } from '../utils/webAudio'
import { SpotlightSearchModal } from './SpotlightSearchModal'

export function TopNav() {
  const { motion: motionPref, toggleMotion } = useMotion()
  const { t, tCountry } = useI18n()
  const sound = useSound()
  const soundEnabled = useAtlasStore((s) => s.soundEnabled)
  const triggerWipe = useAtlasStore((s) => s.triggerWipe)
  const [audioHover, setAudioHover] = useState(false)
  const [audioPinned, setAudioPinned] = useState(false)
  const audioTipOpen = audioHover || audioPinned
  const audioWrapRef = useRef<HTMLDivElement>(null)
  const location = useLocation()
  const navigate = useNavigate()
  const params = useParams<{ iso2?: string }>()
  const currentCountry = getCountryByIso2(params.iso2)

  const isCinema =
    location.pathname === '/' ||
    location.pathname.startsWith('/country/')

  const [open, setOpen] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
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
    setDrawerOpen(false)
  }, [location.pathname])

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
      if (audioWrapRef.current && !audioWrapRef.current.contains(e.target as Node)) {
        setAudioPinned(false)
        setAudioHover(false)
      }
    }
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSpotlightOpen((prev) => !prev)
        setOpen(false)
        setDrawerOpen(false)
      } else if (e.key === 'Escape') {
        setOpen(false)
        setDrawerOpen(false)
        setAudioPinned(false)
        setAudioHover(false)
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
    setDrawerOpen(false)
    const target = getCountryByIso2(iso2)
    if (target && motionPref === 'full') {
      const art = getCountryArt(target)
      triggerWipe(art.wipeStyle, art.accentLight, art.secondaryHex, target.name)
      playCurtainWhoosh()
    } else {
      playNavClick()
    }
    navigate(`/country/${iso2}`)
    const lenis = (window as unknown as { __electiqLenis?: { scrollTo?: (y: number, opts?: { immediate?: boolean }) => void } | null }).__electiqLenis
    if (lenis?.scrollTo) {
      lenis.scrollTo(0, { immediate: true })
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
    }
  }

  return (
    <>
      <header className={`top-nav ${isCinema ? 'cinema-nav' : ''}`}>
        <div className="top-nav-inner">
          <Link to="/" className="brand-link" aria-label="ASIATICA // 48 home">
            <span className="brand-mark" aria-hidden="true">
              <Globe2 size={16} />
            </span>
            <div>
              <div className="brand-title">ASIATICA</div>
              <div className="brand-sub">// 48</div>
            </div>
          </Link>

          <div className="nav-actions">
            <button
              type="button"
              className="nav-ghost-btn"
              onClick={() => setSpotlightOpen(true)}
              aria-label="Open Spotlight Search (Ctrl+K)"
            >
              <Search size={14} aria-hidden="true" />
              <span className="spotlight-label">{t('nav_search')}</span>
            </button>

            {/* Custom Frosted-Glass 32-Language Popover */}
            <LanguageMenuPopover />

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
                  {currentCountry ? tCountry(currentCountry).name : t('nav_countries')}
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

            <div className="nav-utility-cluster" role="group" aria-label="Display preferences">
              {Boolean(currentCountry) && (
              <div
                ref={audioWrapRef}
                className="nav-audio-wrap"
                style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}
                onMouseEnter={() => setAudioHover(true)}
                onMouseLeave={() => setAudioHover(false)}
              >
                <button
                  type="button"
                  className={`nav-cluster-btn nav-sound-wave-btn ${sound.isPlaying ? 'is-live' : ''}`}
                  onClick={() => setAudioPinned((v) => !v)}
                  title={
                    sound.activeTrack
                      ? `${sound.activeTrack.title} · ${sound.activeTrack.instrument}`
                      : soundEnabled
                        ? 'Cultural Audio: On'
                        : 'Cultural Audio: Muted'
                  }
                  aria-label="Audio volume controls"
                  aria-expanded={audioTipOpen}
                  aria-pressed={soundEnabled}
                  data-topnav-audio="true"
                  data-audio-playing={sound.isPlaying ? 'true' : 'false'}
                >
                  {soundEnabled && sound.volume > 0.01 ? (
                    <span className="nav-wave-eq" aria-hidden="true">
                      <Volume2 size={14} style={{ color: 'var(--atlas-gold)' }} />
                    </span>
                  ) : (
                    <VolumeX size={14} style={{ opacity: 0.6 }} aria-hidden="true" />
                  )}
                </button>
                {audioTipOpen && sound.activeTrack && (
                  <div
                    role="dialog"
                    aria-label="Soundtrack volume and mute"
                    className="nav-audio-popover"
                    data-audio-popover="true"
                  >
                    <div className="nav-audio-pop-head">
                      <div>
                        <div className="nav-audio-pop-kicker">
                          {sound.isPlaying ? 'Now Playing' : soundEnabled ? 'Ambient Soundtrack' : 'Muted'}
                        </div>
                        <div className="nav-audio-pop-title">{sound.activeTrack.title}</div>
                        <div className="nav-audio-pop-sub">{sound.activeTrack.instrument}</div>
                      </div>
                      <button
                        type="button"
                        className="nav-audio-mute-pill"
                        onClick={() => {
                          sound.toggleMute()
                          if (!soundEnabled) window.setTimeout(() => playNavClick(), 25)
                        }}
                        aria-label={soundEnabled ? 'Mute soundtrack' : 'Unmute soundtrack'}
                        data-audio-mute-btn="true"
                      >
                        {soundEnabled && sound.volume > 0.01 ? <Volume2 size={14} /> : <VolumeX size={14} />}
                        <span>{soundEnabled && sound.volume > 0.01 ? 'Mute' : 'Unmute'}</span>
                      </button>
                    </div>
                    <div className="nav-audio-slider-row">
                      <input
                        type="range"
                        min={0}
                        max={100}
                        step={1}
                        value={soundEnabled ? Math.round(sound.volume * 100) : 0}
                        onChange={(e) => sound.setVolume(Number(e.target.value) / 100)}
                        className="nav-audio-slider"
                        aria-label="Soundtrack volume"
                        data-audio-volume-slider="true"
                      />
                      <span className="nav-audio-pct">
                        {soundEnabled ? Math.round(sound.volume * 100) : 0}%
                      </span>
                    </div>
                  </div>
                )}
              </div>
              )}

              <button
                type="button"
                className="nav-cluster-btn"
                data-motion-toggle="true"
                onClick={() => {
                  playNavClick()
                  toggleMotion()
                }}
                title={`Mode: ${motionPref === 'full' ? 'Cinema (Shaders On)' : 'Editorial (Reduced Motion)'}`}
                aria-label={`Toggle Cinema / Editorial mode (currently ${motionPref === 'full' ? 'Cinema' : 'Editorial'})`}
                aria-pressed={motionPref === 'reduced'}
              >
                <Activity size={14} style={{ opacity: motionPref === 'reduced' ? 0.45 : 1 }} aria-hidden="true" />
              </button>
            </div>

            {/* Responsive Mobile / Tablet Hamburger Trigger (< 960px) */}
            <button
              type="button"
              className="nav-hamburger-btn"
              onClick={() => setDrawerOpen((v) => !v)}
              aria-expanded={drawerOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={drawerOpen ? 'Close navigation menu' : 'Open navigation menu'}
            >
              {drawerOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
            </button>
          </div>
        </div>
      </header>

      {/* Slide-down Responsive Navigation Drawer (< 960px) */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            id="mobile-nav-drawer"
            className="mobile-nav-drawer"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            role="dialog"
            aria-label="Mobile navigation menu"
          >
            <div className="mobile-drawer-meta">
              <button
                type="button"
                className="mobile-drawer-search-btn"
                onClick={() => {
                  setDrawerOpen(false)
                  setSpotlightOpen(true)
                }}
              >
                <Search size={14} aria-hidden="true" /> Search 48 Sovereign States
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <SpotlightSearchModal open={spotlightOpen} onClose={() => setSpotlightOpen(false)} />
    </>
  )
}
