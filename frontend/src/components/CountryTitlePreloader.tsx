import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowDown } from 'lucide-react'
import { CountryAtmosphericCanvas } from './CountryAtmosphericCanvas'
import { useMotion } from '../context/MotionContext'
import { triggerOverlayExitScrollReset, useOverlayScrollLock } from '../utils/overlayScrollLock'
import type { CountryRecord } from '../types/electiq'
import type { SurfaceMode, SurfacePalette } from '../data/countryCulturalTextures'

export const COUNTRY_PRELOADER_DURATION_MS = 3200

export interface CountryTitlePreloaderProps {
  country: CountryRecord
  palette: SurfacePalette
  surfaceMode: SurfaceMode
  displayFont: string
  onComplete: () => void
  forcedProgress?: number
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3)
}

/**
 * Solid cultural-surface Country 0% -> 100% pre-opening scroll-gated loader.
 * - Smooth 3.2-second (3200ms) eased progress counter.
 * - Ambient blossoms/sand/snow/embers drift visibly on the atmospheric canvas from 00%.
 * - At 100%, shows "SCROLL TO EXPLORE [COUNTRY] ↓" and unveils smoothly on scroll down
 *   (wheel deltaY > 15, touch swipe-up, ArrowDown/Space) or accessible button click.
 */
export function CountryTitlePreloader({
  country,
  palette,
  surfaceMode,
  displayFont,
  onComplete,
  forcedProgress,
}: CountryTitlePreloaderProps) {
  const { reduced } = useMotion()
  const [progress, setProgress] = useState<number>(forcedProgress ?? 0)
  const doneRef = useRef(false)
  const onCompleteRef = useRef(onComplete)
  onCompleteRef.current = onComplete

  const triggerOpen = () => {
    if (doneRef.current) return
    doneRef.current = true
    triggerOverlayExitScrollReset(650)
    onCompleteRef.current()
  }

  useOverlayScrollLock(true, 650, triggerOpen)

  useEffect(() => {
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
  }, [])

  useEffect(() => {
    if (typeof forcedProgress === 'number') {
      setProgress(Math.max(0, Math.min(100, forcedProgress)))
      return
    }
    if (reduced) {
      setProgress(100)
      triggerOpen()
      return
    }

    let cancelled = false
    const urls = [
      country.specialty?.photo_url,
      country.images.landmark.url,
    ].filter((u): u is string => Boolean(u))
    urls.forEach((u) => {
      const img = new Image()
      img.src = u
    })

    const start = performance.now()
    let rafId = 0

    const tick = (now: number) => {
      if (cancelled) return
      const rawT = Math.min(1, Math.max(0, (now - start) / COUNTRY_PRELOADER_DURATION_MS))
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [country.iso2, reduced, forcedProgress])

  const ready = progress >= 100

  return (
    <motion.div
      className="country-title-preloader"
      data-country-preloader="true"
      data-country={country.iso2}
      data-preloader-ready={ready ? 'true' : 'false'}
      data-preloader-progress={progress}
      data-preloader-duration-ms={COUNTRY_PRELOADER_DURATION_MS}
      role="status"
      aria-live="polite"
      aria-label={`Loading ${country.name} exhibition ${progress}%`}
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, y: '-4%', transition: { duration: 0.52, ease: [0.65, 0, 0.35, 1] } }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9995,
        backgroundColor: palette.surfaceBg,
        color: palette.inkPrimary,
      }}
    >
      <CountryAtmosphericCanvas
        iso2={country.iso2}
        lightSurface={surfaceMode === 'light'}
        opacity={surfaceMode === 'light' ? 0.88 : 0.94}
        zIndex={1}
        densityScale={1.08}
        mode="preloader"
      />

      <div className="ctp-content">
        <img
          src={country.images.flag.url}
          alt={`Flag of ${country.name}`}
          className="ctp-flag"
          loading="eager"
        />
        <div
          className="ctp-native notranslate"
          translate="no"
          style={{ color: palette.accentPrimary }}
        >
          {country.native_name}
        </div>
        <div className="ctp-title" style={{ fontFamily: displayFont, color: palette.inkPrimary }}>
          {country.name}
        </div>
        <div className="ctp-counter tabular-nums" style={{ color: palette.accentPrimary }}>
          {String(progress).padStart(progress === 100 ? 3 : 2, '0')}<span>%</span>
        </div>
        <div className="ctp-bar-track" style={{ background: palette.borderColor }}>
          <div
            className="ctp-bar-fill"
            style={{ width: `${progress}%`, background: palette.accentPrimary }}
          />
        </div>
        <div className="ctp-cap" style={{ color: palette.inkMuted }}>
          {country.capital} · {country.subregion}
        </div>

        <button
          type="button"
          className={`ctp-scroll-cue ${ready ? 'is-ready' : ''}`}
          data-country-scroll-enter="true"
          onClick={triggerOpen}
          style={{
            borderColor: palette.accentPrimary,
            backgroundColor: ready ? palette.accentPrimary : 'transparent',
            color: ready ? (surfaceMode === 'dark' ? '#070b14' : '#ffffff') : palette.inkPrimary,
          }}
        >
          <span>{ready ? `Scroll to Explore ${country.name}` : `Preparing ${country.name}…`}</span>
          <ArrowDown size={14} aria-hidden="true" />
        </button>
      </div>
    </motion.div>
  )
}
