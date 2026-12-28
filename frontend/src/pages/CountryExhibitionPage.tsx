import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion'
import { ArrowLeft, BookOpenCheck, Building2, Landmark, Scale } from 'lucide-react'
import {
  formatCleanAdminSentence,
  formatTermYears,
  formatVerifiedDate,
  getAdjacentCountries,
  getCountryByIso2,
  getLatestIpuSnapshotDate,
  getPalette,
} from '../data/electoralData'
import { formatChamberRole, getCountryIdentity } from '../data/countryIdentity'
import { useTheme } from '../context/ThemeContext'
import { CountryOvertureHero } from '../components/CountryOvertureHero'
import { SeatHemicycleInteractive } from '../components/SeatHemicycleInteractive'
import { ProportionalSeatBars } from '../components/ProportionalSeatBars'
import { FormationFlowSVG } from '../components/FormationFlowSVG'
import { ConstitutionalDrawer } from '../components/ConstitutionalDrawer'
import { ConstitutionalProfileInstrument } from '../components/ConstitutionalProfileInstrument'
import { KazakhstanMergerShowpiece } from '../components/KazakhstanMergerShowpiece'
import { CountryTheaterCurtain } from '../components/CountryTheaterCurtain'
import { PastToPresentTimeline } from '../components/PastToPresentTimeline'
import { VividCountryBackdrop } from '../components/VividCountryBackdrop'
import { SourcesList } from '../components/SourcesList'
import { useMotion } from '../context/MotionContext'
import { CountryRulesSection } from './CountryRulesSection'

export type ChapterId = 'overview' | 'divisions' | 'formation' | 'rules'

const CHAPTERS: Array<{ id: ChapterId; label: string; short: string; icon: typeof Landmark }> = [
  { id: 'overview', label: 'Overview', short: 'Overview', icon: Landmark },
  { id: 'divisions', label: 'Divisions & Parliament', short: 'Parliament', icon: Building2 },
  { id: 'formation', label: 'How It Formed', short: 'Formation', icon: BookOpenCheck },
  { id: 'rules', label: 'Voting Rules & Process', short: 'Rules', icon: Scale },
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
  const [chamberIdx, setChamberIdx] = useState(0)
  const curtainParam = new URLSearchParams(location.search).get('curtain')
  const forcedPhase = curtainParam === 'hold' || curtainParam === 'parting' ? curtainParam : undefined
  const [curtainOpen, setCurtainOpen] = useState<boolean>(
    () => !reduced && (Boolean(forcedPhase) || initialChapter === 'overview')
  )
  const [curtainKey, setCurtainKey] = useState(0)

  useEffect(() => {
    setChamberIdx(0)
    const ch = routeToChapter(location.pathname)
    if (!reduced && (Boolean(forcedPhase) || ch === 'overview')) {
      setCurtainOpen(true)
      setCurtainKey((k) => k + 1)
    } else {
      setCurtainOpen(false)
    }
    // Only re-trigger theatrical curtain when switching to a NEW country ISO2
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
    document.title = `${country.name} (${country.native_name}) — ElectIQ Living Atlas`
    return () => {
      document.title = 'ElectIQ — The Living Atlas of Asian Governance'
    }
  }, [country, mode])

  // Deep route scrolling (/country/:iso2/divisions, /formation, /rules)
  useEffect(() => {
    const targetChapter = routeToChapter(location.pathname)
    setActiveChapter(targetChapter)
    if (targetChapter !== 'overview') {
      const el = sectionRefs.current[targetChapter]
      if (el && typeof el.scrollIntoView === 'function') {
        window.setTimeout(() => {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }, 60)
      }
    }
  }, [location.pathname, iso2])

  // IntersectionObserver tracking active chapter while scrolling
  useEffect(() => {
    if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') return
    const elements = CHAPTERS.map((ch) => sectionRefs.current[ch.id]).filter(Boolean) as HTMLElement[]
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
  const chambers = country.legislature.chambers
  const selectedChamber = chambers[chamberIdx] ?? chambers[0] ?? null
  const primarySeats =
    selectedChamber?.statutory_seats ?? country.legislature.ipu_raw_seats ?? country.legislature.elected_seats ?? null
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
      navigate(targetPath, { replace: true })
    }
    const el = sectionRefs.current[id]
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={country.iso2}
        className="country-exhibition-shell"
        style={cssVars}
        initial={reduced ? undefined : { opacity: 0.78 }}
        animate={{ opacity: 1 }}
        exit={reduced ? undefined : { opacity: 0.7 }}
        transition={{ duration: reduced ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
      >
        {/* FULL-PAGE 60 FPS VIVID COUNTRY AMBIENT MOTION CANVAS */}
        <VividCountryBackdrop primaryColor={identity.glow} secondaryColor={identity.secondary} />

        {/* DUAL-WING NATIONAL ANIMAL THEATRICAL CURTAIN OPENING */}
        <CountryTheaterCurtain
          key={`${country.iso2}-${curtainKey}`}
          country={country}
          open={curtainOpen}
          forcedPhase={forcedPhase}
          onComplete={() => setCurtainOpen(false)}
        />

        {/* MUSEUM-PRINT COUNTRY EDITORIAL HERO (4 DISTINCT ARCHETYPES, UNCOVERED PHOTOS) */}
        <CountryOvertureHero
          country={country}
          skipEntrance={initialChapter !== 'overview'}
          onExploreDossier={() => jumpToChapter('overview')}
          onReplayCurtain={() => {
            setCurtainKey((k) => k + 1)
            setCurtainOpen(true)
          }}
        />

        {/* STICKY CHAPTER BAR + SCROLL-LINKED VIVID PROGRESS RIBBON */}
        <div className="sticky-chapter-bar" role="navigation" aria-label={`${country.name} exhibition chapters`}>
          {!reduced && (
            <motion.div
              className="vivid-scroll-progress"
              style={{ scaleX, background: identity.vividGradient }}
              aria-hidden="true"
            />
          )}
          {identity.tricolor && (
            <div style={{ display: 'flex', height: 3, width: '100%' }} aria-hidden="true">
              <span style={{ flex: 1, background: identity.tricolor[0] }} />
              <span style={{ flex: 1, background: identity.tricolor[1] }} />
              <span style={{ flex: 1, background: identity.tricolor[2] }} />
            </div>
          )}
          <div className="sticky-chapter-inner">
            <div className="subnav-tabs">
              {CHAPTERS.map((ch) => {
                const Icon = ch.icon
                const isActive = activeChapter === ch.id
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onMouseDown={(e) => {
                      if (e.button === 1) e.preventDefault()
                    }}
                    onClick={() => jumpToChapter(ch.id)}
                    aria-current={isActive ? 'location' : undefined}
                    className={`subnav-tab chapter-btn ${isActive ? 'active' : ''}`}
                  >
                    <Icon size={14} aria-hidden="true" />
                    <span>{ch.label}</span>
                    {isActive && (
                      <motion.span
                        layoutId="sticky-chapter-underline"
                        className="subnav-underline"
                        style={{ background: 'var(--country-primary)' }}
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      />
                    )}
                  </button>
                )
              })}
            </div>
            <Link to="/knowledge" style={{ fontSize: '0.78rem', color: 'var(--country-primary)', fontWeight: 600 }}>
              Compare →
            </Link>
          </div>
        </div>

        {/* ONE CONTINUOUS EDITORIAL EXHIBITION (Subtle country-tinted reading paper!) */}
        <div className="editorial-body">
          {/* CHAPTER 1: OVERVIEW */}
          <section
            id="overview"
            data-chapter="overview"
            ref={(el) => {
              sectionRefs.current.overview = el
            }}
            className="exhibition-chapter"
          >
            <div className="editorial-bento">
              <section className="bento-cell span-2">
                <div className="eyebrow-ink">Chapter I · Constitutional Overview</div>
                <h2 className="bento-title">{country.official_name}</h2>
                <p style={{ fontSize: '0.96rem', lineHeight: 1.7, color: 'var(--text-muted)', marginBottom: 16 }}>
                  {country.emb.constitutional_basis}
                </p>
                <p style={{ fontSize: '0.92rem', lineHeight: 1.68, color: 'var(--text-muted)' }}>
                  <strong style={{ color: 'var(--text)' }}>Electoral system:</strong>{' '}
                  {country.legislature.electoral_system_type}.{' '}
                  <strong style={{ color: 'var(--text)' }}>Ballot method:</strong>{' '}
                  {country.legislature.voting_method}.
                </p>
              </section>

              <section className="bento-cell">
                <div className="eyebrow-ink">Provenance &amp; Status</div>
                <h3 className="bento-title">Snapshot Card</h3>
                <dl style={{ margin: 0, display: 'grid', gap: 11, fontSize: '0.84rem' }}>
                  <div>
                    <dt style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-muted)' }}>Dataset Status</dt>
                    <dd style={{ margin: '2px 0 0', fontWeight: 600 }}>{verifiedLabel}</dd>
                  </div>
                  <div>
                    <dt style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-muted)' }}>Last Election Date</dt>
                    <dd style={{ margin: '2px 0 0', fontWeight: 600 }} className="tabular-nums">{country.legislature.last_election_date ?? 'Not applicable / pending'}</dd>
                  </div>
                  <div>
                    <dt style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-muted)' }}>Flag Recognition</dt>
                    <dd style={{ margin: '2px 0 0', color: 'var(--text-muted)', fontSize: '0.8rem' }}>{country.images.flag.recognition_note ?? 'UN-recognized national flag'}</dd>
                  </div>
                </dl>
              </section>
            </div>

            <ConstitutionalProfileInstrument country={country} />
          </section>

          {/* CHAPTER 2: DIVISIONS & PARLIAMENT */}
          <section
            id="divisions"
            data-chapter="divisions"
            ref={(el) => {
              sectionRefs.current.divisions = el
            }}
            className="exhibition-chapter"
          >
            <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 14 }}>
              <div>
                <div className="eyebrow-ink">Chapter II · Sub-National &amp; Parliamentary Architecture</div>
                <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(1.95rem, 3.3vw, 2.75rem)', fontWeight: 500, marginTop: 6 }}>
                  Divisions &amp; Parliament of {country.name}
                </h2>
                <p style={{ color: 'var(--text-muted)', marginTop: 8, maxWidth: 680 }}>
                  Organized into <strong style={{ color: 'var(--text)' }}>{formatCleanAdminSentence(country)}</strong>.
                </p>
              </div>

              {chambers.length > 1 && (
                <div
                  role="tablist"
                  aria-label="Select legislative chamber"
                  style={{
                    display: 'inline-flex',
                    border: '1px solid var(--border-strong)',
                    background: 'transparent',
                  }}
                >
                  {chambers.map((ch, idx) => {
                    const isAct = chamberIdx === idx
                    return (
                      <button
                        key={ch.chamber_code || ch.name}
                        type="button"
                        role="tab"
                        aria-selected={isAct}
                        onMouseDown={(e) => {
                          if (e.button === 1) e.preventDefault()
                        }}
                        onClick={() => setChamberIdx(idx)}
                        style={{
                          position: 'relative',
                          border: 'none',
                          borderRight: idx === 0 ? '1px solid var(--border-strong)' : 'none',
                          background: isAct ? 'var(--country-primary)' : 'transparent',
                          color: isAct ? 'var(--country-on-primary)' : 'var(--text-muted)',
                          padding: '8px 16px',
                          borderRadius: 0,
                          fontSize: '0.78rem',
                          fontWeight: 600,
                          letterSpacing: '0.04em',
                          cursor: 'pointer',
                          transition: 'background-color 0.2s, color 0.2s',
                        }}
                      >
                        {idx === 0 ? 'Lower Chamber' : 'Upper Chamber'}
                      </button>
                    )
                  })}
                </div>
              )}
            </div>

            <div className="editorial-bento">
              {primarySeats && primarySeats > 0 && (
                <section className="bento-cell span-2">
                  <SeatHemicycleInteractive
                    key={selectedChamber?.chamber_code || country.iso2}
                    title={selectedChamber?.name ?? 'Primary Chamber'}
                    subtitle={selectedChamber?.role ?? country.legislature.structure}
                    totalSeats={primarySeats}
                    electedSeats={chamberIdx === 0 ? country.legislature.elected_seats : undefined}
                    accentHex="var(--country-primary)"
                    allowSimulator={country.emb.emb_model !== 'Consultative / Municipal Framework' && country.iso2 !== 'AF'}
                  />
                </section>
              )}
              <section className="bento-cell">
                <div className="eyebrow-ink">Proportional Breakdown</div>
                <h3 className="bento-title">Seats &amp; Representation</h3>
                <ProportionalSeatBars country={country} />
              </section>
            </div>

            {country.iso2 === 'KZ' && <KazakhstanMergerShowpiece />}

            {country.legislature.chambers.length > 0 && (
              <div style={{ marginTop: 22 }}>
                <ConstitutionalDrawer
                  label={`${country.name} chamber metadata drawers`}
                  items={country.legislature.chambers.map((ch) => ({
                    id: ch.chamber_code,
                    eyebrow: `IPU Code: ${ch.chamber_code}`,
                    title: ch.name,
                    summary: `${formatChamberRole(ch.role)} · ${ch.statutory_seats ?? 'N/A'} statutory seats`,
                    content: (
                      <p>
                        Role: <strong style={{ color: 'var(--text)' }}>{formatChamberRole(ch.role)}</strong> · Term:{' '}
                        <strong style={{ color: 'var(--text)' }}>{formatTermYears(ch.term_years)}</strong> · Voting age:{' '}
                        <strong style={{ color: 'var(--text)' }}>{ch.voting_age ?? 'N/A'}</strong> · Last election:{' '}
                        <strong style={{ color: 'var(--text)' }}>{ch.last_election_date ?? 'Not recorded'}</strong>
                        {ch.women_representation_pct !== null
                          ? ` · Women in chamber: ${ch.women_representation_pct.toFixed(1)}%`
                          : ''}
                        {ch.suspended ? ' · Currently marked suspended in IPU Parline.' : ''}
                      </p>
                    ),
                  }))}
                />
              </div>
            )}
          </section>

          {/* CHAPTER 3: HOW IT FORMED */}
          <section
            id="formation"
            data-chapter="formation"
            ref={(el) => {
              sectionRefs.current.formation = el
            }}
            className="exhibition-chapter"
          >
            <div style={{ marginBottom: 24 }}>
              <div className="eyebrow-ink">Chapter III · Institutional Origins &amp; Oversight</div>
              <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(1.95rem, 3.3vw, 2.75rem)', fontWeight: 500, marginTop: 6 }}>
                How {country.emb.name} Formed
              </h2>
            </div>

            <FormationFlowSVG country={country} />

            <PastToPresentTimeline country={country} />

            <div style={{ marginTop: 22 }}>
              <ConstitutionalDrawer
                label={`${country.name} institutional detail drawers`}
                items={[
                  {
                    id: 'mandate',
                    eyebrow: 'Legal Mandate',
                    title: 'Constitutional & Statutory Mandate',
                    summary: country.emb.constitutional_basis.split(';')[0],
                    content: <p>{country.emb.constitutional_basis}</p>,
                  },
                  {
                    id: 'appointment',
                    eyebrow: 'Selection Rule',
                    title: 'How Commissioners & Leaders Are Appointed',
                    summary:
                      country.emb.commissioner_appointment.length > 92
                        ? `${country.emb.commissioner_appointment.slice(0, country.emb.commissioner_appointment.lastIndexOf(' ', 92))}…`
                        : country.emb.commissioner_appointment,
                    content: <p>{country.emb.commissioner_appointment}</p>,
                  },
                ]}
              />
            </div>
          </section>

          {/* CHAPTER 4: VOTING RULES & ADAPTIVE CITIZEN JOURNEY */}
          <section
            id="rules"
            data-chapter="rules"
            ref={(el) => {
              sectionRefs.current.rules = el
            }}
            className="exhibition-chapter"
          >
            <CountryRulesSection country={country} />
          </section>

          <SourcesList
            sources={country.sources}
            dataNotes={country.data_notes}
            ipuSnapshotDate={ipuSnapshotDate}
          />

          <p style={{ marginTop: 28, fontSize: '0.75rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
            Cultural design note — {country.theme.motif_caption} · {verifiedLabel}
          </p>

          <nav className="adjacent-nav" aria-label="Adjacent Asian states">
            <Link to={`/country/${prev.iso2}`} className="adjacent-link">
              <img src={prev.images.flag.url} alt="" style={{ width: 28, height: 18, objectFit: 'cover', borderRadius: 2 }} />
              <div>
                <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.12em', color: 'var(--text-muted)' }}>
                  ← Previous
                </div>
                <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.15rem', fontWeight: 600 }}>{prev.name}</div>
              </div>
            </Link>

            <Link to={`/country/${next.iso2}`} className="adjacent-link" style={{ marginLeft: 'auto', textAlign: 'right' }}>
              <div>
                <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.12em', color: 'var(--text-muted)' }}>
                  Next →
                </div>
                <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.15rem', fontWeight: 600 }}>{next.name}</div>
              </div>
              <img src={next.images.flag.url} alt="" style={{ width: 28, height: 18, objectFit: 'cover', borderRadius: 2 }} />
            </Link>
          </nav>
        </div>
      </motion.div>
    </AnimatePresence>
  )
}
