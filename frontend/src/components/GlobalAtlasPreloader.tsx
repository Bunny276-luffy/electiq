import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowDown } from 'lucide-react'
import { ALL_COUNTRIES } from '../data/electoralData'
import { ASIA_GEO } from '../data/asiaGeoData'
import { useMotion } from '../context/MotionContext'
import { triggerOverlayExitScrollReset, useOverlayScrollLock } from '../utils/overlayScrollLock'
import type { CountryRecord, Subregion } from '../types/electiq'

// 14 Multi-Monument Editorial Mosaic Chapters × 1,450ms ≈ 20.3 seconds total
export const CHAPTER_DURATION_MS = 1450
export const GLOBAL_PRELOADER_DURATION_MS = 14 * CHAPTER_DURATION_MS // 20,300ms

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
  silhouettePath: string
}

// Lead chapter openers with iconic zero-person wonders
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
  const W = 72
  const H = 52
  const pad = 5
  const scale = Math.min((W - pad * 2) / effLon, (H - pad * 2) / spanLat)
  const cx = (minLon + maxLon) / 2
  const cy = (minLat + maxLat) / 2
  const d = rings
    .map((r) => {
      if (r.length < 4) return ''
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
      silhouettePath: getCountrySilhouettePath(c.iso2),
    }
  })
}

/**
 * Partition 48 sovereign countries into EXACTLY 14 balanced editorial mosaic chapters
 * of 3 to 4 countries each: 6 chapters of 4 + 8 chapters of 3 = 48 countries!
 */
function buildMosaicChapters(slides: ReelSlide[]): ReelSlide[][] {
  // Alternating rhythm: 4, 3, 4, 3, 4, 3, 4, 3, 4, 3, 4, 3, 3, 3 (sum = 48, 14 chapters)
  const sizes = [4, 3, 4, 3, 4, 3, 4, 3, 4, 3, 4, 3, 3, 3]
  const chapters: ReelSlide[][] = []
  let cursor = 0
  for (const sz of sizes) {
    chapters.push(slides.slice(cursor, cursor + sz))
    cursor += sz
  }
  return chapters
}

/**
 * Multi-Monument Editorial Mosaic Opening Showreel (100vw × 100vh, 14 chapters ≈ 20.3s):
 * - Displays 3 to 4 countries' iconic wonders simultaneously in balanced aspect-matched frames.
 * - Zero cropping of roofs/domes (framed uncropped establishing view with 16px–20px dark museum gutters).
 * - Each plate renders Flag, Country Name, Native Script, Monument Name, and golden border mini-silhouette.
 * - Zero-lag GPU crossfades, Skip Intro button, and strict scrollY === 0 scroll-to-open lock.
 */
export function GlobalAtlasPreloader({ onEnter, forcedProgress }: GlobalAtlasPreloaderProps) {
  const { reduced } = useMotion()
  const slides = useMemo(() => buildAll48Reel(), [])
  const chapters = useMemo(() => buildMosaicChapters(slides), [slides])
  const [progressPct, setProgressPct] = useState<number>(forcedProgress ?? 0)
  const [chapterIndex, setChapterIndex] = useState<number>(() =>
    typeof forcedProgress === 'number'
      ? Math.min(chapters.length - 1, Math.floor((Math.max(0, Math.min(100, forcedProgress)) / 100) * chapters.length))
      : 0
  )
  const [exiting, setExiting] = useState<boolean>(false)

  const startTimeRef = useRef<number | null>(null)
  const manualOffsetRef = useRef<boolean>(false)
  const chapterIdxRef = useRef<number>(chapterIndex)
  const chaptersRef = useRef<ReelSlide[][]>(chapters)
  const forcedProgressRef = useRef<number | undefined>(forcedProgress)
  const decodedRef = useRef<Set<string>>(new Set())
  const enteredRef = useRef<boolean>(false)
  const onEnterRef = useRef(onEnter)

  chaptersRef.current = chapters
  forcedProgressRef.current = forcedProgress
  onEnterRef.current = onEnter

  const triggerPortalExit = () => {
    if (enteredRef.current) return
    enteredRef.current = true
    setExiting(true)
    triggerOverlayExitScrollReset(650)
    window.setTimeout(() => {
      onEnterRef.current()
    }, reduced ? 60 : 480)
  }

  useOverlayScrollLock(true, 650, triggerPortalExit)

  // Rolling pre-decode: current + next 2 mosaic chapters (up to 12 photos ahead)
  useEffect(() => {
    for (let offset = 0; offset <= 2; offset++) {
      const ch = chapters[chapterIndex + offset]
      if (!ch) break
      for (const s of ch) {
        if (decodedRef.current.has(s.photoUrl)) continue
        decodedRef.current.add(s.photoUrl)
        if (typeof Image !== 'undefined') {
          const img = new Image()
          img.decoding = 'async'
          img.src = s.photoUrl
          if (typeof img.decode === 'function') {
            img.decode().catch(() => {})
          }
        }
      }
    }
  }, [chapterIndex, chapters])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const total = chaptersRef.current.length
      if (e.key === 'ArrowRight') {
        e.preventDefault()
        manualOffsetRef.current = true
        const nextIdx = Math.min(total - 1, chapterIdxRef.current + 1)
        chapterIdxRef.current = nextIdx
        setChapterIndex(nextIdx)
        setProgressPct(Math.round(((nextIdx + 1) / total) * 100))
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        manualOffsetRef.current = true
        const nextIdx = Math.max(0, chapterIdxRef.current - 1)
        chapterIdxRef.current = nextIdx
        setChapterIndex(nextIdx)
        setProgressPct(Math.round(((nextIdx + 1) / total) * 100))
      } else if (['ArrowDown', 'PageDown', 'Space', ' ', 'Enter'].includes(e.key) || e.key === 'Escape') {
        e.preventDefault()
        triggerPortalExit()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (typeof forcedProgress !== 'number') return
    const clamped = Math.max(0, Math.min(100, forcedProgress))
    setProgressPct(clamped)
    const idx = Math.min(chapters.length - 1, Math.floor((clamped / 100) * chapters.length))
    chapterIdxRef.current = idx
    setChapterIndex(idx)
  }, [forcedProgress, chapters.length])

  // Single strictly monotonic ~20.3s timer — ZERO resets on image load!
  useEffect(() => {
    if (typeof forcedProgressRef.current === 'number') return
    let cancelled = false
    let rafId = 0
    let lastPct = -1
    if (startTimeRef.current === null) {
      startTimeRef.current = Date.now()
    }

    let intervalId = 0
    const tick = (fromRaf: boolean) => {
      if (cancelled || manualOffsetRef.current) return
      const t0 = startTimeRef.current ?? Date.now()
      const elapsed = Math.max(0, Date.now() - t0)
      const frac = Math.min(1, elapsed / GLOBAL_PRELOADER_DURATION_MS)
      const pct = Math.round(frac * 100)
      const all = chaptersRef.current
      const idx = Math.min(all.length - 1, Math.floor(frac * all.length))

      if (pct !== lastPct) {
        lastPct = pct
        setProgressPct(pct)
      }
      if (idx !== chapterIdxRef.current) {
        chapterIdxRef.current = idx
        setChapterIndex(idx)
      }
      if (frac >= 1) {
        window.clearInterval(intervalId)
        rafId = 0
      } else if (fromRaf) {
        rafId = window.requestAnimationFrame(() => tick(true))
      }
    }
    rafId = window.requestAnimationFrame(() => tick(true))
    intervalId = window.setInterval(() => tick(false), 100)
    return () => {
      cancelled = true
      if (rafId) window.cancelAnimationFrame(rafId)
      window.clearInterval(intervalId)
    }
  }, [])

  const ready = progressPct >= 100
  const activeChapter = chapters[chapterIndex] ?? chapters[0]
  const countLabel = activeChapter.length

  return (
    <motion.div
      className={`la-root is-mosaic ${exiting ? 'is-exiting' : ''} ${ready ? 'is-finale' : ''} ${reduced ? 'is-reduced' : ''}`}
      data-global-opening="true"
      data-overture-mode="living-atlas-mosaic"
      data-preloader-ready={ready ? 'true' : 'false'}
      data-preloader-progress={progressPct}
      data-preloader-duration-ms={GLOBAL_PRELOADER_DURATION_MS}
      data-reel-count={slides.length}
      data-chapter-count={chapters.length}
      data-active-chapter={chapterIndex + 1}
      data-active-plate-count={countLabel}
      data-active-iso={activeChapter[0]?.iso2 ?? 'IN'}
      data-active-index={Math.min(48, chapters.slice(0, chapterIndex).reduce((a, b) => a + b.length, 0) + 1)}
      role="dialog"
      aria-modal="true"
      aria-label="ElectIQ — The Living Atlas multi-monument opening mosaic of 48 Asian nations"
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
      {/* Top Minimal Masthead */}
      <header className="la-mosaic-topbar">
        <div className="la-masthead">
          <span className="la-masthead-brand">ASIATICA // 48</span>
          <span className="la-masthead-sep" aria-hidden="true">—</span>
          <span className="la-masthead-title">Spatial Cultural Anthology</span>
        </div>

        <div className="la-topbar-end">
          <span className="la-coords tabular-nums" dir="ltr">
            Chapter {String(chapterIndex + 1).padStart(2, '0')} / {chapters.length}
          </span>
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

      {/* Center Frameless Multi-Monument Editorial Mosaic (overlapping GPU crossfade — ZERO black gaps!) */}
      <div className="la-mosaic-stage" data-fullbleed-stage="true" style={{ position: 'relative' }}>
        <AnimatePresence mode="sync" initial={false}>
          <motion.div
            key={`ch-${chapterIndex}`}
            className={`la-mosaic-grid is-frameless count-${countLabel}`}
            style={{ position: 'absolute', inset: 0 }}
            initial={reduced ? undefined : { opacity: 0, y: 12, scale: 0.986 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? undefined : { opacity: 0, y: -10, scale: 1.012 }}
            transition={{ duration: reduced ? 0 : 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            {activeChapter.map((item) => (
              <figure key={item.iso2} className="la-tile is-frameless" data-mosaic-tile={item.iso2}>
                <div className="la-tile-media is-frameless">
                  <img
                    src={item.photoUrl}
                    alt={`${item.name} — ${item.landmarkTitle}`}
                    className="la-tile-img"
                    decoding="async"
                    draggable={false}
                  />
                  <div className="la-tile-scrim" aria-hidden="true" />
                </div>

                <figcaption className="la-tile-meta">
                  <div className="la-tile-info">
                    <div className="la-plate-eyebrow">
                      <img src={item.flagUrl} alt="" className="la-flag" draggable={false} />
                      <span className="la-subregion">{item.subregion}</span>
                    </div>
                    <div className="la-tile-names">
                      <h2 className="la-tile-country">{item.name}</h2>
                      <span className="la-tile-native notranslate" translate="no">
                        {item.nativeName}
                      </span>
                    </div>
                    <p className="la-tile-landmark">{item.landmarkTitle}</p>
                  </div>

                  {item.silhouettePath && (
                    <div className="la-tile-silhouette" data-country-silhouette={item.iso2} aria-hidden="true">
                      <svg viewBox="0 0 72 52" className="la-silhouette-svg">
                        <path
                          d={item.silhouettePath}
                          fill="rgba(224, 191, 120, 0.14)"
                          stroke="rgba(235, 206, 146, 0.9)"
                          strokeWidth={1.3}
                          strokeLinejoin="round"
                          strokeLinecap="round"
                        />
                      </svg>
                    </div>
                  )}
                </figcaption>
              </figure>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom Minimal Atlas Horizon Line + Progress */}
      <footer className="la-mosaic-footer">
        <span className="la-mosaic-footer-note">
          48 Sovereign Asian Nations · {countLabel} Monuments Shown
        </span>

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
              {String(chapterIndex + 1).padStart(2, '0')} / {chapters.length}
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
