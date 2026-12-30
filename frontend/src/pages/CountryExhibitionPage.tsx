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
import { getCountryBlueprint } from '../data/countryPageFormations'
import { getCountrySpec } from '../components/countries/registry'
import { SovereignCountryLayout } from '../components/countries/SovereignCountryLayout'
import '../components/formations/formations.css'
import '../components/countries/countries.css'
import { useTheme } from '../context/ThemeContext'
import { useMotion } from '../context/MotionContext'
import { CountryTheaterCurtain } from '../components/CountryTheaterCurtain'
import { CountryAtmosphericCanvas } from '../components/CountryAtmosphericCanvas'
import { CulturalMotionEngine } from '../components/CulturalMotionEngine'
import { NationFilmstrip } from '../components/NationFilmstrip'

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
  const [curtainOpen, setCurtainOpen] = useState<boolean>(
    () => !reduced && (Boolean(forcedPhase) || (!skipPreloaderParam && initialChapter === 'overview'))
  )
  const [curtainKey, setCurtainKey] = useState(0)

  useEffect(() => {
    const ch = routeToChapter(location.pathname)
    if (!reduced && (Boolean(forcedPhase) || (!skipPreloaderParam && ch === 'overview'))) {
      setCurtainOpen(true)
      setCurtainKey((k) => k + 1)
    } else {
      setCurtainOpen(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [iso2, forcedPhase, skipPreloaderParam])

  const filmstripWrapRef = useRef<HTMLDivElement | null>(null)
  const handleCurtainComplete = useCallback(() => setCurtainOpen(false), [])

  useEffect(() => {
    if (!country) return
    const p = getPalette(country, mode)
    const spec = getCountrySpec(country.iso2)
    const effMode = hasManualOverride ? mode : spec.surfaceMode
    const specPal = effMode === spec.surfaceMode ? spec.palette : spec.altPalette
    document.documentElement.style.setProperty('--country-primary', specPal.accentPrimary)
    document.documentElement.style.setProperty('--country-accent', specPal.accentSecondary)
    document.documentElement.style.setProperty('--country-glow', spec.palette.accentPrimary)
    document.documentElement.style.setProperty('--country-secondary', specPal.accentSecondary)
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
  const spec = getCountrySpec(country.iso2)
  const activeSurfaceMode = hasManualOverride ? mode : spec.surfaceMode
  const specPal = activeSurfaceMode === spec.surfaceMode ? spec.palette : spec.altPalette
  const ipuSnapshotDate = getLatestIpuSnapshotDate(country)

  const cssVars = {
    '--bg': specPal.surfaceBg,
    '--bg-elevated': specPal.surfaceElevated,
    '--text': specPal.inkPrimary,
    '--text-muted': specPal.inkMuted,
    '--border': specPal.borderColor,
    '--border-strong': specPal.borderColor,
    '--tex-bg': specPal.surfaceBg,
    '--tex-elevated': specPal.surfaceElevated,
    '--tex-ink': specPal.inkPrimary,
    '--tex-muted': specPal.inkMuted,
    '--tex-accent': specPal.accentPrimary,
    '--tex-secondary': specPal.accentSecondary,
    '--tex-border': specPal.borderColor,
    '--country-primary': specPal.accentPrimary,
    '--country-accent': specPal.accentSecondary,
    '--country-glow': spec.palette.accentPrimary,
    '--country-secondary': specPal.accentSecondary,
    '--country-cta-bg': specPal.accentPrimary,
    '--country-cta-text': activeSurfaceMode === 'dark' ? '#070b14' : '#ffffff',
    '--country-surface': spec.surfaceMode === 'light' ? spec.palette.surfaceBg : spec.altPalette.surfaceBg,
    '--country-surface-tint': specPal.accentPrimary,
    '--country-surface-dark-tint': spec.surfaceMode === 'dark' ? spec.palette.surfaceBg : spec.altPalette.surfaceBg,
    '--country-display-font': spec.displayFontStack,
    '--font-country-display': spec.displayFontStack,
    '--country-body-font': spec.bodyFontStack,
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
        data-formation-id={spec.order}
        data-country-layout={spec.layoutId}
        data-display-font={spec.displayFontName}
        data-body-font={spec.bodyFontName}
        data-divider-style={spec.dividerStyle}
        data-entrance-motion={blueprint.entranceMotion}
        data-blueprint={spec.signature}
        style={cssVars}
        initial={reduced ? undefined : { opacity: 0.92 }}
        animate={{ opacity: 1 }}
        exit={reduced ? undefined : { opacity: 0.88 }}
        transition={{ duration: reduced ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
      >
        {/* Stage 1 of 2: Full-Bleed Heritage Monument Opening Page with 0% -> 100% Counter */}
        <CountryTheaterCurtain
          key={`${country.iso2}-${curtainKey}`}
          country={country}
          open={curtainOpen}
          forcedPhase={forcedPhase}
          onComplete={handleCurtainComplete}
        />

        {/* Continuous 60 FPS Visible Single-Motif Cultural Atmospheric Overlay */}
        <CountryAtmosphericCanvas
          iso2={country.iso2}
          lightSurface={activeSurfaceMode === 'light'}
          opacity={1}
          zIndex={6}
          mode="page"
        />

        <CulturalMotionEngine iso2={country.iso2} />

        {/* 48 Completely Unique Individual Country Architectures (AF -> YE, ZERO shared templates!) */}
        <SovereignCountryLayout
          country={country}
          texture={texture}
          surfaceMode={activeSurfaceMode}
          blueprint={blueprint}
          spec={spec}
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
