import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { ArrowDown, ArrowLeft, Play } from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  formatVerifiedDate,
  getCleanHeroStats,
} from '../data/electoralData'
import { MODEL_PALETTE } from '../data/asiaGeoData'
import { getCountryIdentity } from '../data/countryIdentity'
import { useMotion } from '../context/MotionContext'
import { useAnimatedNumber } from '../hooks/useAnimatedNumber'
import { CountryBorderDraw } from './CountryBorderDraw'
import { classifyScriptDirection } from '../utils/pathMorph'
import type { CountryRecord } from '../types/electiq'

interface CountryOvertureHeroProps {
  country: CountryRecord
  skipEntrance?: boolean
  onExploreDossier: () => void
  onReplayCurtain?: () => void
}

function FaunaCrestPill({ country }: { country: CountryRecord }) {
  const w = country.images.wildlife
  if (!w) return null
  return (
    <div className="hero-fauna-crest" aria-label={`National wildlife emblem: ${w.animal_name}`}>
      <img src={w.url} alt={w.animal_name} loading="eager" />
      <div>
        <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#FFFFFF', lineHeight: 1.15 }}>
          {w.animal_name}
        </div>
        <div style={{ fontSize: '0.75rem', fontStyle: 'italic', color: 'rgba(255,255,255,0.75)', lineHeight: 1.15 }}>
          {w.scientific_name}
        </div>
      </div>
    </div>
  )
}

function getNativeClipInitial(dir: 'ltr' | 'rtl' | 'vertical'): string {
  if (dir === 'rtl') return 'inset(0 0 0 100%)'
  if (dir === 'vertical') return 'inset(0 0 100% 0)'
  return 'inset(0 100% 0 0)'
}

function AnimatedStatNumeral({ value, animate }: { value: string; animate: boolean }) {
  const numeric = /^\d+$/.test(value) ? parseInt(value, 10) : null
  const counted = useAnimatedNumber(numeric ?? 0, animate ? 720 : 0)
  return <>{numeric !== null && animate ? counted : value}</>
}

function EditorialPhotoPlate({
  country,
  aspect = '16 / 10',
  animate,
}: {
  country: CountryRecord
  aspect?: string
  animate: boolean
}) {
  const frameRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: frameRef,
    offset: ['start end', 'end start'],
  })
  const parallaxY = useTransform(scrollYProgress, [0, 1], animate ? ['-4%', '4%'] : ['0%', '0%'])

  return (
    <figure className="ed-photo-plate vivid-photo-plate">
      <div ref={frameRef} className="ed-photo-frame vivid-photo-frame" style={{ aspectRatio: aspect }}>
        <motion.img
          key={`plate-${country.iso2}`}
          src={country.images.landmark.url}
          alt={country.images.landmark.label ?? `${country.name} civic landmark`}
          loading="eager"
          style={{ y: parallaxY, scale: animate ? 1.08 : 1 }}
          initial={animate ? { opacity: 0.78 } : undefined}
          animate={animate ? { opacity: 1 } : undefined}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
      <figcaption className="ed-photo-caption vivid-photo-caption">
        <span style={{ fontWeight: 600, color: '#ffffff' }}>
          {country.images.landmark.label ?? `${country.capital} civic landmark`}
        </span>
        <span>
          Photo: {country.images.landmark.photographer_or_author} · {country.images.landmark.license} ·{' '}
          <a
            href={country.images.landmark.commons_page_url}
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: '#fde68a', textDecoration: 'underline', textUnderlineOffset: 3 }}
          >
            Wikimedia Commons
          </a>
        </span>
      </figcaption>
    </figure>
  )
}

function HairlineStatStrip({ country, animate }: { country: CountryRecord; animate: boolean }) {
  const stats = getCleanHeroStats(country)
  return (
    <div className="ed-stat-strip vivid-stat-strip" role="list" aria-label={`${country.name} key figures`}>
      {stats.map((s, idx) => (
        <motion.div
          key={s.label}
          className="ed-stat-col vivid-stat-col"
          role="listitem"
          initial={animate ? { opacity: 0, y: 14 } : undefined}
          animate={animate ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: 0.45, delay: animate ? 0.28 + idx * 0.06 : 0 }}
        >
          <div className="ed-stat-label vivid-stat-label">{s.label}</div>
          <div className="ed-stat-figure vivid-stat-figure tabular-nums">
            <AnimatedStatNumeral value={s.figure} animate={animate} />
          </div>
          <div className="ed-stat-note vivid-stat-note">{s.note}</div>
        </motion.div>
      ))}
    </div>
  )
}

function MastheadEyebrow({ country, verifiedLabel }: { country: CountryRecord; verifiedLabel: string }) {
  const modelPal = MODEL_PALETTE[country.emb.emb_model]
  return (
    <div className="ed-masthead-meta vivid-masthead-meta">
      <Link to="/" className="ed-back-link vivid-back-link">
        <ArrowLeft size={13} aria-hidden="true" />
        <span>The Living Atlas</span>
      </Link>
      <span className="ed-meta-sep" aria-hidden="true">/</span>
      <span className="ed-meta-item">{country.subregion}</span>
      <span className="ed-meta-sep" aria-hidden="true">/</span>
      <span className="ed-meta-item">{verifiedLabel}</span>
      <span className="ed-meta-model vivid-meta-model">
        <span className="ed-square-dot" style={{ background: modelPal.stroke }} aria-hidden="true" />
        {country.emb.emb_model}
      </span>
    </div>
  )
}

/**
 * Vivid Country-Colored Hero World — ZERO pale beige, ZERO muddy dark fog over photos,
 * crisp 100% uncovered Parliament photographs with scroll parallax, vibrant spot-ink
 * country gradient backdrop, directional LTR/RTL/Vertical script-first kinetic reveals,
 * engraved cartographic map plate, and smooth count-up numerals.
 */
export function CountryOvertureHero({
  country,
  skipEntrance = false,
  onExploreDossier,
  onReplayCurtain,
}: CountryOvertureHeroProps) {
  const { reduced } = useMotion()
  const animate = !reduced && !skipEntrance
  const identity = getCountryIdentity(country)
  const verifiedLabel = formatVerifiedDate()
  const scriptDir = classifyScriptDirection(country.iso2, country.native_name)
  const nativeInitialClip = getNativeClipInitial(scriptDir)
  const nativeAnim = animate
    ? {
        initial: { clipPath: nativeInitialClip, opacity: 0.65 },
        animate: { clipPath: 'inset(0 0% 0 0%)', opacity: 1 },
        transition: { duration: 0.56, ease: [0.22, 1, 0.36, 1] as const },
      }
    : {}

  const ctaStyle = {
    background: '#FFFFFF',
    color: '#0F172A',
    borderColor: '#FFFFFF',
  }

  return (
    <section
      className={`ed-hero vivid-hero ed-hero-${identity.variant} overture-hero`}
      aria-label={`${country.name} editorial dossier header`}
      data-country={country.iso2}
      data-layout-variant={identity.variant}
      style={{ background: identity.heroBg }}
    >
      {/* Animated subtle architectural ribbon motion across top edge */}
      <div
        className={`vivid-top-band ${reduced ? '' : 'is-animated'}`}
        style={{ background: identity.vividGradient }}
        aria-hidden="true"
      />

      {/* Crisp moving geometric hairline watermark (GPU transform only, zero bokeh!) */}
      <svg
        className={`vivid-hero-geo ${reduced ? '' : 'is-drifting'}`}
        viewBox="0 0 600 600"
        aria-hidden="true"
      >
        <g fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="1">
          <circle cx="300" cy="300" r="240" strokeDasharray="6 10" />
          <circle cx="300" cy="300" r="180" />
          <rect x="140" y="140" width="320" height="320" transform="rotate(45 300 300)" />
        </g>
      </svg>

      <div className="ed-hero-inner">
        <MastheadEyebrow country={country} verifiedLabel={verifiedLabel} />

        {/* ========== VARIANT A: MONUMENTAL SPLIT (IN, ID, PK, MY, PH, BD) ========== */}
        {identity.variant === 'monumental_split' && (
          <>
            <div className="ed-split-grid">
              <div className="ed-split-left">
                <div className="ed-flag-row">
                  <motion.img
                    layoutId={`country-hero-flag-${country.iso2}`}
                    src={country.images.flag.url}
                    alt={`Flag of ${country.name}`}
                    className="ed-flag-img vivid-flag-img"
                    loading="eager"
                  />
                  <span className="ed-iso-tag vivid-iso-tag">{country.iso2} · {country.capital}</span>
                </div>

                <motion.div
                  className="ed-native vivid-native"
                  dir={scriptDir === 'rtl' ? 'rtl' : 'ltr'}
                  data-script-dir={scriptDir}
                  style={{ color: identity.glow }}
                  {...nativeAnim}
                >
                  {country.native_name}
                </motion.div>
                <motion.h1
                  className="ed-title vivid-title"
                  initial={animate ? { opacity: 0, y: 14 } : undefined}
                  animate={animate ? { opacity: 1, y: 0 } : undefined}
                  transition={{ duration: 0.48, delay: animate ? 0.16 : 0 }}
                >
                  {country.name}
                </motion.h1>

                <p className="ed-emb-lede vivid-emb-lede">
                  <strong>{country.emb.name}</strong> — {country.official_name}
                </p>

                <div className="ed-cta-row" style={{ flexWrap: 'wrap', alignItems: 'center' }}>
                  <button
                    type="button"
                    className="btn ed-btn-spot vivid-cta-btn"
                    style={ctaStyle}
                    onClick={onExploreDossier}
                  >
                    Read Dossier <ArrowDown size={14} aria-hidden="true" />
                  </button>
                  {onReplayCurtain && (
                    <button
                      type="button"
                      className="btn vivid-replay-btn"
                      onClick={onReplayCurtain}
                      aria-label={`Replay ${country.name} opening curtain`}
                    >
                      <Play size={12} aria-hidden="true" /> Replay Curtain
                    </button>
                  )}
                  <FaunaCrestPill country={country} />
                </div>

                <div className="ed-split-map-slot vivid-map-slot">
                  <CountryBorderDraw country={country} animate={animate} inkColor="#FFFFFF" size="plate" />
                </div>
              </div>

              <div className="ed-split-right">
                <EditorialPhotoPlate country={country} aspect="4 / 3" animate={animate} />
              </div>
            </div>

            <HairlineStatStrip country={country} animate={animate} />
          </>
        )}

        {/* ========== VARIANT B: CINEMA PANORAMA (JP, KR, MN, TH, NP) ========== */}
        {identity.variant === 'cinema_panorama' && (
          <>
            <div className="ed-panorama-masthead">
              <motion.div
                className="ed-tategaki vivid-tategaki"
                data-script-dir={scriptDir}
                style={{ color: '#FFFFFF', borderColor: identity.glow }}
                aria-hidden="true"
                {...(animate
                  ? {
                      initial: { clipPath: 'inset(0 0 100% 0)', opacity: 0.65 },
                      animate: { clipPath: 'inset(0 0 0% 0)', opacity: 1 },
                      transition: { duration: 0.62, ease: [0.22, 1, 0.36, 1] },
                    }
                  : {})}
              >
                {country.native_name}
              </motion.div>

              <div className="ed-panorama-title-col">
                <div className="ed-flag-row">
                  <motion.img
                    layoutId={`country-hero-flag-${country.iso2}`}
                    src={country.images.flag.url}
                    alt={`Flag of ${country.name}`}
                    className="ed-flag-img vivid-flag-img"
                    loading="eager"
                  />
                  <span className="ed-iso-tag vivid-iso-tag">{country.iso2} · {country.capital}</span>
                </div>

                <motion.h1
                  className="ed-title ed-title-xl vivid-title"
                  initial={animate ? { opacity: 0, y: 14 } : undefined}
                  animate={animate ? { opacity: 1, y: 0 } : undefined}
                  transition={{ duration: 0.48 }}
                >
                  {country.name}
                </motion.h1>
                <p className="ed-emb-lede vivid-emb-lede">
                  <strong>{country.emb.name}</strong> — {country.official_name}
                </p>

                <div className="ed-cta-row" style={{ flexWrap: 'wrap', alignItems: 'center' }}>
                  <button
                    type="button"
                    className="btn ed-btn-spot vivid-cta-btn"
                    style={ctaStyle}
                    onClick={onExploreDossier}
                  >
                    Read Dossier <ArrowDown size={14} aria-hidden="true" />
                  </button>
                  {onReplayCurtain && (
                    <button
                      type="button"
                      className="btn vivid-replay-btn"
                      onClick={onReplayCurtain}
                      aria-label={`Replay ${country.name} opening curtain`}
                    >
                      <Play size={12} aria-hidden="true" /> Replay Curtain
                    </button>
                  )}
                  <FaunaCrestPill country={country} />
                </div>
              </div>

              <div className="ed-panorama-map-col vivid-map-slot">
                <CountryBorderDraw country={country} animate={animate} inkColor="#FFFFFF" size="plate" />
              </div>
            </div>

            <div className="ed-panorama-photo-wrap vivid-photo-wrap">
              <EditorialPhotoPlate country={country} aspect="21 / 8.5" animate={animate} />
            </div>

            <HairlineStatStrip country={country} animate={animate} />
          </>
        )}

        {/* ========== VARIANT C: ASYMMETRIC SWISS GRID (KZ, UZ, VN, SG, LK, TR, IL, BT) ========== */}
        {identity.variant === 'asymmetric_bento' && (
          <>
            <div className="ed-swiss-top">
              <div className="ed-swiss-title-cell vivid-swiss-cell">
                <div className="ed-flag-row">
                  <motion.img
                    layoutId={`country-hero-flag-${country.iso2}`}
                    src={country.images.flag.url}
                    alt={`Flag of ${country.name}`}
                    className="ed-flag-img vivid-flag-img"
                    loading="eager"
                  />
                  <span className="ed-iso-tag vivid-iso-tag">{country.iso2} · {country.capital}</span>
                </div>
                <motion.div
                  className="ed-native vivid-native"
                  dir={scriptDir === 'rtl' ? 'rtl' : 'ltr'}
                  data-script-dir={scriptDir}
                  style={{ color: '#FDE68A' }}
                  {...nativeAnim}
                >
                  {country.native_name}
                </motion.div>
                <motion.h1
                  className="ed-title vivid-title"
                  initial={animate ? { opacity: 0, y: 12 } : undefined}
                  animate={animate ? { opacity: 1, y: 0 } : undefined}
                  transition={{ delay: animate ? 0.16 : 0 }}
                >
                  {country.name}
                </motion.h1>
                <p className="ed-emb-lede vivid-emb-lede">
                  <strong>{country.emb.name}</strong>
                </p>
                <div className="ed-cta-row" style={{ flexWrap: 'wrap', alignItems: 'center' }}>
                  <button
                    type="button"
                    className="btn ed-btn-spot vivid-cta-btn"
                    style={ctaStyle}
                    onClick={onExploreDossier}
                  >
                    Read Dossier <ArrowDown size={14} aria-hidden="true" />
                  </button>
                  {onReplayCurtain && (
                    <button
                      type="button"
                      className="btn vivid-replay-btn"
                      onClick={onReplayCurtain}
                      aria-label={`Replay ${country.name} opening curtain`}
                    >
                      <Play size={12} aria-hidden="true" /> Replay Curtain
                    </button>
                  )}
                  <FaunaCrestPill country={country} />
                </div>
              </div>

              <div className="ed-swiss-photo-cell vivid-swiss-cell">
                <EditorialPhotoPlate country={country} aspect="16 / 10" animate={animate} />
              </div>

              <div className="ed-swiss-map-cell vivid-map-slot">
                <CountryBorderDraw country={country} animate={animate} inkColor="#FFFFFF" size="plate" />
              </div>
            </div>

            <HairlineStatStrip country={country} animate={animate} />
          </>
        )}

        {/* ========== VARIANT D: ARCHIVAL DIPTYCH (AE, SA, QA, OM, KW, BN, JO, CN) ========== */}
        {identity.variant === 'ceremonial_diptych' && (
          <>
            <div className="ed-archival-header vivid-archival-header" style={{ borderColor: 'rgba(255,255,255,0.28)' }}>
              <div className="ed-flag-row" style={{ justifyContent: 'center' }}>
                <motion.img
                  layoutId={`country-hero-flag-${country.iso2}`}
                  src={country.images.flag.url}
                  alt={`Flag of ${country.name}`}
                  className="ed-flag-img vivid-flag-img"
                  loading="eager"
                />
                <span className="ed-iso-tag vivid-iso-tag">{country.iso2} · {country.subregion} · {country.capital}</span>
              </div>

              <motion.div
                className="ed-native vivid-native"
                dir={scriptDir === 'rtl' ? 'rtl' : 'ltr'}
                data-script-dir={scriptDir}
                style={{ color: '#A7F3D0', textAlign: 'center', marginTop: 10 }}
                {...nativeAnim}
              >
                {country.native_name}
              </motion.div>
              <motion.h1
                className="ed-title ed-title-xl vivid-title"
                style={{ textAlign: 'center', marginTop: 6 }}
                initial={animate ? { opacity: 0, y: 12 } : undefined}
                animate={animate ? { opacity: 1, y: 0 } : undefined}
                transition={{ delay: animate ? 0.18 : 0 }}
              >
                {country.name}
              </motion.h1>
              <p className="ed-emb-lede vivid-emb-lede" style={{ textAlign: 'center', margin: '10px auto 0' }}>
                <strong>{country.emb.name}</strong> — {country.official_name}
              </p>
              <div className="ed-cta-row" style={{ justifyContent: 'center', marginTop: 16, flexWrap: 'wrap', alignItems: 'center' }}>
                <button
                  type="button"
                  className="btn ed-btn-spot vivid-cta-btn"
                  style={ctaStyle}
                  onClick={onExploreDossier}
                >
                  Read Dossier <ArrowDown size={14} aria-hidden="true" />
                </button>
                {onReplayCurtain && (
                  <button
                    type="button"
                    className="btn vivid-replay-btn"
                    onClick={onReplayCurtain}
                    aria-label={`Replay ${country.name} opening curtain`}
                  >
                    <Play size={12} aria-hidden="true" /> Replay Curtain
                  </button>
                )}
                <FaunaCrestPill country={country} />
              </div>
            </div>

            <div className="ed-diptych-plates">
              <div className="ed-diptych-photo vivid-swiss-cell">
                <EditorialPhotoPlate country={country} aspect="16 / 10" animate={animate} />
              </div>
              <div className="ed-diptych-map vivid-map-slot">
                <CountryBorderDraw country={country} animate={animate} inkColor="#FFFFFF" size="plate" />
              </div>
            </div>

            <HairlineStatStrip country={country} animate={animate} />
          </>
        )}
      </div>
    </section>
  )
}
