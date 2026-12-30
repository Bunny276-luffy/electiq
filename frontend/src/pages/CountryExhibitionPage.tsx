import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft } from 'lucide-react'
import {
  getCountryByIso2,
  getLatestIpuSnapshotDate,
  getPalette,
} from '../data/electoralData'
import { getCountryArt } from '../data/countryArtManifest'
import { getCountryTexture } from '../data/countryCulturalTextures'
import { getCountryBlueprint, type FormationId } from '../data/countryPageFormations'
import { useTheme } from '../context/ThemeContext'
import { useMotion } from '../context/MotionContext'
import { CountryTheaterCurtain } from '../components/CountryTheaterCurtain'
import { CountryTitlePreloader } from '../components/CountryTitlePreloader'
import { CountryAtmosphericCanvas } from '../components/CountryAtmosphericCanvas'
import { CulturalMotionEngine } from '../components/CulturalMotionEngine'
import { CountryFormationRenderer } from '../components/formations/CountryFormationRenderer'
import { NationFilmstrip } from '../components/NationFilmstrip'

const FORMATION_DISPLAY_FONT: Record<FormationId, string> = {
  1: "'Playfair Display', Georgia, serif",
  2: "'Shippori Mincho', 'Cormorant Garamond', Georgia, serif",
  3: "'Cinzel', 'Cormorant Garamond', Georgia, serif",
  4: "'Space Grotesk', 'Plus Jakarta Sans', sans-serif",
  5: "'Plus Jakarta Sans', 'Space Grotesk', sans-serif",
  6: "'Fraunces', 'Cormorant Garamond', Georgia, serif",
  7: "'Cormorant Garamond', Georgia, serif",
  8: "'Playfair Display', 'Cinzel', Georgia, serif",
  9: "'Cormorant Garamond', 'Cinzel', Georgia, serif",
}

export type ChapterId = 'overview' | 'formation' | 'divisions' | 'rules'

function routeToChapter(pathname: string): ChapterId {
  if (pathname.endsWith('/divisions')) return 'divisions'
  if (pathname.endsWith('/formation')) return 'formation'
  if (pathname.endsWith('/rules')) return 'rules'
  return 'overview'
}

export function CountryExhibitionPage() {
  const { iso2 } = useParams<{ iso2: string }>()
  const location = useLocation()
  const { mode, manualVersion } = useTheme()
  const { reduced } = useMotion()
  const country = getCountryByIso2(iso2)
  const initialChapter = routeToChapter(location.pathname)

  const baseManualVersionRef = useRef<number>(manualVersion)
  useEffect(() => {
    baseManualVersionRef.current = manualVersion
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [iso2])
  const hasManualOverride = manualVersion > baseManualVersionRef.current

  const curtainParam = new URLSearchParams(location.search).get('curtain')
  const forcedPhase = curtainParam === 'hold' || curtainParam === 'parting' ? curtainParam : undefined
  const skipPreloaderParam = new URLSearchParams(location.search).get('nopreloader') === '1'
  const [titlePreloaderOpen, setTitlePreloaderOpen] = useState<boolean>(
    () => !reduced && !forcedPhase && !skipPreloaderParam && initialChapter === 'overview'
  )
  const [curtainOpen, setCurtainOpen] = useState<boolean>(
    () => !reduced && (Boolean(forcedPhase) || initialChapter === 'overview')
  )
  const [curtainKey, setCurtainKey] = useState(0)

  useEffect(() => {
    const ch = routeToChapter(location.pathname)
    if (!reduced && (Boolean(forcedPhase) || ch === 'overview')) {
      setTitlePreloaderOpen(!forcedPhase && !skipPreloaderParam && ch === 'overview')
      setCurtainOpen(true)
      setCurtainKey((k) => k + 1)
    } else {
      setTitlePreloaderOpen(false)
      setCurtainOpen(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [iso2, forcedPhase, skipPreloaderParam])

  const filmstripWrapRef = useRef<HTMLDivElement | null>(null)
  const handleTitlePreloaderDone = useCallback(() => setTitlePreloaderOpen(false), [])
  const handleCurtainComplete = useCallback(() => setCurtainOpen(false), [])

  useEffect(() => {
    if (!country) return
    const p = getPalette(country, mode)
    const tex = getCountryTexture(country.iso2)
    const effMode = hasManualOverride ? mode : tex.surfaceMode
    const texPal = effMode === 'dark' ? tex.dark : tex.light
    document.documentElement.style.setProperty('--country-primary', texPal.accentPrimary)
    document.documentElement.style.setProperty('--country-accent', texPal.accentSecondary)
    document.documentElement.style.setProperty('--country-glow', tex.dark.accentPrimary)
    document.documentElement.style.setProperty('--country-secondary', texPal.accentSecondary)
    document.documentElement.style.setProperty('--country-on-primary', effMode === 'dark' ? '#070b14' : p.text_on_primary_hex)
    document.title = `${country.name} (${country.native_name}) — ElectIQ // SOVEREIGN 48`
    return () => {
      document.title = 'ElectIQ // SOVEREIGN 48 — Spatial Civic Atlas of Asia'
    }
  }, [country, mode, hasManualOverride])

  const scrollToSectionCleanly = useCallback((el: HTMLElement | null) => {
    if (!el || typeof window === 'undefined') return
    const top = Math.max(0, Math.round(el.getBoundingClientRect().top + window.scrollY - 84))
    const lenis = (window as unknown as { __electiqLenis?: { scrollTo: (y: number, opts?: { immediate?: boolean; force?: boolean }) => void } | null }).__electiqLenis
    if (lenis && typeof lenis.scrollTo === 'function') {
      lenis.scrollTo(top, { immediate: true, force: true })
    }
    if (typeof window.scrollTo === 'function') {
      window.scrollTo(0, top)
    }
  }, [])

  useEffect(() => {
    const targetChapter = routeToChapter(location.pathname)
    if (targetChapter !== 'overview') {
      const id = window.setTimeout(() => scrollToSectionCleanly(document.getElementById(targetChapter)), 90)
      return () => window.clearTimeout(id)
    }
  }, [location.pathname, iso2, scrollToSectionCleanly])

  if (!country) {
    return (
      <div className="container" style={{ padding: '72px 24px', textAlign: 'center' }}>
        <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '2.6rem', marginBottom: 12 }}>
          Country Not Found
        </h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: 24 }}>
          No sovereign Asian state matches ISO code “{iso2}”.
        </p>
        <Link to="/" className="btn btn-primary">
          <ArrowLeft size={15} aria-hidden="true" /> Return to Atlas
        </Link>
      </div>
    )
  }

  const art = getCountryArt(country)
  const texture = getCountryTexture(country.iso2)
  const blueprint = getCountryBlueprint(country.iso2)
  const activeSurfaceMode = hasManualOverride ? mode : texture.surfaceMode
  const texPal = activeSurfaceMode === 'dark' ? texture.dark : texture.light
  const ipuSnapshotDate = getLatestIpuSnapshotDate(country)

  const cssVars = {
    '--bg': texPal.surfaceBg,
    '--bg-elevated': texPal.surfaceElevated,
    '--text': texPal.inkPrimary,
    '--text-muted': texPal.inkMuted,
    '--border': texPal.borderColor,
    '--border-strong': texPal.borderColor,
    '--tex-bg': texPal.surfaceBg,
    '--tex-elevated': texPal.surfaceElevated,
    '--tex-ink': texPal.inkPrimary,
    '--tex-muted': texPal.inkMuted,
    '--tex-accent': texPal.accentPrimary,
    '--tex-secondary': texPal.accentSecondary,
    '--tex-border': texPal.borderColor,
    '--country-primary': texPal.accentPrimary,
    '--country-accent': texPal.accentSecondary,
    '--country-glow': texture.dark.accentPrimary,
    '--country-secondary': texPal.accentSecondary,
    '--country-cta-bg': texture.light.accentPrimary,
    '--country-cta-text': '#ffffff',
    '--country-surface': texture.light.surfaceBg,
    '--country-surface-tint': texture.light.accentPrimary,
    '--country-surface-dark-tint': texture.dark.surfaceBg,
    '--country-display-font': FORMATION_DISPLAY_FONT[blueprint.formationId],
    '--font-country-display': FORMATION_DISPLAY_FONT[blueprint.formationId],
    '--country-on-primary': activeSurfaceMode === 'dark' ? '#070b14' : '#ffffff',
  } as CSSProperties

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={country.iso2}
        className="huxley-film-shell"
        data-topology={art.topologyId}
        data-shader-engine={art.shaderEngine}
        data-surface-mode={activeSurfaceMode}
        data-frame-style={texture.frameStyle}
        data-craft={texture.craftName}
        data-formation-id={blueprint.formationId}
        data-blueprint={blueprint.signature}
        style={cssVars}
        initial={reduced ? undefined : { opacity: 0.92 }}
        animate={{ opacity: 1 }}
        exit={reduced ? undefined : { opacity: 0.88 }}
        transition={{ duration: reduced ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
      >
        {/* Solid Cultural-Surface 0 -> 100 Pre-Opening Title Loader */}
        <AnimatePresence>
          {titlePreloaderOpen && !reduced && (
            <CountryTitlePreloader
              key={`ctp-${country.iso2}-${curtainKey}`}
              country={country}
              palette={texPal}
              surfaceMode={activeSurfaceMode}
              displayFont={FORMATION_DISPLAY_FONT[blueprint.formationId]}
              onComplete={handleTitlePreloaderDone}
            />
          )}
        </AnimatePresence>

        {/* Scroll-Gated Opening Monument Screen (only active once preloader reveals) */}
        <CountryTheaterCurtain
          key={`${country.iso2}-${curtainKey}`}
          country={country}
          open={curtainOpen && !titlePreloaderOpen}
          forcedPhase={forcedPhase}
          onComplete={handleCurtainComplete}
        />

        {/* Continuous 60 FPS Bespoke 48-Country Atmospheric Animation Overlay */}
        <CountryAtmosphericCanvas
          iso2={country.iso2}
          lightSurface={activeSurfaceMode === 'light'}
          opacity={activeSurfaceMode === 'light' ? 0.72 : 0.85}
          zIndex={6}
          mode="page"
        />

        <CulturalMotionEngine iso2={country.iso2} />

        {/* Genuine 8-Architecture Multi-Layout Engine (48 unique composite blueprints, ZERO shared rails!) */}
        <CountryFormationRenderer
          country={country}
          texture={texture}
          surfaceMode={activeSurfaceMode}
          blueprint={blueprint}
          ipuSnapshotDate={ipuSnapshotDate}
          onReplayCurtain={() => {
            setCurtainKey((k) => k + 1)
            setCurtainOpen(true)
          }}
        />

        {/* Pre-Footer 5-Subregion Portrait Gallery */}
        <div ref={filmstripWrapRef}>
          <NationFilmstrip current={country} />
        </div>
      </motion.div>
    </AnimatePresence>
  )
}
