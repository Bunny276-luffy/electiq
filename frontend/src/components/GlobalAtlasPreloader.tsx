import { useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowDown } from 'lucide-react'
import { ALL_COUNTRIES } from '../data/electoralData'
import { ASIA_GEO } from '../data/asiaGeoData'
import { useMotion } from '../context/MotionContext'
import { triggerOverlayExitScrollReset, useOverlayScrollLock } from '../utils/overlayScrollLock'
import type { CountryRecord, Subregion } from '../types/electiq'

export const GLOBAL_PRELOADER_DURATION_MS = 60000 // 60 seconds = 1.25s per country across all 48 nations

export interface GlobalAtlasPreloaderProps {
  onEnter: () => void
  forcedProgress?: number
}

interface ReelSlide {
  iso2: string
  name: string
  nativeName: string
  subregion: Subregion
  landmarkTitle: string
  flagUrl: string
  photoUrl: string
  coordsLabel: string
  silhouettePath: string
}

// Lead with iconic zero-person wonders (incl. JO Wadi Rum & CN Jinshanling Great Wall inside the first 10s)
const ANCHOR_OPENER_ISOS = [
  'IN', 'JP', 'JO', 'CN', 'KH', 'UZ', 'BT', 'ID',
  'PK', 'SA', 'LK', 'KR', 'IR', 'AE', 'NP', 'TH',
]

const SILHOUETTE_CACHE = new Map<string, string>()

function getCountrySilhouettePath(iso2: string): string {
  const cached = SILHOUETTE_CACHE.get(iso2)
  if (cached !== undefined) return cached
  const feat = ASIA_GEO.features.find((f) => f.id === iso2 || (f.properties as { iso2?: string })?.iso2 === iso2)
  if (!feat || !feat.geometry) {
    SILHOUETTE_CACHE.set(iso2, '')
    return ''
  }
  const rings: Array<Array<[number, number]>> = []
  const geom = feat.geometry
  if (geom.type === 'Polygon') {
    for (const r of geom.coordinates as Array<Array<[number, number]>>) rings.push(r)
  } else if (geom.type === 'MultiPolygon') {
    for (const poly of geom.coordinates as Array<Array<Array<[number, number]>>>) {
      for (const r of poly) rings.push(r)
    }
  }
  if (rings.length === 0) {
    SILHOUETTE_CACHE.set(iso2, '')
    return ''
  }
  let minLon = Infinity
  let maxLon = -Infinity
  let minLat = Infinity
  let maxLat = -Infinity
  for (const r of rings) {
    for (const [lon, lat] of r) {
      if (lon < minLon) minLon = lon
      if (lon > maxLon) maxLon = lon
      if (lat < minLat) minLat = lat
      if (lat > maxLat) maxLat = lat
    }
  }
  const spanLon = Math.max(0.35, maxLon - minLon)
  const spanLat = Math.max(0.35, maxLat - minLat)
  const cosLat = Math.max(0.35, Math.cos((((minLat + maxLat) / 2) * Math.PI) / 180))
  const effLon = spanLon * cosLat
  const W = 88
  const H = 64
  const pad = 6
  const scale = Math.min((W - pad * 2) / effLon, (H - pad * 2) / spanLat)
  const cx = (minLon + maxLon) / 2
  const cy = (minLat + maxLat) / 2
  const d = rings
    .map((r) => {
      if (r.length < 3) return ''
      return (
        r
          .map(([lon, lat], i) => {
            const x = W / 2 + (lon - cx) * cosLat * scale
            const y = H / 2 - (lat - cy) * scale
            return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`
          })
          .join('') + 'Z'
      )
    })
    .filter(Boolean)
    .join(' ')
  SILHOUETTE_CACHE.set(iso2, d)
  return d
}

function formatCoords(coords?: { lat: number; lon: number } | null): string {
  if (!coords || !Number.isFinite(coords.lat) || !Number.isFinite(coords.lon)) return ''
  const latDir = coords.lat >= 0 ? 'N' : 'S'
  const lonDir = coords.lon >= 0 ? 'E' : 'W'
  return `${Math.abs(coords.lat).toFixed(2)}° ${latDir}, ${Math.abs(coords.lon).toFixed(2)}° ${lonDir}`
}

function buildAll48Reel(): ReelSlide[] {
  const byIso = new Map<string, CountryRecord>(ALL_COUNTRIES.map((c) => [c.iso2, c]))
  const picked = new Set<string>()
  const ordered: CountryRecord[] = []

  for (const iso of ANCHOR_OPENER_ISOS) {
    const c = byIso.get(iso)
    if (c && !picked.has(iso)) {
      ordered.push(c)
      picked.add(iso)
    }
  }

  const buckets = new Map<Subregion, CountryRecord[]>()
  for (const c of ALL_COUNTRIES) {
    if (picked.has(c.iso2)) continue
    const list = buckets.get(c.subregion) ?? []
    list.push(c)
    buckets.set(c.subregion, list)
  }
  const regionOrder: Subregion[] = ['West Asia', 'Central Asia', 'South Asia', 'Southeast Asia', 'East Asia']
  let added = true
  while (added) {
    added = false
    for (const sr of regionOrder) {
      const b = buckets.get(sr)
      if (b && b.length > 0) {
        ordered.push(b.shift()!)
        added = true
      }
    }
  }

  return ordered.map((c) => {
    const vaultMon = c.media_vault?.find((v) => v.role === 'cultural_monument')
    const rawUrl = c.specialty?.photo_url || vaultMon?.url || c.images.landmark.url
    const title = c.specialty?.title || vaultMon?.title || c.images.landmark.label || c.capital
    return {
      iso2: c.iso2,
      name: c.name,
      nativeName: c.native_name,
      subregion: c.subregion,
      landmarkTitle: title,
      flagUrl: c.images.flag.url,
      photoUrl: rawUrl,
      coordsLabel: formatCoords(c.capital_coords),
      silhouettePath: getCountrySilhouettePath(c.iso2),
    }
  })
}

/**
 * Full-Bleed "The Living Atlas" Editorial Cinema Opening Film (100vw × 100vh, 60s):
 * - National Geographic / Criterion / Apple TV cartographic film aesthetic.
 * - ZERO rounded card box, ZERO neon badges, ZERO audio-equalizer bars, ZERO reset glitches!
 * - Single monotonic non-resetting timer anchored in startTimeRef inside useEffect(..., []).
 * - Double-buffered GPU crossfade + subtle slow Ken-Burns drift + embedded golden SVG country silhouette.
 * - 3-layer overlay scroll isolation with 650ms post-exit trackpad-inertia absorber (scrollY === 0).
 */
export function GlobalAtlasPreloader({ onEnter, forcedProgress }: GlobalAtlasPreloaderProps) {
  const { reduced } = useMotion()
  const slides = useMemo(() => buildAll48Reel(), [])
  const [progressPct, setProgressPct] = useState<number>(forcedProgress ?? 0)
  const [activeIndex, setActiveIndex] = useState<number>(() =>
    typeof forcedProgress === 'number'
      ? Math.min(47, Math.floor((Math.max(0, Math.min(100, forcedProgress)) / 100) * 48))
      : 0
  )
  const [loadedIsoSet, setLoadedIsoSet] = useState<Set<string>>(() => new Set())
  const [prevRendered, setPrevRendered] = useState<ReelSlide | null>(null)
  const [exiting, setExiting] = useState<boolean>(false)

  // Stable refs so the monotonic timer NEVER resets on image loads or parent re-renders
  const startTimeRef = useRef<number | null>(null)
  const manualOffsetRef = useRef<boolean>(false)
  const activeIdxRef = useRef<number>(activeIndex)
  const slidesRef = useRef<ReelSlide[]>(slides)
  const loadedIsoSetRef = useRef<Set<string>>(loadedIsoSet)
  const forcedProgressRef = useRef<number | undefined>(forcedProgress)
  const decodedRef = useRef<Set<string>>(new Set())
  const enteredRef = useRef<boolean>(false)
  const onEnterRef = useRef(onEnter)

  slidesRef.current = slides
  loadedIsoSetRef.current = loadedIsoSet
  forcedProgressRef.current = forcedProgress
  onEnterRef.current = onEnter

  const triggerPortalExit = () => {
    if (enteredRef.current) return
    enteredRef.current = true
    setExiting(true)
    triggerOverlayExitScrollReset(650)
    window.setTimeout(() => {
      onEnterRef.current()
    }, reduced ? 60 : 520)
  }

  // 3-layer capture-phase scroll isolation + 650ms post-exit inertia absorber
  useOverlayScrollLock(true, 650, triggerPortalExit)

  // Rolling pre-decode: current + next 4 slides ahead via Image.decode()
  useEffect(() => {
    for (let offset = 0; offset <= 4; offset++) {
      const idx = activeIndex + offset
      if (idx >= slides.length) break
      const s = slides[idx]
      if (decodedRef.current.has(s.photoUrl)) continue
      decodedRef.current.add(s.photoUrl)
      if (typeof Image !== 'undefined') {
        const img = new Image()
        img.decoding = 'async'
        img.src = s.photoUrl
        const markReady = () => {
          setLoadedIsoSet((prev) => {
            if (prev.has(s.iso2)) return prev
            const next = new Set(prev)
            next.add(s.iso2)
            return next
          })
        }
        img.onload = markReady
        if (typeof img.decode === 'function') {
          img.decode().then(markReady).catch(() => {})
        }
      }
    }
  }, [activeIndex, slides])

  // Keyboard navigation (ArrowLeft / ArrowRight step through slides; scroll/Down/Space/Enter/Esc enter)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const all = slidesRef.current
      if (e.key === 'ArrowRight') {
        e.preventDefault()
        manualOffsetRef.current = true
        const nextIdx = Math.min(all.length - 1, activeIdxRef.current + 1)
        const outgoing = all[activeIdxRef.current]
        if (outgoing && loadedIsoSetRef.current.has(outgoing.iso2)) {
          setPrevRendered(outgoing)
        }
        activeIdxRef.current = nextIdx
        setActiveIndex(nextIdx)
        setProgressPct(Math.round(((nextIdx + 1) / all.length) * 100))
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        manualOffsetRef.current = true
        const nextIdx = Math.max(0, activeIdxRef.current - 1)
        const outgoing = all[activeIdxRef.current]
        if (outgoing && loadedIsoSetRef.current.has(outgoing.iso2)) {
          setPrevRendered(outgoing)
        }
        activeIdxRef.current = nextIdx
        setActiveIndex(nextIdx)
        setProgressPct(Math.round(((nextIdx + 1) / all.length) * 100))
      } else if (['ArrowDown', 'PageDown', 'Space', ' ', 'Enter'].includes(e.key)) {
        e.preventDefault()
        triggerPortalExit()
      } else if (e.key === 'Escape') {
        triggerPortalExit()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Handle explicit forcedProgress prop (for deterministic visual/test snapshots)
  useEffect(() => {
    if (typeof forcedProgress !== 'number') return
    const clamped = Math.max(0, Math.min(100, forcedProgress))
    setProgressPct(clamped)
    const idx = Math.min(47, Math.floor((clamped / 100) * 48))
    activeIdxRef.current = idx
    setActiveIndex(idx)
  }, [forcedProgress])

  // Single strictly monotonic 60,000ms timer — ZERO reactive dependencies so it NEVER resets!
  useEffect(() => {
    if (typeof forcedProgressRef.current === 'number') return
    let cancelled = false
    let rafId = 0
    let lastPct = -1
    if (startTimeRef.current === null) {
      startTimeRef.current = Date.now()
    }

    const tick = () => {
      if (cancelled || manualOffsetRef.current) return
      const t0 = startTimeRef.current ?? Date.now()
      const elapsed = Math.max(0, Date.now() - t0)
      const frac = Math.min(1, elapsed / GLOBAL_PRELOADER_DURATION_MS)
      const pct = Math.round(frac * 100)
      const all = slidesRef.current
      const idx = Math.min(all.length - 1, Math.floor(frac * all.length))

      if (pct !== lastPct) {
        lastPct = pct
        setProgressPct(pct)
      }
      if (idx !== activeIdxRef.current) {
        const outgoing = all[activeIdxRef.current]
        if (outgoing && loadedIsoSetRef.current.has(outgoing.iso2)) {
          setPrevRendered(outgoing)
        }
        activeIdxRef.current = idx
        setActiveIndex(idx)
      }
      if (frac < 1) {
        rafId = window.requestAnimationFrame(tick)
      }
    }
    rafId = window.requestAnimationFrame(tick)
    return () => {
      cancelled = true
      window.cancelAnimationFrame(rafId)
    }
  }, [])

  const ready = progressPct >= 100
  const current = slides[activeIndex] ?? slides[0]
  const currentLoaded = loadedIsoSet.has(current.iso2)
  const showPrev = prevRendered && prevRendered.iso2 !== current.iso2 && loadedIsoSet.has(prevRendered.iso2)

  return (
    <motion.div
      className={`la-root ${exiting ? 'is-exiting' : ''} ${ready ? 'is-finale' : ''} ${reduced ? 'is-reduced' : ''}`}
      data-global-opening="true"
      data-overture-mode="living-atlas-film"
      data-preloader-ready={ready ? 'true' : 'false'}
      data-preloader-progress={progressPct}
      data-preloader-duration-ms={GLOBAL_PRELOADER_DURATION_MS}
      data-reel-count={slides.length}
      data-active-iso={current.iso2}
      data-active-index={activeIndex + 1}
      role="dialog"
      aria-modal="true"
      aria-label="ElectIQ — The Living Atlas opening film of 48 Asian nations"
      tabIndex={0}
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.4 } }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        backgroundColor: '#04060b',
        pointerEvents: exiting ? 'none' : 'auto',
      }}
    >
      {/* Full-Bleed Edge-to-Edge Double-Buffered Architectural Photography (100vw × 100vh) */}
      <div className="la-photo-stage" data-fullbleed-stage="true" aria-hidden="true">
        {showPrev && prevRendered && (
          <img
            key={`prev-${prevRendered.iso2}`}
            src={prevRendered.photoUrl}
            alt=""
            className="la-bg-img is-outgoing"
            decoding="async"
            draggable={false}
          />
        )}
        <img
          key={`curr-${current.iso2}`}
          src={current.photoUrl}
          alt={`${current.name} — ${current.landmarkTitle}`}
          className={`la-bg-img is-incoming ${currentLoaded ? 'is-loaded' : ''}`}
          decoding="async"
          draggable={false}
          onLoad={() => {
            setLoadedIsoSet((prev) => {
              if (prev.has(current.iso2)) return prev
              const next = new Set(prev)
              next.add(current.iso2)
              return next
            })
          }}
        />
      </div>

      {/* Soft editorial cinema scrim — pure edge readability while leaving the monument radiant */}
      <div className="la-scrim" aria-hidden="true" />

      {/* Delicate 1px inset museum frame (24px desktop / 14px mobile) */}
      <div className="la-museum-frame" aria-hidden="true" />

      {/* Minimal Cartographic Top Masthead */}
      <header className="la-topbar">
        <div className="la-masthead">
          <span className="la-masthead-brand">ElectIQ</span>
          <span className="la-masthead-sep" aria-hidden="true">—</span>
          <span className="la-masthead-title">The Living Atlas</span>
        </div>

        <div className="la-topbar-end">
          {current.coordsLabel && (
            <span className="la-coords tabular-nums" dir="ltr">
              {current.coordsLabel}
            </span>
          )}
          <button
            type="button"
            className="la-skip-link"
            data-skip-showreel="true"
            onClick={triggerPortalExit}
            aria-label="Skip intro and enter The Living Atlas"
          >
            Skip Intro
          </button>
        </div>
      </header>

      {/* Bottom Editorial Margin: Start Plate + End Horizon Line */}
      <footer className="la-bottom">
        {/* Bottom-Start Editorial Atlas Plate with Embedded Golden Vector Country Silhouette */}
        <div className="la-plate" key={`plate-${current.iso2}`}>
          <div className="la-plate-identity">
            <div className="la-plate-eyebrow">
              <img src={current.flagUrl} alt="" className="la-flag" draggable={false} />
              <span className="la-subregion">{current.subregion}</span>
            </div>

            <div className="la-country-row">
              <h2 className="la-country-name">{current.name}</h2>
              <span className="la-native-name notranslate" translate="no">
                {current.nativeName}
              </span>
            </div>

            <div className="la-caption-row">
              <p className="la-caption">
                <span>{current.landmarkTitle}</span>
                <span className="la-caption-dot" aria-hidden="true">·</span>
                <span>{current.subregion}</span>
              </p>
            </div>
          </div>

          {current.silhouettePath && (
            <div className="la-silhouette-wrap" data-country-silhouette={current.iso2} aria-hidden="true">
              <svg viewBox="0 0 88 64" className="la-silhouette-svg">
                <path
                  d={current.silhouettePath}
                  fill="rgba(224, 191, 120, 0.14)"
                  stroke="rgba(235, 206, 146, 0.88)"
                  strokeWidth={1.35}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          )}
        </div>

        {/* Bottom-End Minimal Atlas Horizon Hairline Progress Rule */}
        <div className="la-horizon-block">
          {ready && (
            <button
              type="button"
              className="la-scroll-cue"
              data-enter-atlas-btn="true"
              onClick={triggerPortalExit}
              aria-label="Scroll down to enter The Living Atlas"
            >
              <span>Scroll to enter atlas</span>
              <ArrowDown size={13} aria-hidden="true" className={!reduced ? 'la-bob' : undefined} />
            </button>
          )}

          <div className="la-horizon-track" role="progressbar" aria-valuenow={progressPct} aria-valuemin={0} aria-valuemax={100}>
            <div
              className="la-horizon-fill"
              style={{ transform: `scaleX(${Math.max(0.01, progressPct / 100)})` }}
            />
          </div>

          <div className="la-horizon-meta tabular-nums" dir="ltr">
            <span className="la-index-count">
              {String(activeIndex + 1).padStart(2, '0')} / {slides.length}
            </span>
            <span className="la-pct-value" aria-live="polite">
              {String(progressPct).padStart(progressPct === 100 ? 3 : 2, '0')}%
            </span>
          </div>
        </div>
      </footer>
    </motion.div>
  )
}
