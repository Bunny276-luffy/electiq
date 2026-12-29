import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { getCountryIdentity } from '../data/countryIdentity'
import { useMotion } from '../context/MotionContext'
import type { CountryRecord } from '../types/electiq'

interface CountryTheaterCurtainProps {
  country: CountryRecord
  open: boolean
  forcedPhase?: 'hold' | 'parting'
  onComplete: () => void
}

/**
 * Uncovered Full-Bleed National Specialty Cinema Portal.
 * Keeps the center 80% of the photograph 100% open & unobstructed with a compact
 * lower-left cinema letterbox title strip, drifting Gaseous mist plumes, and a
 * smooth radial iris depth push-through unveil (zero stiff flat sliding doors!).
 */
export function CountryTheaterCurtain({
  country,
  open,
  forcedPhase,
  onComplete,
}: CountryTheaterCurtainProps) {
  const { reduced } = useMotion()
  const [phase, setPhase] = useState<'hold' | 'parting'>(forcedPhase ?? 'hold')
  const completedRef = useRef(false)
  const onCompleteRef = useRef(onComplete)
  onCompleteRef.current = onComplete
  const fireComplete = () => {
    if (completedRef.current) return
    completedRef.current = true
    onCompleteRef.current()
  }
  const identity = getCountryIdentity(country)
  const spec = country.specialty
  const wildlife = country.images.wildlife
  const heroImg = spec?.photo_url ?? wildlife?.url ?? country.images.landmark.url
  const titleLabel = spec?.title ?? wildlife?.animal_name ?? country.name
  const subLabel = spec?.subtitle ?? (wildlife ? wildlife.scientific_name : country.official_name)
  const categoryLabel = spec?.category ?? (wildlife ? 'National Fauna' : 'Civic Heritage')
  const creditAuthor = spec?.author ?? wildlife?.photographer_or_author ?? country.images.landmark.photographer_or_author
  const creditLicense = spec?.license ?? wildlife?.license ?? country.images.landmark.license

  useEffect(() => {
    if (!open) {
      completedRef.current = false
      return
    }
    if (reduced) {
      onCompleteRef.current()
      return
    }
    if (forcedPhase) {
      setPhase(forcedPhase)
      return
    }
    completedRef.current = false
    setPhase('hold')
    const tPortal = window.setTimeout(() => setPhase('parting'), 1250)
    const tDone = window.setTimeout(() => fireComplete(), 2200)
    return () => {
      window.clearTimeout(tPortal)
      window.clearTimeout(tDone)
    }
  }, [open, country.iso2, reduced, forcedPhase])

  const isParting = phase === 'parting'

  return (
    <AnimatePresence>
      {open && !reduced && (
        <motion.div
          className="cinema-portal-root"
          role="dialog"
          aria-modal="true"
          aria-label={`${country.name} national specialty cinema portal — ${titleLabel}`}
          data-curtain-phase={phase}
          data-country={country.iso2}
          onClick={() => {
            if (!forcedPhase) fireComplete()
          }}
          initial={{ opacity: 0.92 }}
          animate={{
            opacity: isParting ? 0 : 1,
            clipPath: isParting ? 'circle(0% at 50% 50%)' : 'circle(150% at 50% 50%)',
          }}
          exit={{ opacity: 0 }}
          transition={{ duration: isParting ? 0.92 : 0.45, ease: [0.72, 0, 0.22, 1] }}
        >
          {/* Full-bleed UNCOVERED specialty scene with gentle Z-depth push-in */}
          <motion.img
            src={heroImg}
            alt={titleLabel}
            className="cinema-portal-img"
            loading="eager"
            decoding="sync"
            initial={{ scale: 1.0 }}
            animate={{ scale: isParting ? 1.28 : 1.07 }}
            transition={{ duration: isParting ? 0.9 : 1.3, ease: [0.22, 1, 0.36, 1] }}
          />

          {/* Subtle bottom-left edge scrim ONLY so center 80% stays 100% crisp & open */}
          <div
            className="cinema-portal-scrim"
            aria-hidden="true"
            style={{
              background: `linear-gradient(12deg, rgba(6,10,20,0.82) 0%, rgba(6,10,20,0.22) 34%, transparent 62%)`,
            }}
          />

          {/* Expanding country-colored iris ring on portal transition */}
          <motion.div
            className="cinema-portal-ring"
            aria-hidden="true"
            style={{ borderColor: identity.glow }}
            initial={{ scale: 0.88, opacity: 0 }}
            animate={{ scale: isParting ? 1.35 : 1.02, opacity: isParting ? 0.9 : 0.28 }}
            transition={{ duration: 0.85 }}
          />

          {/* Compact LOWER-LEFT Cinema Letterbox Title Strip (Center 80% completely clear!) */}
          <motion.div
            className="cinema-letterbox-bar"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: isParting ? 0 : 1, y: isParting ? 12 : 0 }}
            transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={country.images.flag.url}
              alt={`Flag of ${country.name}`}
              className="cinema-lb-flag"
              loading="eager"
            />
            <div className="cinema-lb-text">
              <div className="cinema-lb-kicker" style={{ color: identity.glow }}>
                {categoryLabel.toUpperCase()} · {titleLabel.toUpperCase()}
              </div>
              <div className="cinema-lb-title-row">
                <h2 className="cinema-lb-title">{country.name}</h2>
                <span className="cinema-lb-native" style={{ color: identity.glow }}>
                  {country.native_name}
                </span>
              </div>
              <div className="cinema-lb-sub">
                {subLabel} · Photo: {creditAuthor} ({creditLicense})
              </div>
            </div>
          </motion.div>

          {/* Compact Skip button top-right */}
          <button
            type="button"
            className="theater-skip-btn"
            onClick={(e) => {
              e.stopPropagation()
              fireComplete()
            }}
            aria-label={`Skip ${country.name} opening portal`}
          >
            <X size={13} aria-hidden="true" />
            <span>Skip Opening</span>
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
