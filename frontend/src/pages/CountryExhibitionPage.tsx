import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft } from 'lucide-react'
import {
  getCountryByIso2,
  getLatestIpuSnapshotDate,
  getPalette,
} from '../data/electoralData'
import { getCountryArt } from '../data/countryArtManifest'
import { useTheme } from '../context/ThemeContext'
import { useMotion } from '../context/MotionContext'
import { useI18n } from '../i18n/I18nContext'
import { CountryOvertureHero } from '../components/CountryOvertureHero'
import { CountryTheaterCurtain } from '../components/CountryTheaterCurtain'
import { FilmProgressRail } from '../components/FilmProgressRail'
import { CulturalMandateBackdrop } from '../components/editorial/CulturalMandateBackdrop'
import { SovereignGeographyStage } from '../components/editorial/SovereignGeographyStage'
import { CivicBallotFilmstrip } from '../components/editorial/CivicBallotFilmstrip'
import { NationFilmstrip } from '../components/NationFilmstrip'
import { SourcesList } from '../components/SourcesList'

export type ChapterId = 'overview' | 'formation' | 'divisions' | 'rules'

const FILM_ACTS: Array<{ id: ChapterId; num: string; label: string }> = [
  { id: 'overview', num: '01', label: 'Entrance' },
  { id: 'formation', num: '02', label: 'Mandate & Soul' },
  { id: 'divisions', num: '03', label: 'Territory & Scale' },
  { id: 'rules', num: '04', label: 'Citizen Franchise' },
]

function routeToChapter(pathname: string): ChapterId {
  if (pathname.endsWith('/divisions')) return 'divisions'
  if (pathname.endsWith('/formation')) return 'formation'
  if (pathname.endsWith('/rules')) return 'rules'
  return 'overview'
}

export function CountryExhibitionPage() {
  const { iso2 } = useParams<{ iso2: string }>()
  const location = useLocation()
  const navigate = useNavigate()
  const { mode } = useTheme()
  const { reduced } = useMotion()
  const { t } = useI18n()
  const country = getCountryByIso2(iso2)
  const initialChapter = routeToChapter(location.pathname)
  const [activeChapter, setActiveChapter] = useState<ChapterId>(initialChapter)
  const [railHidden, setRailHidden] = useState(false)
  const curtainParam = new URLSearchParams(location.search).get('curtain')
  const forcedPhase = curtainParam === 'hold' || curtainParam === 'parting' ? curtainParam : undefined
  const [curtainOpen, setCurtainOpen] = useState<boolean>(
    () => !reduced && (Boolean(forcedPhase) || initialChapter === 'overview')
  )
  const [curtainKey, setCurtainKey] = useState(0)

  useEffect(() => {
    const ch = routeToChapter(location.pathname)
    if (!reduced && (Boolean(forcedPhase) || ch === 'overview')) {
      setCurtainOpen(true)
      setCurtainKey((k) => k + 1)
    } else {
      setCurtainOpen(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [iso2, forcedPhase])

  const sectionRefs = useRef<Record<ChapterId, HTMLElement | null>>({
    overview: null,
    formation: null,
    divisions: null,
    rules: null,
  })
  const filmstripWrapRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!country) return
    const p = getPalette(country, mode)
    const art = getCountryArt(country)
    document.documentElement.style.setProperty('--country-primary', mode === 'dark' ? art.accentDark : art.accentLight)
    document.documentElement.style.setProperty('--country-accent', art.secondaryHex)
    document.documentElement.style.setProperty('--country-glow', art.accentDark)
    document.documentElement.style.setProperty('--country-secondary', art.secondaryHex)
    document.documentElement.style.setProperty('--country-on-primary', p.text_on_primary_hex)
    document.title = `${country.name} (${country.native_name}) — ElectIQ // SOVEREIGN 48`
    return () => {
      document.title = 'ElectIQ // SOVEREIGN 48 — Spatial Civic Atlas of Asia'
    }
  }, [country, mode])

  const skipScrollEffectRef = useRef(false)
  const handleCurtainComplete = useCallback(() => setCurtainOpen(false), [])

  const scrollToSectionCleanly = useCallback((el: HTMLElement | null) => {
    if (!el || typeof window === 'undefined') return
    const top = Math.max(0, Math.round(el.getBoundingClientRect().top + window.scrollY - 108))
    if (top === 0 && window.scrollY === 0) return
    const lenis = (window as unknown as { __electiqLenis?: { scrollTo: (y: number, opts?: { immediate?: boolean; force?: boolean }) => void } | null }).__electiqLenis
    if (lenis && typeof lenis.scrollTo === 'function') {
      lenis.scrollTo(top, { immediate: true, force: true })
    }
    if (typeof window.scrollTo === 'function') {
      window.scrollTo(0, top)
    }
  }, [])

  useEffect(() => {
    if (skipScrollEffectRef.current) {
      skipScrollEffectRef.current = false
      return
    }
    const targetChapter = routeToChapter(location.pathname)
    setActiveChapter(targetChapter)
    if (targetChapter !== 'overview') {
      const el = sectionRefs.current[targetChapter] ?? document.getElementById(targetChapter)
      if (el) {
        const id = window.setTimeout(() => scrollToSectionCleanly(el), 90)
        return () => window.clearTimeout(id)
      }
    }
  }, [location.pathname, iso2, scrollToSectionCleanly])

  useEffect(() => {
    if (typeof window === 'undefined') return
    const onScroll = () => {
      const anchor = window.innerHeight * 0.34
      let current: ChapterId = 'overview'
      for (const ch of FILM_ACTS) {
        const el = sectionRefs.current[ch.id] ?? document.getElementById(ch.id)
        if (!el) continue
        if (el.getBoundingClientRect().top <= anchor) {
          current = ch.id
        }
      }
      setActiveChapter(current)

      // Hide right-edge chapter rail whenever the "Continue the Atlas" gallery / footer enters view
      const stripEl = filmstripWrapRef.current
      if (stripEl) {
        setRailHidden(stripEl.getBoundingClientRect().top < window.innerHeight * 0.82)
      }
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [iso2])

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
  const verifiedLabel = t('verified_label')
  const ipuSnapshotDate = getLatestIpuSnapshotDate(country)
  const readablePrimary = mode === 'dark' ? art.accentDark : art.accentLight

  const cssVars = {
    '--country-primary': readablePrimary,
    '--country-accent': art.secondaryHex,
    '--country-glow': art.accentDark,
    '--country-secondary': art.secondaryHex,
    '--country-cta-bg': art.accentLight,
    '--country-cta-text': '#ffffff',
    '--country-surface': art.surfaceLightHex,
    '--country-surface-tint': art.accentLight,
    '--country-surface-dark-tint': art.surfaceDarkHex,
    '--country-display-font': art.displayFont,
    '--country-on-primary': mode === 'dark' ? '#070b14' : '#ffffff',
  } as CSSProperties

  const jumpToChapter = (id: ChapterId) => {
    setActiveChapter(id)
    const targetPath = id === 'overview' ? `/country/${country.iso2}` : `/country/${country.iso2}/${id}`
    if (location.pathname !== targetPath) {
      skipScrollEffectRef.current = true
      navigate(targetPath, { replace: true })
    }
    const el = sectionRefs.current[id] ?? document.getElementById(id)
    scrollToSectionCleanly(el)
    window.setTimeout(() => scrollToSectionCleanly(document.getElementById(id)), 40)
  }

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={country.iso2}
        className="huxley-film-shell"
        data-topology={art.topologyId}
        data-shader-engine={art.shaderEngine}
        style={cssVars}
        initial={reduced ? undefined : { opacity: 0.9 }}
        animate={{ opacity: 1 }}
        exit={reduced ? undefined : { opacity: 0.85 }}
        transition={{ duration: reduced ? 0 : 0.25, ease: [0.22, 1, 0.36, 1] }}
      >
        <CountryTheaterCurtain
          key={`${country.iso2}-${curtainKey}`}
          country={country}
          open={curtainOpen}
          forcedPhase={forcedPhase}
          onComplete={handleCurtainComplete}
        />

        {/* Compact Right-Edge Rail — hides cleanly inside "Continue the Atlas" & Footer! */}
        {!railHidden && (
          <FilmProgressRail
            chapters={FILM_ACTS}
            activeId={activeChapter}
            onJump={(id) => jumpToChapter(id as ChapterId)}
          />
        )}

        {/* ACT 01 — Bright Full-Bleed Country Entrance Hero (UNTOUCHED) */}
        <div
          id="overview"
          data-chapter="overview"
          ref={(el) => {
            sectionRefs.current.overview = el
          }}
        >
          <CountryOvertureHero
            country={country}
            skipEntrance={initialChapter !== 'overview'}
            onExploreDossier={() => jumpToChapter('formation')}
            onReplayCurtain={() => {
              setCurtainKey((k) => k + 1)
              setCurtainOpen(true)
            }}
          />
        </div>

        {/* ACT 02 — Full-Bleed Architectural Soul & Constitutional Referee */}
        <section
          id="formation"
          data-chapter="formation"
          ref={(el) => {
            sectionRefs.current.formation = el
          }}
          className="huxley-film-act-fullbleed"
        >
          <CulturalMandateBackdrop country={country} />
        </section>

        {/* ACT 03 — Living Territory (GeoJSON) & Legislative Scale */}
        <section
          id="divisions"
          data-chapter="divisions"
          ref={(el) => {
            sectionRefs.current.divisions = el
          }}
          className="huxley-film-act huxley-act-obsidian"
        >
          <div className="huxley-act-inner">
            <SovereignGeographyStage country={country} />
          </div>
        </section>

        {/* ACT 04 — The Citizen Franchise (4-Frame Cinema Storyboard) */}
        <section
          id="rules"
          data-chapter="rules"
          ref={(el) => {
            sectionRefs.current.rules = el
          }}
          className="huxley-film-act"
        >
          <div className="huxley-act-inner">
            <CivicBallotFilmstrip country={country} />
            <div style={{ marginTop: 56 }}>
              <SourcesList
                sources={country.sources}
                dataNotes={country.data_notes}
                ipuSnapshotDate={ipuSnapshotDate}
              />
              <p style={{ marginTop: 18, fontSize: '0.75rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                {verifiedLabel}
              </p>
            </div>
          </div>
        </section>

        {/* Pre-Footer 5-Subregion Portrait Gallery (UNTOUCHED — rail hides before entering!) */}
        <div ref={filmstripWrapRef}>
          <NationFilmstrip current={country} />
        </div>
      </motion.div>
    </AnimatePresence>
  )
}
