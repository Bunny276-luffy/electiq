import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowDown } from 'lucide-react'
import { getCountryIdentity } from '../data/countryIdentity'
import { CountryAtmosphericCanvas } from './CountryAtmosphericCanvas'
import { useMotion } from '../context/MotionContext'
import { triggerOverlayExitScrollReset, useOverlayScrollLock } from '../utils/overlayScrollLock'
import type { CountryRecord } from '../types/electiq'

interface CountryTheaterCurtainProps {
  country: CountryRecord
  open: boolean
  forcedPhase?: 'hold' | 'parting'
  onComplete: () => void
}

/**
 * Scroll-Driven Full-Bleed Heritage Monument Opening Page.
 * ZERO auto-dismiss timers! Stays visible indefinitely until the visitor
 * intentionally scrolls down (wheel / touch swipe / ArrowDown / PageDown / Space / Enter)
 * or clicks the "Scroll to Enter" cue.
 */
export function CountryTheaterCurtain({
  country,
  open,
  forcedPhase,
  onComplete,
}: CountryTheaterCurtainProps) {
  const { reduced } = useMotion()
  const [phase, setPhase] = useState<'hold' | 'parting'>(forcedPhase ?? 'hold')
  const partingRef = useRef(false)
  const onCompleteRef = useRef(onComplete)
  onCompleteRef.current = onComplete

  const identity = getCountryIdentity(country)
  const spec = country.specialty
  const heroImg = spec?.photo_url ?? country.images.landmark.url
  const titleLabel = spec?.title ?? country.name
  const subLabel = spec?.subtitle ?? country.official_name
  const categoryLabel = spec?.category ?? 'Civic Heritage'
  const creditAuthor = spec?.author ?? country.images.landmark.photographer_or_author
  const creditLicense = spec?.license ?? country.images.landmark.license

  const triggerOpen = () => {
    if (partingRef.current || forcedPhase) return
    partingRef.current = true
    setPhase('parting')
    triggerOverlayExitScrollReset(650)
    window.setTimeout(() => {
      onCompleteRef.current()
    }, 760)
  }

  useOverlayScrollLock(open && !reduced && !forcedPhase, 650, triggerOpen, 450)

  useEffect(() => {
    if (!open) {
      partingRef.current = false
      setPhase('hold')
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
    partingRef.current = false
    setPhase('hold')

    const onKeyDown = (e: KeyboardEvent) => {
      if (['ArrowDown', 'PageDown', 'Space', ' ', 'Enter'].includes(e.key)) {
        e.preventDefault()
        triggerOpen()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, country.iso2, reduced, forcedPhase])

  const isParting = phase === 'parting'

  return (
    <AnimatePresence>
      {open && !reduced && (
        <motion.div
          className="cinema-portal-root"
          role="dialog"
          aria-modal="true"
          aria-label={`${country.name} cultural monument opening screen — ${titleLabel}`}
          data-curtain-phase={phase}
          data-country={country.iso2}
          initial={{ opacity: 1 }}
          animate={{
            opacity: isParting ? 0 : 1,
            y: isParting ? '-6%' : '0%',
            clipPath: isParting ? 'inset(0 0 100% 0)' : 'inset(0 0 0% 0)',
          }}
          exit={{ opacity: 0 }}
          transition={{ duration: isParting ? 0.75 : 0.35, ease: [0.65, 0, 0.25, 1] }}
        >
          <motion.img
            src={heroImg}
            alt={titleLabel}
            className="cinema-portal-img"
            loading="eager"
            decoding="async"
            {...({ fetchpriority: 'high' } as Record<string, string>)}
            initial={{ scale: 1.0 }}
            animate={{ scale: isParting ? 1.12 : 1.04 }}
            transition={{ duration: isParting ? 0.75 : 14, ease: 'easeOut' }}
          />

          <div
            className="cinema-portal-scrim"
            aria-hidden="true"
            style={{
              background: 'linear-gradient(18deg, rgba(6,10,20,0.86) 0%, rgba(6,10,20,0.28) 42%, rgba(6,10,20,0.18) 100%)',
            }}
          />

          <CountryAtmosphericCanvas
            iso2={country.iso2}
            lightSurface={false}
            opacity={0.78}
            zIndex={3}
            densityScale={0.85}
            mode="page"
          />

          <motion.div
            className="cinema-letterbox-bar"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: isParting ? 0 : 1, y: isParting ? -14 : 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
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

          <button
            type="button"
            className="curtain-scroll-cue-btn"
            data-curtain-enter="true"
            onClick={(e) => {
              e.stopPropagation()
              triggerOpen()
            }}
            aria-label={`Scroll or click to enter ${country.name}`}
          >
            <span>Scroll to Enter {country.name}</span>
            <ArrowDown size={15} aria-hidden="true" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
