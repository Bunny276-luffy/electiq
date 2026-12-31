import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion'
import { ArrowDown, ArrowRight } from 'lucide-react'
import {
  GovernanceLegendBar,
  MobileTapPreviewSheet,
  useSharedAsiaAtlas,
} from '../components/UnifiedGlobeAtlas'
import { AsiaVectorMapSection } from '../components/AsiaVectorMapSection'
import { AsiaGlobe3D } from '../components/AsiaGlobe3D'
import { PryzmOpticalStage } from '../components/PryzmOpticalStage'
import { ArchitecturalAtlasExplorer } from '../components/ArchitecturalAtlasExplorer'
import { FlagMarqueeRibbon } from '../components/FlagMarqueeRibbon'
import { GlobalAtlasPreloader } from '../components/GlobalAtlasPreloader'
import { MediaSlotPlaceholder } from '../components/MediaSlotPlaceholder'
import { GLOBAL_AUDIO_META, formatDurationLabel } from '../data/countryAudioMeta'
import { GLOBAL_AUDIO_BADGE_LABEL, GLOBAL_AUDIO_SLOT_ID } from '../data/countrySkeletonSlots'
import { useMotion } from '../context/MotionContext'
import { useI18n } from '../i18n/I18nContext'

let hasShownPreloader = false

export function AsiaHubPage() {
  const { reduced } = useMotion()
  const { t } = useI18n()
  const atlas = useSharedAsiaAtlas()
  const heroRef = useRef<HTMLElement>(null)

  const [preloaderDone, setPreloaderDone] = useState(() => hasShownPreloader || reduced)

  const handleEnterAtlas = () => {
    hasShownPreloader = true
    setPreloaderDone(true)
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
      window.requestAnimationFrame(() => {
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
      })
      window.setTimeout(() => {
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
      }, 60)
    }
  }

  // Subtle parallax depth on scroll (NEVER hides headline behind globe!)
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  })
  const titleY = useTransform(scrollYProgress, [0, 1], ['0%', '-12%'])
  const globeScale = useTransform(scrollYProgress, [0, 1], [1, 1.07])

  return (
    <div className="ll-home-root">
      {/* Solid Opaque (#04060B, z-index 9999) Global 3.2s 0 -> 100 Scroll-Gated Preloader */}
      <AnimatePresence>
        {!preloaderDone && (
          <GlobalAtlasPreloader onEnter={handleEnterAtlas} />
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

        {/* Architectural Cartographic Depth: Celestial Meridian Rings, Coordinate Ticks & Starlight */}
        <div className="ll-hero-carto-bg" aria-hidden="true">
          <svg viewBox="0 0 1440 900" className="ll-hero-carto-svg" preserveAspectRatio="xMidYMid slice">
            <defs>
              <radialGradient id="llHeroAura" cx="68%" cy="46%" r="48%">
                <stop offset="0%" stopColor="rgba(224,191,120,0.12)" />
                <stop offset="45%" stopColor="rgba(59,130,246,0.06)" />
                <stop offset="100%" stopColor="rgba(4,6,11,0)" />
              </radialGradient>
              <linearGradient id="llHorizonLink" x1="8%" y1="50%" x2="88%" y2="50%">
                <stop offset="0%" stopColor="rgba(224,191,120,0)" />
                <stop offset="36%" stopColor="rgba(224,191,120,0.22)" />
                <stop offset="68%" stopColor="rgba(224,191,120,0.12)" />
                <stop offset="100%" stopColor="rgba(224,191,120,0)" />
              </linearGradient>
            </defs>
            <rect width="1440" height="900" fill="url(#llHeroAura)" />
            {/* Concentric celestial astrolabe & meridian rings anchored behind Earth */}
            <circle cx="965" cy="415" r="310" fill="none" stroke="rgba(224,191,120,0.14)" strokeWidth="0.8" />
            <circle cx="965" cy="415" r="368" fill="none" stroke="rgba(224,191,120,0.09)" strokeWidth="0.7" strokeDasharray="3 9" />
            <circle cx="965" cy="415" r="442" fill="none" stroke="rgba(148,184,235,0.07)" strokeWidth="0.7" />
            <ellipse cx="965" cy="415" rx="520" ry="188" fill="none" stroke="rgba(224,191,120,0.08)" strokeWidth="0.7" transform="rotate(-14 965 415)" />
            {/* Subtle connecting meridian hairline bridging masthead to Earth */}
            <line x1="70" y1="415" x2="1370" y2="415" stroke="url(#llHorizonLink)" strokeWidth="0.8" />
            {/* Coordinate tick marks */}
            {Array.from({ length: 24 }).map((_, i) => {
              const ang = (i * 15 * Math.PI) / 180
              const x1 = 965 + Math.cos(ang) * 358
              const y1 = 415 + Math.sin(ang) * 358
              const x2 = 965 + Math.cos(ang) * (i % 3 === 0 ? 378 : 370)
              const y2 = 415 + Math.sin(ang) * (i % 3 === 0 ? 378 : 370)
              return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="rgba(224,191,120,0.2)" strokeWidth={i % 3 === 0 ? '1' : '0.6'} />
            })}
            {/* Fine deep-space starlight particles */}
            {[
              [92, 118, 1.3], [184, 240, 0.9], [268, 96, 1.1], [352, 690, 1.2], [440, 180, 0.85],
              [520, 740, 1.0], [608, 142, 1.4], [642, 588, 0.9], [760, 108, 1.0], [820, 790, 1.1],
              [1180, 128, 1.3], [1264, 224, 0.95], [1330, 610, 1.2], [1380, 340, 0.8], [148, 560, 1.0],
              [480, 310, 0.8], [1215, 720, 1.05], [705, 290, 0.85], [305, 790, 0.9], [1085, 92, 1.15],
            ].map(([cx, cy, r], idx) => (
              <circle key={idx} cx={cx} cy={cy} r={r} fill={idx % 3 === 0 ? '#f6e7c4' : '#cbdcf7'} opacity={idx % 2 === 0 ? '0.48' : '0.28'} />
            ))}
          </svg>
          <div className="ll-hero-coord-label ll-coord-nw">35°N · 105°E — ASIA MERIDIAN</div>
          <div className="ll-hero-coord-label ll-coord-sw">01°N – 55°N · 26°E – 145°E</div>
        </div>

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
            <div className="ll-global-audio-wrap">
              <MediaSlotPlaceholder
                slotId={GLOBAL_AUDIO_SLOT_ID}
                kind="audio"
                badgeLabel={GLOBAL_AUDIO_BADGE_LABEL}
                label={GLOBAL_AUDIO_META.title}
                meta={`${GLOBAL_AUDIO_META.instrument} · ${formatDurationLabel(GLOBAL_AUDIO_META.durationSec)}`}
                aspect="global-audio"
                compact
                className="ll-global-audio-slot"
              />
            </div>
          </motion.div>

          {/* RIGHT: Unobstructed Full-Scale 3D Globe & Morphing Constellation */}
          <motion.div
            className="ll-globe-stage"
            style={reduced ? undefined : { scale: globeScale }}
          >
            <AsiaGlobe3D
              minimalChrome
              hideHud
              activeModel={atlas.activeModel}
              activeRealm={atlas.activeRealm}
            />
            <div style={{ marginTop: 14, width: '100%', display: 'flex', justifyContent: 'center' }}>
              <GovernanceLegendBar
                activeModel={atlas.activeModel}
                setActiveModel={atlas.setActiveModel}
                activeRealm={atlas.activeRealm}
                setActiveRealm={atlas.setActiveRealm}
              />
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
          <a href="#directory" className="ll-cue-enter">
            48 Cultural Wonders →
          </a>
        </div>
      </section>

      {/* INTEGRATED 2-COLUMN INTERACTIVE 2D ASIA VECTOR MAP + DOCKED INSPECTOR */}
      <AsiaVectorMapSection {...atlas} />

      <MobileTapPreviewSheet
        tapPreview={atlas.tapPreview}
        onClose={() => atlas.onTapPreview(null)}
        onEnter={atlas.onEnterCountry}
      />

      {/* SLEEK 48-FLAG & SPECIALTY INFINITE RIBBON */}
      <FlagMarqueeRibbon />

      {/* UNIFIED SPATIAL ARCHITECTURAL + MINI-MAP ATLAS EXPLORER (replaces duplicate 48-text-card directory!) */}
      <ArchitecturalAtlasExplorer />
    </div>
  )
}
