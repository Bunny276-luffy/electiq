import { useState } from 'react'
import { motion } from 'framer-motion'
import type { CountryRecord } from '../../types/electiq'
import type { CountryTechManifest } from '../../data/asia48TechManifest'
import { getCountryPortal } from '../../data/countryCulturalPortals48'
import { getCountryPhotoPool, getCountryVideoClipUrl } from '../../components/countries/countryMediaResolver'
import { KineticDisplayTitle, KineticEditorialProse } from '../../components/KineticTypography'
import { useMotion } from '../../context/MotionContext'

export interface Stage01Props {
  country: CountryRecord
  manifest: CountryTechManifest
  archetype: string
}

/**
 * Stage 01 — Opening Sanctuary Gate (100vw × 100vh)
 * Full-bleed hero + ambient <video> (where available) + button-free
 * delicate animated scroll-line whisper (100% scroll/slide driven!).
 */
export function Stage01OpeningGate({ country, manifest, archetype }: Stage01Props) {
  const { reduced } = useMotion()
  const portal = getCountryPortal(country.iso2)
  const pool = getCountryPhotoPool(country)
  const heroPhoto = pool[portal.heroMedia.imageKey] ?? pool.SP ?? pool.LM
  const videoUrl = getCountryVideoClipUrl(country.iso2)
  const [tilt, setTilt] = useState({ x: 0, y: 0 })

  const handleMove = (e: React.MouseEvent<HTMLElement>) => {
    if (reduced) return
    const r = e.currentTarget.getBoundingClientRect()
    setTilt({
      x: ((e.clientX - r.left) / r.width - 0.5) * 8,
      y: ((e.clientY - r.top) / r.height - 0.5) * 6,
    })
  }

  return (
    <section
      className={`as-stage as-stage-01 as-arch-${archetype}`}
      data-stage="1"
      onMouseMove={handleMove}
      onMouseLeave={() => setTilt({ x: 0, y: 0 })}
    >
      <div className="as-s1-media" aria-hidden="true">
        <img
          src={heroPhoto.url}
          alt={portal.heroMedia.imageTitle}
          className={`as-s1-photo ${!reduced ? 'is-ken-burns' : ''}`}
          loading="eager"
          decoding="sync"
          style={{
            transform: reduced ? 'none' : `scale(1.05) translate3d(${-tilt.x * 0.5}px, ${-tilt.y * 0.5}px, 0)`,
          }}
        />
        {videoUrl && !reduced && (
          <video
            src={videoUrl}
            poster={heroPhoto.url}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            className="as-s1-video"
            data-ambient-video={country.iso2}
          />
        )}
        <div
          className="as-s1-scrim"
          style={{
            background:
              manifest.surfaceMode === 'light'
                ? `linear-gradient(108deg, color-mix(in srgb, ${manifest.bgHex} 92%, transparent) 0%, color-mix(in srgb, ${manifest.bgHex} 66%, transparent) 46%, color-mix(in srgb, ${manifest.bgHex} 18%, transparent) 100%)`
                : `linear-gradient(108deg, color-mix(in srgb, ${manifest.bgHex} 92%, transparent) 0%, color-mix(in srgb, ${manifest.bgHex} 62%, transparent) 46%, color-mix(in srgb, ${manifest.bgHex} 20%, transparent) 100%)`,
          }}
        />
      </div>

      <motion.div
        className="as-s1-crest"
        aria-hidden="true"
        animate={reduced ? undefined : { rotate: manifest.order % 2 === 0 ? 360 : -360 }}
        transition={reduced ? undefined : { duration: 100, repeat: Infinity, ease: 'linear' }}
      >
        <svg viewBox="0 0 260 260" className="as-s1-crest-svg">
          <circle cx="130" cy="130" r="118" fill="none" stroke={manifest.accentHex} strokeWidth="0.9" strokeOpacity="0.38" strokeDasharray="3 9" />
          <circle cx="130" cy="130" r="84" fill="none" stroke={manifest.secondaryHex} strokeWidth="0.7" strokeOpacity="0.28" />
          {Array.from({ length: 6 + (manifest.order % 7) }).map((_, i, arr) => {
            const ang = (i * 360) / arr.length
            return (
              <path
                key={i}
                d="M130 24 L144 108 L130 130 L116 108 Z"
                fill="none"
                stroke={i % 2 === 0 ? manifest.accentHex : manifest.secondaryHex}
                strokeWidth="0.85"
                strokeOpacity="0.36"
                transform={`rotate(${ang} 130 130)`}
              />
            )
          })}
          <circle cx="130" cy="130" r="7" fill={manifest.accentHex} fillOpacity="0.45" />
        </svg>
      </motion.div>

      <div className="as-s1-content">
        <div className="as-s1-eyebrow">
          <img src={country.images.flag.url} alt={`Flag of ${country.name}`} className="as-flag" />
          <span className="as-kicker">{manifest.subregion} · {portal.capital}</span>
        </div>

        <KineticDisplayTitle as="h1" immediate className="as-s1-title">
          {country.name}
        </KineticDisplayTitle>

        <div className="as-s1-native notranslate" translate="no" style={{ color: manifest.accentHex }}>
          {manifest.nativeName}
        </div>

        <KineticEditorialProse as="p" className="as-s1-tagline" delay={0.1}>
          {portal.tagline}
        </KineticEditorialProse>

        {/* Delicate button-free animated scroll-line whisper */}
        <div className="as-scroll-whisper" aria-hidden="true">
          <span className="as-whisper-line">
            <span className="as-whisper-pulse" style={{ background: manifest.accentHex }} />
          </span>
          <span className="as-whisper-label">Scroll or slide</span>
        </div>
      </div>

      <div className="as-stage-caption">
        <span>{portal.heroMedia.imageTitle}</span>
      </div>
    </section>
  )
}
