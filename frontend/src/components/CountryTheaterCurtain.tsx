import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { getCountryIdentity } from '../data/countryIdentity'
import { useMotion } from '../context/MotionContext'
import type { CountryRecord } from '../types/electiq'

interface CountryTheaterCurtainProps {
  country: CountryRecord
  open: boolean
  /** Optional stage override for testing/screenshot capture: 'hold' | 'parting' | 'done' */
  forcedPhase?: 'hold' | 'parting'
  onComplete: () => void
}

/**
 * Full-Screen Dual-Wing National Animal Theatrical Curtain Opening.
 * Splits cleanly into left and right 3D perspective wings with a glowing
 * country-colored light seam to unveil the vivid Country Arena underneath.
 */
export function CountryTheaterCurtain({
  country,
  open,
  forcedPhase,
  onComplete,
}: CountryTheaterCurtainProps) {
  const { reduced } = useMotion()
  const [phase, setPhase] = useState<'hold' | 'parting'>(forcedPhase ?? 'hold')
  const identity = getCountryIdentity(country)
  const wildlife = country.images.wildlife
  const heroImg = wildlife?.url ?? country.images.landmark.url
  const animalLabel = wildlife?.animal_name ?? `${country.name} Civic Heritage`
  const sciLabel = wildlife?.scientific_name ?? country.official_name

  useEffect(() => {
    if (!open) return
    if (reduced) {
      onComplete()
      return
    }
    if (forcedPhase) {
      setPhase(forcedPhase)
      return
    }
    setPhase('hold')
    const tPart = window.setTimeout(() => setPhase('parting'), 950)
    const tDone = window.setTimeout(() => onComplete(), 1950)
    return () => {
      window.clearTimeout(tPart)
      window.clearTimeout(tDone)
    }
  }, [open, country.iso2, reduced, forcedPhase, onComplete])

  const isParting = phase === 'parting'

  return (
    <AnimatePresence>
      {open && !reduced && (
        <div
          className="theater-curtain-root"
          role="dialog"
          aria-modal="true"
          aria-label={`${country.name} national animal theatrical curtain — ${animalLabel}`}
          data-curtain-phase={phase}
          data-country={country.iso2}
        >
          {/* Left Theatrical Wing */}
          <motion.div
            className="theater-wing theater-wing-left"
            initial={{ x: '0%' }}
            animate={{ x: isParting ? '-102%' : '0%' }}
            exit={{ x: '-105%', opacity: 0 }}
            transition={{ duration: 0.92, ease: [0.76, 0, 0.24, 1] }}
          >
            <img
              src={heroImg}
              alt=""
              className="theater-wing-img"
              loading="eager"
              decoding="sync"
            />
            <div
              className="theater-wing-tint"
              style={{
                background: `linear-gradient(125deg, rgba(6,10,20,0.68) 0%, color-mix(in srgb, ${identity.glow} 22%, rgba(6,10,20,0.42)) 100%)`,
              }}
            />
          </motion.div>

          {/* Right Theatrical Wing */}
          <motion.div
            className="theater-wing theater-wing-right"
            initial={{ x: '0%' }}
            animate={{ x: isParting ? '102%' : '0%' }}
            exit={{ x: '105%', opacity: 0 }}
            transition={{ duration: 0.92, ease: [0.76, 0, 0.24, 1] }}
          >
            <img
              src={heroImg}
              alt=""
              className="theater-wing-img"
              loading="eager"
              decoding="sync"
            />
            <div
              className="theater-wing-tint"
              style={{
                background: `linear-gradient(235deg, rgba(6,10,20,0.68) 0%, color-mix(in srgb, ${identity.secondary} 22%, rgba(6,10,20,0.42)) 100%)`,
              }}
            />
          </motion.div>

          {/* Glowing Country-Colored Center Seam Beam */}
          <motion.div
            className="theater-center-seam"
            style={{
              background: identity.vividGradient,
              boxShadow: `0 0 36px ${identity.glow}, 0 0 80px ${identity.secondary}`,
            }}
            initial={{ scaleY: 0, opacity: 1 }}
            animate={{ scaleY: 1, opacity: isParting ? 0 : 1 }}
            transition={{ duration: isParting ? 0.5 : 0.45 }}
            aria-hidden="true"
          />

          {/* Center Theatrical Placard (Flag + Native Script + Animal Name) */}
          <motion.div
            className="theater-placard"
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: isParting ? 0 : 1, scale: isParting ? 1.06 : 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: isParting ? 0.35 : 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            <img
              src={country.images.flag.url}
              alt={`Flag of ${country.name}`}
              className="theater-flag"
              loading="eager"
            />
            <div className="theater-kicker" style={{ color: identity.glow }}>
              {animalLabel.toUpperCase()} · <em>{sciLabel}</em>
            </div>
            <h2 className="theater-title">{country.name}</h2>
            <div className="theater-native" style={{ color: identity.glow }}>
              {country.native_name}
            </div>
            {wildlife && (
              <div className="theater-credit">
                Photo: {wildlife.photographer_or_author} · {wildlife.license} · Wikimedia Commons
              </div>
            )}
          </motion.div>

          {/* Skip Curtain Control */}
          <button
            type="button"
            className="theater-skip-btn"
            onClick={onComplete}
            aria-label={`Skip ${country.name} opening curtain`}
          >
            <X size={13} aria-hidden="true" />
            <span>Skip Opening</span>
          </button>
        </div>
      )}
    </AnimatePresence>
  )
}
