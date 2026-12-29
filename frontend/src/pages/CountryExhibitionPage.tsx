import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion'
import { ArrowLeft, BookOpenCheck, Building2, Landmark, Scale } from 'lucide-react'
import {
  formatVerifiedDate,
  getAdjacentCountries,
  getCountryByIso2,
  getLatestIpuSnapshotDate,
  getPalette,
} from '../data/electoralData'
import { getCountryIdentity } from '../data/countryIdentity'
import { useTheme } from '../context/ThemeContext'
import { useMotion } from '../context/MotionContext'
import { CountryOvertureHero } from '../components/CountryOvertureHero'
import { CountryTheaterCurtain } from '../components/CountryTheaterCurtain'
import { AtAGlanceVisualGrid } from '../components/story/AtAGlanceVisualGrid'
import { ParliamentVisualBuilder } from '../components/story/ParliamentVisualBuilder'
import { RefereeAndHistoryVisual } from '../components/story/RefereeAndHistoryVisual'
import { CitizenVoteStory } from '../components/story/CitizenVoteStory'
import { SourcesList } from '../components/SourcesList'


export type ChapterId = 'overview' | 'divisions' | 'formation' | 'rules'

const SECTIONS: Array<{ id: ChapterId; label: string; short: string; icon: typeof Landmark }> = [
  { id: 'overview', label: 'At a Glance', short: 'Glance', icon: Landmark },
  { id: 'divisions', label: 'Lawmaking Chambers', short: 'Chambers', icon: Building2 },
  { id: 'formation', label: 'How It Started', short: 'Started', icon: BookOpenCheck },
  { id: 'rules', label: 'How Votes Count', short: 'Voting', icon: Scale },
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
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 220, damping: 32, restDelta: 0.001 })
  const country = getCountryByIso2(iso2)
  const initialChapter = routeToChapter(location.pathname)
  const [activeChapter, setActiveChapter] = useState<ChapterId>(initialChapter)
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
    divisions: null,
    formation: null,
    rules: null,
  })

  useEffect(() => {
    if (!country) return
    const p = getPalette(country, mode)
    const id = getCountryIdentity(country)
    document.documentElement.style.setProperty('--country-primary', mode === 'dark' ? id.accentDark : id.accentLight)
    document.documentElement.style.setProperty('--country-accent', p.accent_hex)
    document.documentElement.style.setProperty('--country-glow', id.glow)
    document.documentElement.style.setProperty('--country-secondary', id.secondary)
    document.documentElement.style.setProperty('--country-on-primary', p.text_on_primary_hex)
    document.title = `${country.name} (${country.native_name}) — ElectIQ`
    return () => {
      document.title = 'ElectIQ — The Living Atlas of Asian Governance'
    }
  }, [country, mode])

  const skipScrollEffectRef = useRef(false)
  const handleCurtainComplete = useCallback(() => setCurtainOpen(false), [])

  useEffect(() => {
    if (skipScrollEffectRef.current) {
      skipScrollEffectRef.current = false
      return
    }
    const targetChapter = routeToChapter(location.pathname)
    setActiveChapter(targetChapter)
    if (targetChapter !== 'overview') {
      const el = sectionRefs.current[targetChapter]
      if (el && typeof el.scrollIntoView === 'function') {
        const id = window.setTimeout(() => {
          el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' })
        }, 60)
        return () => window.clearTimeout(id)
      }
    }
  }, [location.pathname, iso2, reduced])

  useEffect(() => {
    if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') return
    const elements = SECTIONS.map((ch) => sectionRefs.current[ch.id]).filter(Boolean) as HTMLElement[]
    if (elements.length === 0) return

    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)
        if (visible[0]) {
          const cid = visible[0].target.getAttribute('data-chapter') as ChapterId | null
          if (cid) setActiveChapter(cid)
        }
      },
      { rootMargin: '-140px 0px -45% 0px', threshold: [0.15, 0.35, 0.6] }
    )
    elements.forEach((el) => obs.observe(el))
    return () => obs.disconnect()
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

  const palette = getPalette(country, mode)
  const identity = getCountryIdentity(country)
  const { prev, next } = getAdjacentCountries(country.iso2)
  const verifiedLabel = formatVerifiedDate()
  const ipuSnapshotDate = getLatestIpuSnapshotDate(country)
  const readablePrimary = mode === 'dark' ? identity.accentDark : identity.accentLight

  const cssVars = {
    '--country-primary': readablePrimary,
    '--country-accent': palette.accent_hex,
    '--country-glow': identity.glow,
    '--country-secondary': identity.secondary,
    '--country-cta-bg': identity.ctaBg,
    '--country-cta-text': identity.ctaText,
    '--country-surface': palette.surface_tint,
    '--country-surface-tint': identity.surfaceTintHex,
    '--country-surface-dark-tint': identity.surfaceDarkTintHex,
    '--country-light-paper': identity.lightPaper,
    '--country-dark-paper': identity.darkPaper,
    '--country-hero-bg': identity.heroBg,
    '--country-vivid-gradient': identity.vividGradient,
    '--country-on-primary': mode === 'dark' ? '#070b14' : '#ffffff',
  } as CSSProperties

  const jumpToChapter = (id: ChapterId) => {
    setActiveChapter(id)
    const targetPath = id === 'overview' ? `/country/${country.iso2}` : `/country/${country.iso2}/${id}`
    if (location.pathname !== targetPath) {
      skipScrollEffectRef.current = true
      navigate(targetPath, { replace: true })
    }
    const el = sectionRefs.current[id]
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' })
    }
  }

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={country.iso2}
        className="country-exhibition-shell"
        style={cssVars}
        initial={reduced ? undefined : { opacity: 0.88 }}
        animate={{ opacity: 1 }}
        exit={reduced ? undefined : { opacity: 0.82 }}
        transition={{ duration: reduced ? 0 : 0.18, ease: [0.22, 1, 0.36, 1] }}
      >
        <CountryTheaterCurtain
          key={`${country.iso2}-${curtainKey}`}
          country={country}
          open={curtainOpen}
          forcedPhase={forcedPhase}
          onComplete={handleCurtainComplete}
        />

        <CountryOvertureHero
          country={country}
          skipEntrance={initialChapter !== 'overview'}
          onExploreDossier={() => jumpToChapter('overview')}
          onReplayCurtain={() => {
            setCurtainKey((k) => k + 1)
            setCurtainOpen(true)
          }}
        />

        {/* Floating Frosted-Glass Pill Dock (strictly one of only two blurred surfaces!) */}
        <div className="sticky-chapter-bar floating-glass-dock-wrap" role="navigation" aria-label={`${country.name} sections`}>
          {!reduced && (
            <motion.div
              className="vivid-scroll-progress"
              style={{ scaleX, background: identity.vividGradient }}
              aria-hidden="true"
            />
          )}
          <div className="floating-glass-dock">
            <div className="floating-dock-tabs">
              {SECTIONS.map((sec) => {
                const Icon = sec.icon
                const isActive = activeChapter === sec.id
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onMouseDown={(e) => {
                      if (e.button === 1) e.preventDefault()
                    }}
                    onClick={() => jumpToChapter(sec.id)}
                    aria-current={isActive ? 'location' : undefined}
                    className={`dock-chapter-btn chapter-btn ${isActive ? 'active' : ''}`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="floating-dock-pill"
                        className="dock-active-pill"
                        style={{
                          background: `color-mix(in srgb, ${identity.glow} 24%, rgba(255,255,255,0.12))`,
                          borderColor: `color-mix(in srgb, ${identity.glow} 52%, transparent)`,
                        }}
                        transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 32 }}
                        aria-hidden="true"
                      />
                    )}
                    <Icon size={14} aria-hidden="true" style={{ position: 'relative', zIndex: 1 }} />
                    <span className="dock-label-full" style={{ position: 'relative', zIndex: 1 }}>{sec.label}</span>
                    <span className="dock-label-short" style={{ position: 'relative', zIndex: 1 }}>{sec.short}</span>
                  </button>
                )
              })}
            </div>
            <Link to="/knowledge" className="dock-compare-link">
              Compare →
            </Link>
          </div>
        </div>

        {/* 4 Brand-New Simple Visual Story Modules */}
        <div className="editorial-body">
          <section
            id="overview"
            data-chapter="overview"
            ref={(el) => {
              sectionRefs.current.overview = el
            }}
            className="exhibition-chapter"
          >
            <AtAGlanceVisualGrid country={country} />
          </section>

          <section
            id="divisions"
            data-chapter="divisions"
            ref={(el) => {
              sectionRefs.current.divisions = el
            }}
            className="exhibition-chapter"
          >
            <ParliamentVisualBuilder country={country} />
          </section>

          <section
            id="formation"
            data-chapter="formation"
            ref={(el) => {
              sectionRefs.current.formation = el
            }}
            className="exhibition-chapter"
          >
            <RefereeAndHistoryVisual country={country} />
          </section>

          <section
            id="rules"
            data-chapter="rules"
            ref={(el) => {
              sectionRefs.current.rules = el
            }}
            className="exhibition-chapter"
          >
            <CitizenVoteStory country={country} />
          </section>

          <SourcesList
            sources={country.sources}
            dataNotes={country.data_notes}
            ipuSnapshotDate={ipuSnapshotDate}
          />

          <p style={{ marginTop: 22, fontSize: '0.75rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
            {country.theme.motif_caption} · {verifiedLabel}
          </p>

          <nav className="adjacent-nav" aria-label="Adjacent Asian states">
            <Link to={`/country/${prev.iso2}`} className="adjacent-link">
              <img src={prev.images.flag.url} alt="" style={{ width: 28, height: 18, objectFit: 'cover', borderRadius: 4 }} />
              <div>
                <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-muted)' }}>
                  ← Previous
                </div>
                <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.15rem', fontWeight: 600 }}>{prev.name}</div>
              </div>
            </Link>

            <Link to={`/country/${next.iso2}`} className="adjacent-link" style={{ marginLeft: 'auto', textAlign: 'right' }}>
              <div>
                <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-muted)' }}>
                  Next →
                </div>
                <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.15rem', fontWeight: 600 }}>{next.name}</div>
              </div>
              <img src={next.images.flag.url} alt="" style={{ width: 28, height: 18, objectFit: 'cover', borderRadius: 4 }} />
            </Link>
          </nav>
        </div>
      </motion.div>
    </AnimatePresence>
  )
}
