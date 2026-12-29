import { useRef, useState } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { ArrowDown, Play } from 'lucide-react'
import { formatFoundedYear } from '../data/electoralData'
import { getCountryArt } from '../data/countryArtManifest'
import { useMotion } from '../context/MotionContext'
import { useI18n } from '../i18n/I18nContext'
import { CountryLanguageBar } from './CountryLanguageBar'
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
 * Full-Bleed Act 01 World Entrance (100vw × 100vh).
 * Toggles cleanly between Civic/Parliamentary Seat and Cultural Heritage Monument.
 * ZERO animal/wildlife assets.
 */
export function CountryOvertureHero({
  country,
  skipEntrance = false,
  onExploreDossier,
  onReplayCurtain,
}: CountryOvertureHeroProps) {
  const { reduced } = useMotion()
  const { t, tCountry } = useI18n()
  const loc = tCountry(country)
  const animate = !reduced && !skipEntrance
  const art = getCountryArt(country)
  const scriptDir = classifyScriptDirection(country.iso2, country.native_name)
  const spec = country.specialty
  const heroRef = useRef<HTMLElement>(null)

  const [mediaMode, setMediaMode] = useState<'architecture' | 'heritage'>('architecture')

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  })
  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '16%'])
  const titleY = useTransform(scrollYProgress, [0, 1], ['0%', '-12%'])

  const activeUrl =
    mediaMode === 'heritage' && spec?.photo_url
      ? spec.photo_url
      : country.images.landmark.url
  const activeCaption =
    mediaMode === 'heritage' && spec?.title
      ? `${spec.title} · ${spec.author}`
      : `${country.images.landmark.label ?? country.capital} · ${country.images.landmark.photographer_or_author}`
  const secondaryLabel = spec?.title ?? 'Heritage Place'

  return (
    <section
      ref={heroRef}
      className="huxley-hero-film"
      aria-label={`${country.name} full-bleed world entrance`}
      data-country={country.iso2}
      data-topology={art.topologyId}
      data-shader-engine={art.shaderEngine}
    >
      <PryzmOpticalStage
        colorA={art.accentDark}
        colorB={art.secondaryHex}
        colorC={art.accentLight}
        fluteCount={36}
      />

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
          decoding="async"
          {...({ fetchpriority: 'high' } as Record<string, string>)}
          initial={animate ? { opacity: 0.65, scale: 1.05 } : undefined}
          animate={reduced ? { opacity: 0.94, scale: 1 } : { opacity: 0.94, scale: [1, 1.045, 1] }}
          transition={
            reduced
              ? { duration: 0 }
              : { opacity: { duration: 0.7 }, scale: { duration: 24, repeat: Infinity, ease: 'easeInOut' } }
          }
        />
        <div className="huxley-hero-vignette" aria-hidden="true" />
      </motion.div>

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
          {loc.name}
        </motion.h1>

        <motion.p
          className="huxley-commission-line"
          initial={animate ? { opacity: 0, y: 14 } : undefined}
          animate={animate ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: 0.65, delay: animate ? 0.25 : 0 }}
        >
          {loc.emb_name} · {t('est')} {formatFoundedYear(country.emb.founded_year)}
        </motion.p>

        <div className="huxley-hero-lang-wrap">
          <CountryLanguageBar iso2={country.iso2} countryName={loc.name} variant="hero" />
        </div>
      </motion.div>

      <div className="huxley-hero-footer">
        <div className="huxley-hero-credit-col">
          <span>{activeCaption}</span>
        </div>

        <button type="button" className="ll-scroll-cue huxley-hero-scroll-col" onClick={onExploreDossier}>
          <span>{t('scroll_explore')}</span>
          <ArrowDown size={13} aria-hidden="true" />
        </button>

        <div className="huxley-hero-actions-col">
          {spec?.photo_url && (
            <button
              type="button"
              className={`huxley-ghost-link ${mediaMode === 'heritage' ? 'is-active' : ''}`}
              onClick={() => setMediaMode((m) => (m === 'architecture' ? 'heritage' : 'architecture'))}
              aria-label={`Toggle between ${country.name} parliament architecture and ${secondaryLabel}`}
            >
              {mediaMode === 'architecture' ? `${secondaryLabel} →` : t('view_civic')}
            </button>
          )}
          {onReplayCurtain && (
            <button
              type="button"
              className="huxley-ghost-link"
              onClick={onReplayCurtain}
              aria-label={`Replay ${country.name} opening curtain`}
            >
              <Play size={11} aria-hidden="true" /> {t('replay_intro')}
            </button>
          )}
        </div>
      </div>
    </section>
  )
}
