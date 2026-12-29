import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion'
import { ArrowDown, ArrowRight, Search } from 'lucide-react'
import {
  ALL_COUNTRIES,
  EMB_MODELS,
  SUBREGIONS,
  getGovernanceCounts,
  getSubregionCounts,
} from '../data/electoralData'
import { MODEL_PALETTE } from '../data/asiaGeoData'
import {
  AsiaFlatMapSection,
  GovernanceLegendBar,
  MobileTapPreviewSheet,
  useSharedAsiaAtlas,
} from '../components/UnifiedGlobeAtlas'
import { AsiaGlobe3D } from '../components/AsiaGlobe3D'
import { PryzmOpticalStage } from '../components/PryzmOpticalStage'
import { ArchitecturalGalleryStrip } from '../components/ArchitecturalGalleryStrip'
import { FlagMarqueeRibbon } from '../components/FlagMarqueeRibbon'
import { CountryCard } from '../components/CountryCard'
import { useMotion } from '../context/MotionContext'
import { useI18n } from '../i18n/I18nContext'
import type { EmbModel, Subregion } from '../types/electiq'

let hasShownPreloader = false

export function AsiaHubPage() {
  const { reduced } = useMotion()
  const { t, formatModel, formatSubregion } = useI18n()
  const atlas = useSharedAsiaAtlas()
  const heroRef = useRef<HTMLElement>(null)

  const [preloaderCount, setPreloaderCount] = useState(0)
  const [preloaderDone, setPreloaderDone] = useState(() => hasShownPreloader || reduced)

  const [subregion, setSubregion] = useState<Subregion | 'ALL'>('ALL')
  const [modelFilter, setModelFilter] = useState<EmbModel | 'ALL'>('ALL')
  const [query, setQuery] = useState('')

  const govCounts = useMemo(() => getGovernanceCounts(), [])
  const subCounts = useMemo(() => getSubregionCounts(), [])

  // Choreographed 0.8s Architectural Counter Preloader (00 -> 48)
  useEffect(() => {
    if (preloaderDone) return
    hasShownPreloader = true
    const start = performance.now()
    const dur = 720
    let rafId = 0
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / dur)
      setPreloaderCount(Math.round(p * 48))
      if (p < 1) {
        rafId = window.requestAnimationFrame(tick)
      } else {
        window.setTimeout(() => setPreloaderDone(true), 100)
      }
    }
    rafId = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(rafId)
  }, [preloaderDone])

  // Subtle parallax depth on scroll (NEVER hides headline behind globe!)
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  })
  const titleY = useTransform(scrollYProgress, [0, 1], ['0%', '-12%'])
  const globeScale = useTransform(scrollYProgress, [0, 1], [1, 1.07])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return ALL_COUNTRIES.filter((c) => {
      if (subregion !== 'ALL' && c.subregion !== subregion) return false
      if (modelFilter !== 'ALL' && c.emb.emb_model !== modelFilter) return false
      if (!q) return true
      return (
        c.name.toLowerCase().includes(q) ||
        c.native_name.toLowerCase().includes(q) ||
        c.capital.toLowerCase().includes(q) ||
        c.emb.name.toLowerCase().includes(q) ||
        c.legislature.electoral_system_type.toLowerCase().includes(q) ||
        c.iso2.toLowerCase().includes(q)
      )
    })
  }, [subregion, modelFilter, query])

  return (
    <div className="ll-home-root">
      {/* Crisp 0.8s Architectural Counter Preloader */}
      <AnimatePresence>
        {!preloaderDone && (
          <motion.div
            className="ll-preloader"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.4, ease: [0.65, 0, 0.35, 1] } }}
            onClick={() => setPreloaderDone(true)}
            aria-hidden="true"
          >
            <div className="ll-preloader-num tabular-nums">
              {String(preloaderCount).padStart(2, '0')}
            </div>
            <div className="ll-preloader-cap">SOVEREIGN STATES · ASIA</div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FULL-BLEED ASYMMETRIC EDITORIAL HERO — 100% UNOBSTRUCTED TITLE + UNOBSTRUCTED 3D GLOBE */}
      <section ref={heroRef} className="ll-hero-viewport" aria-labelledby="atlas-hero-title">
        <PryzmOpticalStage
          colorA="#c9a45c"
          colorB="#312e81"
          colorC="#0f766e"
          preferCss
        />

        <div className="ll-split-stage">
          {/* LEFT: 100% Unobstructed Foreground Display Masthead */}
          <motion.div
            className="ll-editorial-masthead"
            style={reduced ? undefined : { y: titleY }}
          >
            <div className="ll-masthead-kicker">{t('hero_kicker')}</div>
            <h1 id="atlas-hero-title" className="ll-masthead-title">
              The <em>Living</em>
              <br />
              Atlas
            </h1>
            <p className="ll-masthead-sub">
              {t('hero_sub')}
            </p>
            <div className="ll-masthead-cta">
              <Link to="/country/IN" className="ll-primary-link">
                <span>{t('hero_enter')}</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
              <a href="#asia-map" className="ll-secondary-link">
                {t('hero_vector')}
              </a>
            </div>
          </motion.div>

          {/* RIGHT: Unobstructed Full-Scale 3D Globe & Morphing Constellation */}
          <motion.div
            className="ll-globe-stage"
            style={reduced ? undefined : { scale: globeScale }}
          >
            <AsiaGlobe3D
              minimalChrome
              activeModel={atlas.activeModel}
              selectedIso2={atlas.selectedIso}
              onSelectCountry={atlas.setSelectedIso}
              onTapPreview={(c) => atlas.onTapPreview(c)}
            />
            <div style={{ marginTop: 12, width: '100%', display: 'flex', justifyContent: 'center' }}>
              <GovernanceLegendBar activeModel={atlas.activeModel} setActiveModel={atlas.setActiveModel} />
            </div>
          </motion.div>
        </div>

        {/* Minimal Footer Cue */}
        <div className="ll-hero-bottom-cue">
          <span className="ll-cue-meta">{t('all_48_states')} · {t('verified_label')}</span>
          <a href="#asia-map" className="ll-scroll-cue" aria-label="Scroll to interactive 2D map of Asia">
            <span>{t('scroll_explore')}</span>
            <ArrowDown size={13} aria-hidden="true" />
          </a>
          <Link to="/knowledge" className="ll-cue-enter">
            {t('nav_knowledge')} →
          </Link>
        </div>
      </section>

      {/* INTERACTIVE 2D ASIA VECTOR MAP */}
      <AsiaFlatMapSection {...atlas} />

      <MobileTapPreviewSheet
        tapPreview={atlas.tapPreview}
        onClose={() => atlas.onTapPreview(null)}
        onEnter={atlas.onEnterCountry}
      />

      {/* SLEEK 48-FLAG & SPECIALTY INFINITE RIBBON */}
      <FlagMarqueeRibbon />

      {/* ASYMMETRIC ARCHITECTURAL GALLERY STRIP */}
      <ArchitecturalGalleryStrip />

      {/* COMPLETE 48-COUNTRY DIRECTORY */}
      <section className="atlas-directory-section" id="directory" aria-labelledby="directory-heading">
        <div className="container">
          <div style={{ marginBottom: 32, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 18 }}>
            <div>
              <div className="eyebrow-ink">{t('dir_eyebrow')}</div>
              <h2
                id="directory-heading"
                style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(2.1rem, 3.6vw, 3.1rem)', fontWeight: 500, marginTop: 8 }}
              >
                {t('dir_title')}
              </h2>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <button
                type="button"
                className={`tab-btn ${modelFilter === 'ALL' ? 'active' : ''}`}
                onClick={() => setModelFilter('ALL')}
              >
                {t('dir_all_models')}
              </button>
              {EMB_MODELS.map((m) => (
                <button
                  key={m}
                  type="button"
                  className={`tab-btn ${modelFilter === m ? 'active' : ''}`}
                  onClick={() => setModelFilter(modelFilter === m ? 'ALL' : m)}
                >
                  <span className="legend-dot" style={{ width: 6, height: 6, background: MODEL_PALETTE[m].badge, display: 'inline-block', marginInlineEnd: 6 }} />
                  {formatModel(m, true)} ({govCounts[m]})
                </button>
              ))}
            </div>
          </div>

          <div className="directory-controls">
            <div className="subregion-tabs" role="tablist" aria-label="Filter by UN sub-region">
              <button
                type="button"
                role="tab"
                aria-selected={subregion === 'ALL'}
                className={`tab-btn ${subregion === 'ALL' ? 'active' : ''}`}
                onClick={() => setSubregion('ALL')}
              >
                {t('legend_all')} 48
              </button>
              {SUBREGIONS.map((sr) => (
                <button
                  key={sr}
                  type="button"
                  role="tab"
                  aria-selected={subregion === sr}
                  className={`tab-btn ${subregion === sr ? 'active' : ''}`}
                  onClick={() => setSubregion(sr)}
                >
                  {formatSubregion(sr)} ({subCounts[sr]})
                </button>
              ))}
            </div>

            <div className="search-input-wrap">
              <Search size={14} aria-hidden="true" style={{ opacity: 0.6 }} />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('dir_search_ph')}
                aria-label={t('nav_search')}
              />
            </div>
          </div>

          <div className="hairline-directory">
            {filtered.map((c) => (
              <CountryCard key={c.iso2} country={c} />
            ))}
          </div>

          {filtered.length === 0 && (
            <div style={{ padding: '48px 20px', textAlign: 'center', color: 'var(--text-muted)' }}>
              {t('dir_empty')}{' '}
              <button
                type="button"
                onClick={() => {
                  setSubregion('ALL')
                  setModelFilter('ALL')
                  setQuery('')
                }}
                style={{ border: 'none', background: 'none', color: 'var(--country-primary)', textDecoration: 'underline', cursor: 'pointer' }}
              >
                {t('dir_reset')}
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
