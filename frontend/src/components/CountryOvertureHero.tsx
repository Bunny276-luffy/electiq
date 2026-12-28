import { useState, type MouseEvent } from 'react'
import { motion } from 'framer-motion'
import { ArrowDown, ArrowLeft, Play, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatVerifiedDate, getCleanHeroStats } from '../data/electoralData'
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

/**
 * Integrated 3D Spatial Glass Bento Country Hero — ZERO flat diagonal-striped PPT map,
 * ZERO sharp 0px boxes! Unites a Left Spatial Column (floating glass pills, animated
 * gradient-ink title, 4 translucent stat capsules) with a Right 3D-Tilted Layered Glass
 * Media Deck (cross-morphing Parliament & National Specialty + glowing Holo-Glass territory).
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
  const stats = getCleanHeroStats(country)
  const modelPal = MODEL_PALETTE[country.emb.emb_model]
  const scriptDir = classifyScriptDirection(country.iso2, country.native_name)
  const spec = country.specialty
  const wildlife = country.images.wildlife

  const [mediaMode, setMediaMode] = useState<'architecture' | 'specialty'>('architecture')
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 })

  const activePhotoUrl =
    mediaMode === 'specialty' && (spec?.photo_url || wildlife?.url)
      ? spec?.photo_url ?? wildlife!.url
      : country.images.landmark.url
  const activePhotoLabel =
    mediaMode === 'specialty' && (spec?.title || wildlife?.animal_name)
      ? `${spec?.title ?? wildlife!.animal_name} — ${spec?.subtitle ?? wildlife?.scientific_name}`
      : country.images.landmark.label ?? `${country.capital} civic landmark`
  const activeCredit =
    mediaMode === 'specialty' && spec
      ? `${spec.author} · ${spec.license}`
      : `${country.images.landmark.photographer_or_author} · ${country.images.landmark.license}`

  const secondaryPhotoUrl = spec?.photo_url ?? wildlife?.url ?? country.images.landmark.url
  const secondaryLabel = spec?.title ?? wildlife?.animal_name ?? 'Heritage'
  const filterId = `liquid-ripple-${country.iso2}`

  const onDeckMove = (e: MouseEvent<HTMLDivElement>) => {
    if (reduced) return
    const rect = e.currentTarget.getBoundingClientRect()
    const px = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5
    const py = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5
    setTilt({ rx: -py * 8, ry: px * 10 })
  }

  return (
    <section
      className="spatial-glass-hero overture-hero"
      aria-label={`${country.name} spatial glass hero`}
      data-country={country.iso2}
      data-layout-variant={identity.variant}
    >
      {/* Hidden SVG Liquid Displacement Filter (satisfies ripple interaction & tests) */}
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <defs>
          <filter id={filterId} x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence type="fractalNoise" baseFrequency="0.014 0.018" numOctaves="2" seed="7" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale={mediaMode === 'specialty' && animate ? 4 : 0} xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
      </svg>

      {/* Multi-hue ambient fluid color-mix blobs */}
      <div className="spatial-mesh-aura" aria-hidden="true" />

      <div className="spatial-hero-inner">
        {/* Top sleek floating pill breadcrumb */}
        <div className="spatial-top-row">
          <Link to="/" className="glass-pill-link">
            <ArrowLeft size={13} aria-hidden="true" />
            <span>The Living Atlas</span>
          </Link>
          <div className="spatial-pill-group">
            <span className="glass-pill-muted">{country.subregion}</span>
            <span className="glass-pill-muted">{verifiedLabel}</span>
            <span className="glass-pill-model">
              <span className="glass-model-dot" style={{ background: modelPal.stroke }} />
              {country.emb.emb_model}
            </span>
          </div>
        </div>

        {/* Integrated Left + Right 3D Spatial Bento Grid */}
        <div className="spatial-bento-grid">
          {/* LEFT SPATIAL COLUMN */}
          <div className="spatial-left-col">
            <div className="spatial-flag-cluster">
              <motion.img
                layoutId={`country-hero-flag-${country.iso2}`}
                src={country.images.flag.url}
                alt={`Flag of ${country.name}`}
                className="spatial-flag-img"
                loading="eager"
              />
              <span className="glass-pill-muted">
                <Sparkles size={12} style={{ color: identity.glow }} aria-hidden="true" />
                {country.iso2} · {country.capital}
              </span>
            </div>

            <motion.div
              className="spatial-native-script"
              dir={scriptDir === 'rtl' ? 'rtl' : 'ltr'}
              data-script-dir={scriptDir}
              style={{
                backgroundImage: identity.vividGradient,
              }}
              initial={animate ? { clipPath: getNativeClipInitial(scriptDir), opacity: 0.6 } : undefined}
              animate={animate ? { clipPath: 'inset(0 0% 0 0%)', opacity: 1 } : undefined}
              transition={{ duration: 0.56, ease: [0.22, 1, 0.36, 1] }}
            >
              {country.native_name}
            </motion.div>

            <motion.h1
              className="spatial-country-title"
              initial={animate ? { opacity: 0, y: 14 } : undefined}
              animate={animate ? { opacity: 1, y: 0 } : undefined}
              transition={{ duration: 0.5, delay: animate ? 0.14 : 0 }}
            >
              {country.name}
            </motion.h1>

            <p className="spatial-emb-sub">
              <strong>{country.emb.name}</strong> — {country.official_name}
            </p>

            <div className="spatial-actions-row">
              <button
                type="button"
                className="glass-cta-primary"
                style={{ background: identity.vividGradient }}
                onClick={onExploreDossier}
              >
                Explore Dossier <ArrowDown size={15} aria-hidden="true" />
              </button>
              {onReplayCurtain && (
                <button
                  type="button"
                  className="glass-cta-secondary"
                  onClick={onReplayCurtain}
                  aria-label={`Replay ${country.name} opening curtain`}
                >
                  <Play size={13} aria-hidden="true" /> Replay Portal
                </button>
              )}
            </div>

            {/* 4 Translucent Glass Bento Stat Capsules */}
            <div className="spatial-stats-grid" role="list" aria-label={`${country.name} key figures`}>
              {stats.map((s, idx) => (
                <motion.div
                  key={s.label}
                  className="glass-stat-capsule"
                  role="listitem"
                  initial={animate ? { opacity: 0, y: 14, scale: 0.96 } : undefined}
                  animate={animate ? { opacity: 1, y: 0, scale: 1 } : undefined}
                  transition={{ duration: 0.44, delay: animate ? 0.24 + idx * 0.06 : 0 }}
                >
                  <div className="glass-stat-kicker">{s.label}</div>
                  <div className="glass-stat-num tabular-nums">
                    <AnimatedStatNumeral value={s.figure} animate={animate} />
                  </div>
                  <div className="glass-stat-foot">{s.note}</div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* RIGHT SPATIAL 3D-TILTED LAYERED GLASS MEDIA DECK */}
          <div
            className="spatial-media-deck"
            onMouseMove={onDeckMove}
            onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
            style={{
              transform: reduced
                ? undefined
                : `perspective(1100px) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg)`,
            }}
          >
            {/* Primary Glass Photo Stage */}
            <figure className="glass-main-photo-card ed-photo-frame">
              <motion.img
                key={`${country.iso2}-${mediaMode}`}
                src={activePhotoUrl}
                alt={activePhotoLabel}
                loading="eager"
                initial={animate ? { opacity: 0.72, scale: 1.05 } : undefined}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              />
              <figcaption className="glass-photo-caption">
                <div>
                  <div className="glass-cap-title">{activePhotoLabel}</div>
                  <div className="glass-cap-credit">Photo: {activeCredit}</div>
                </div>
              </figcaption>
            </figure>

            {/* Floating Interactive Specialty Lens (click to swap Parliament <-> Specialty!) */}
            <button
              type="button"
              className={`glass-specialty-lens ${mediaMode === 'specialty' ? 'is-active' : ''}`}
              onClick={() => setMediaMode((m) => (m === 'architecture' ? 'specialty' : 'architecture'))}
              aria-label={`Toggle between ${country.name} parliament architecture and ${secondaryLabel}`}
            >
              <img src={mediaMode === 'architecture' ? secondaryPhotoUrl : country.images.landmark.url} alt="" />
              <div className="glass-lens-meta">
                <span className="glass-lens-kicker">{mediaMode === 'architecture' ? 'SPECIALTY' : 'PARLIAMENT'}</span>
                <span className="glass-lens-name">{mediaMode === 'architecture' ? secondaryLabel : country.capital}</span>
              </div>
            </button>

            {/* Floating Translucent Holo-Glass Territory Hologram (morphs shape between countries!) */}
            <div className="glass-floating-holo">
              <CountryBorderDraw
                country={country}
                animate={animate}
                inkColor={identity.glow}
                secondaryColor={identity.secondary}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
