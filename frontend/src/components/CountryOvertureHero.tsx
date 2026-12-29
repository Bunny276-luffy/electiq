import { useRef, useState } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { ArrowDown, Play } from 'lucide-react'
import { formatFoundedYear } from '../data/electoralData'
import { getCountryArt } from '../data/countryArtManifest'
import { useMotion } from '../context/MotionContext'
import { PryzmOpticalStage } from './PryzmOpticalStage'
import { classifyScriptDirection } from '../utils/pathMorph'
import type { CountryRecord } from '../types/electiq'

interface CountryOvertureHeroProps {
  country: CountryRecord
  skipEntrance?: boolean
  onExploreDossier: () => void
  onReplayCurtain?: () => void
}

function getNativeClipInitial(dir: 'ltr' | 'rtl' | 'vertical'): string {
  if (dir === 'rtl') return 'inset(0 0 0 100%)'
  if (dir === 'vertical') return 'inset(0 0 100% 0)'
  return 'inset(0 100% 0 0)'
}

/**
 * HuxleySaga.com × Pryzm.design Full-Bleed Act 01 World Entrance (100vw × 100vh).
 * ZERO dashboard boxes, ZERO 4 rounded stat cards, ZERO top pill cluster, ZERO boxed photo frame!
 */
export function CountryOvertureHero({
  country,
  skipEntrance = false,
  onExploreDossier,
  onReplayCurtain,
}: CountryOvertureHeroProps) {
  const { reduced } = useMotion()
  const animate = !reduced && !skipEntrance
  const art = getCountryArt(country)
  const scriptDir = classifyScriptDirection(country.iso2, country.native_name)
  const spec = country.specialty
  const wildlife = country.images.wildlife
  const heroRef = useRef<HTMLElement>(null)

  const [mediaMode, setMediaMode] = useState<'architecture' | 'specialty'>('architecture')

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  })
  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '16%'])
  const titleY = useTransform(scrollYProgress, [0, 1], ['0%', '-12%'])

  const activeUrl =
    mediaMode === 'specialty' && (spec?.photo_url || wildlife?.url)
      ? spec?.photo_url ?? wildlife!.url
      : country.images.landmark.url
  const activeCaption =
    mediaMode === 'specialty' && (spec?.title || wildlife?.animal_name)
      ? `${spec?.title ?? wildlife!.animal_name} · ${spec?.author ?? wildlife?.photographer_or_author ?? country.images.landmark.photographer_or_author}`
      : `${country.images.landmark.label ?? country.capital} · ${country.images.landmark.photographer_or_author}`
  const secondaryLabel = spec?.title ?? wildlife?.animal_name ?? 'Specialty'

  return (
    <section
      ref={heroRef}
      className="huxley-hero-film"
      aria-label={`${country.name} full-bleed world entrance`}
      data-country={country.iso2}
      data-topology={art.topologyId}
      data-shader-engine={art.shaderEngine}
    >
      {/* Real-time Pryzm WebGL GLSL Fluted-Glass Optical Stage (35mm grain + chromatic dispersion) */}
      <PryzmOpticalStage
        colorA={art.accentDark}
        colorB={art.secondaryHex}
        colorC={art.accentLight}
        fluteCount={36}
      />

      {/* Full-Bleed Luminous Architecture / National Specialty Layer */}
      <motion.div
        className="huxley-hero-photo-layer"
        style={reduced ? undefined : { y: bgY }}
      >
        <motion.img
          key={`${country.iso2}-${mediaMode}`}
          src={activeUrl}
          alt={activeCaption}
          className="huxley-hero-photo"
          loading="eager"
          initial={animate ? { opacity: 0.65, scale: 1.05 } : undefined}
          animate={reduced ? { opacity: 0.94, scale: 1 } : { opacity: 0.94, scale: [1, 1.045, 1] }}
          transition={
            reduced
              ? { duration: 0 }
              : { opacity: { duration: 0.7 }, scale: { duration: 24, repeat: Infinity, ease: 'easeInOut' } }
          }
        />
        {/* Targeted gradient only behind text zone and top/bottom 90px bars — leaves architecture vivid! */}
        <div className="huxley-hero-vignette" aria-hidden="true" />
      </motion.div>

      {/* Center Colossal Masked Title + Native Calligraphy (ZERO stat boxes, ZERO pill soup!) */}
      <motion.div
        className="huxley-hero-center"
        style={reduced ? undefined : { y: titleY }}
      >
        <div className="spatial-flag-cluster huxley-hero-flag">
          <motion.img
            layoutId={`country-hero-flag-${country.iso2}`}
            src={country.images.flag.url}
            alt={`Flag of ${country.name}`}
            loading="eager"
          />
        </div>

        <motion.div
          className="huxley-native-calligraphy"
          dir={scriptDir === 'rtl' ? 'rtl' : 'ltr'}
          style={{ color: art.accentDark }}
          initial={animate ? { clipPath: getNativeClipInitial(scriptDir), opacity: 0.5 } : undefined}
          animate={animate ? { clipPath: 'inset(0 0% 0 0%)', opacity: 1 } : undefined}
          transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
        >
          {country.native_name}
        </motion.div>

        <motion.h1
          className="huxley-colossal-title"
          style={{ fontFamily: art.displayFont }}
          initial={animate ? { opacity: 0, y: 36 } : undefined}
          animate={animate ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: 0.78, delay: animate ? 0.1 : 0, ease: [0.22, 1, 0.36, 1] }}
        >
          {country.name}
        </motion.h1>

        <motion.p
          className="huxley-commission-line"
          initial={animate ? { opacity: 0, y: 14 } : undefined}
          animate={animate ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: 0.65, delay: animate ? 0.25 : 0 }}
        >
          {country.emb.name} · Est. {formatFoundedYear(country.emb.founded_year)}
        </motion.p>
      </motion.div>

      {/* Clean 3-Column Bottom Edge Bar (zero caption collisions!) */}
      <div className="huxley-hero-footer">
        <div className="huxley-hero-credit-col">
          <span>{activeCaption}</span>
        </div>

        <button type="button" className="ll-scroll-cue huxley-hero-scroll-col" onClick={onExploreDossier}>
          <span>Scroll to Explore</span>
          <ArrowDown size={13} aria-hidden="true" />
        </button>

        <div className="huxley-hero-actions-col">
          {(spec?.photo_url || wildlife?.url) && (
            <button
              type="button"
              className={`huxley-ghost-link ${mediaMode === 'specialty' ? 'is-active' : ''}`}
              onClick={() => setMediaMode((m) => (m === 'architecture' ? 'specialty' : 'architecture'))}
              aria-label={`Toggle between ${country.name} parliament architecture and ${secondaryLabel}`}
            >
              {mediaMode === 'architecture' ? `View ${secondaryLabel} →` : 'View Architecture →'}
            </button>
          )}
          {onReplayCurtain && (
            <button
              type="button"
              className="huxley-ghost-link"
              onClick={onReplayCurtain}
              aria-label={`Replay ${country.name} opening curtain`}
            >
              <Play size={11} aria-hidden="true" /> Replay Intro
            </button>
          )}
        </div>
      </div>
    </section>
  )
}
