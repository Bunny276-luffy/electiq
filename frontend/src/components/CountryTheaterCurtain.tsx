import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowDown } from 'lucide-react'
import { getCountryIdentity } from '../data/countryIdentity'
import { CountryAtmosphericCanvas } from './CountryAtmosphericCanvas'
import { useMotion } from '../context/MotionContext'
import { triggerOverlayExitScrollReset, useOverlayScrollLock } from '../utils/overlayScrollLock'
import type { CountryRecord } from '../types/electiq'

export const COUNTRY_OPENING_DURATION_MS = 2400

interface CountryTheaterCurtainProps {
  country: CountryRecord
  open: boolean
  forcedPhase?: 'hold' | 'parting'
  onComplete: () => void
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3)
}

/**
 * Stage 1 of strictly 2 Country Screens:
 * Full-Bleed 1080p Heritage Monument Opening Page with integrated 0% -> 100% (~2.4s)
 * loading counter. Displays the monument immediately while counting up, then unlocks
 * "SCROLL TO ENTER [COUNTRY] ↓" with zero auto-dismiss timers and strict scrollY === 0 reset.
 */
export function CountryTheaterCurtain({
  country,
  open,
  forcedPhase,
  onComplete,
}: CountryTheaterCurtainProps) {
  const { reduced } = useMotion()
  const [phase, setPhase] = useState<'hold' | 'parting'>(forcedPhase ?? 'hold')
  const [progress, setProgress] = useState<number>(forcedPhase ? 100 : 0)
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

  // Smooth 2.4s 0% -> 100% loading counter running right over the live monument photo
  useEffect(() => {
    if (!open || reduced) return
    if (forcedPhase) {
      setProgress(100)
      return
    }
    setProgress(0)

    // Preload main hero landmark image while visitor views opening monument
    const preloadImg = new Image()
    preloadImg.src = country.images.landmark.url

    let cancelled = false
    const start = performance.now()
    let rafId = 0

    const tick = (now: number) => {
      if (cancelled) return
      const rawT = Math.min(1, Math.max(0, (now - start) / COUNTRY_OPENING_DURATION_MS))
      const val = Math.round(easeOutCubic(rawT) * 100)
      setProgress((prev) => Math.max(prev, val))
      if (rawT < 1) {
        rafId = window.requestAnimationFrame(tick)
      } else {
        setProgress(100)
      }
    }

    rafId = window.requestAnimationFrame(tick)
    return () => {
      cancelled = true
      window.cancelAnimationFrame(rafId)
    }
  }, [open, country.iso2, country.images.landmark.url, reduced, forcedPhase])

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
  const ready = progress >= 100

  return (
    <AnimatePresence>
      {open && !reduced && (
        <motion.div
          className="cinema-portal-root"
          role="dialog"
          aria-modal="true"
          aria-label={`${country.name} cultural monument opening screen — ${titleLabel}`}
          data-curtain-phase={phase}
          data-curtain-progress={progress}
          data-curtain-ready={ready ? 'true' : 'false'}
          data-curtain-duration-ms={COUNTRY_OPENING_DURATION_MS}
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
              background: 'linear-gradient(18deg, rgba(6,10,20,0.88) 0%, rgba(6,10,20,0.32) 45%, rgba(6,10,20,0.22) 100%)',
            }}
          />

          <CountryAtmosphericCanvas
            iso2={country.iso2}
            lightSurface={false}
            opacity={1}
            zIndex={3}
            mode="preloader"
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

            <div className="cinema-lb-progress-cluster" aria-live="polite">
              <div className="cinema-lb-pct tabular-nums" style={{ color: identity.glow }}>
                {String(progress).padStart(progress === 100 ? 3 : 2, '0')}<span>%</span>
              </div>
              <div className="cinema-lb-bar-track">
                <div
                  className="cinema-lb-bar-fill"
                  style={{ width: `${progress}%`, background: identity.glow }}
                />
              </div>
            </div>
          </motion.div>

          <button
            type="button"
            className={`curtain-scroll-cue-btn ${ready ? 'is-ready' : ''}`}
            data-curtain-enter="true"
            onClick={(e) => {
              e.stopPropagation()
              triggerOpen()
            }}
            aria-label={`Scroll or click to enter ${country.name}`}
          >
            <span>{ready ? `Scroll to Enter ${country.name}` : `Loading ${country.name}… ${progress}%`}</span>
            <ArrowDown size={15} aria-hidden="true" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
