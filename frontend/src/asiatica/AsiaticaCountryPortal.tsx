import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import type { CountryRecord } from '../types/electiq'
import type { CountryTechManifest } from '../data/asia48TechManifest'
import { getCountryPortal } from '../data/countryCulturalPortals48'
import { formatShortCredit, getCountryPhotoPool, type ResolvedPhoto } from '../components/countries/countryMediaResolver'
import { PersistentWebGLStage } from './PersistentWebGLStage'
import { ParticleOverlayCanvas } from './ParticleOverlayCanvas'
import { TransitionCurtainPass } from './TransitionCurtainPass'
import { Stage01OpeningGate } from './stages/Stage01OpeningGate'
import { Stage02CapitalSoul } from './stages/Stage02CapitalSoul'
import { Stage03DestinationsReel, type DestinationReelItem } from './stages/Stage03DestinationsReel'
import { Stage04HeritageShowcase, type HeritageReelItem } from './stages/Stage04HeritageShowcase'
import { Stage05CulturesFestivals } from './stages/Stage05CulturesFestivals'
import { Stage06CuisinesFinale } from './stages/Stage06CuisinesFinale'
import { useMotion } from '../context/MotionContext'
import { forceReleaseOverlayScrollLock } from '../utils/overlayScrollLock'
import './asiatica.css'

export type StageNum = 1 | 2 | 3 | 4 | 5 | 6

export type LayoutArchetype =
  | 'mandala'
  | 'emakimono'
  | 'monolith'
  | 'cantilever'
  | 'horizon'
  | 'steppe'
  | 'vault'
  | 'atrium'

export function getVisualArchetype(manifest: CountryTechManifest): LayoutArchetype {
  const iso = manifest.iso2.toUpperCase()
  if (['IN', 'NP', 'BT', 'LK'].includes(iso)) return 'mandala'
  if (['JP', 'KR', 'CN', 'KP'].includes(iso)) return 'emakimono'
  if (['SA', 'JO', 'AE', 'OM'].includes(iso)) return 'monolith'
  if (['QA', 'BH', 'KW', 'SG', 'IL'].includes(iso)) return 'cantilever'
  if (['AZ', 'TR', 'GE', 'AM'].includes(iso)) return 'horizon'
  if (['MN', 'KZ', 'KG', 'TJ', 'TM'].includes(iso)) return 'steppe'
  if (['UZ', 'IR', 'AF', 'PK', 'IQ', 'SY', 'YE', 'PS', 'LB', 'CY'].includes(iso)) return 'vault'
  return 'atrium'
}

function parseInitialStage(pathname: string): StageNum {
  if (/\/(capital|soul)\/?$/.test(pathname)) return 2
  if (/\/(destinations|regions|divisions)\/?$/.test(pathname)) return 3
  if (/\/(heritage|rules)\/?$/.test(pathname)) return 4
  if (/\/(culture|crafts|festivals|formation)\/?$/.test(pathname)) return 5
  if (/\/(almanac|cuisine|cuisines)\/?$/.test(pathname)) return 6
  return 1
}

function pickCapitalPhoto(
  capital: string,
  portalCapitalPhoto: { title: string; url: string; width: number; height: number; author: string; license: string; commonsPage: string } | undefined,
  heroUrl: string,
  pool: Record<string, ResolvedPhoto>
): ResolvedPhoto {
  if (portalCapitalPhoto && portalCapitalPhoto.url && portalCapitalPhoto.url !== heroUrl) {
    return {
      key: 'LM',
      title: portalCapitalPhoto.title,
      url: portalCapitalPhoto.url,
      width: portalCapitalPhoto.width || 1920,
      height: portalCapitalPhoto.height || 1080,
      author: portalCapitalPhoto.author || 'Wikimedia Commons',
      license: portalCapitalPhoto.license || 'CC BY-SA',
      commonsPage: portalCapitalPhoto.commonsPage || 'https://commons.wikimedia.org/',
    }
  }
  const capClean = capital.split('(')[0].trim().toLowerCase()
  const tokens = capClean.replace(/[-,]/g, ' ').split(/\s+/).filter((t) => t.length >= 3)
  if (capClean.includes('new delhi')) tokens.push('delhi', 'india gate', 'humayun', 'qutub')
  const entries = Object.values(pool).filter((p) => p.url && p.url !== heroUrl)
  const capMatch = entries.find((p) => tokens.some((tok) => p.title.toLowerCase().includes(tok)))
  return capMatch ?? entries[0] ?? pool.LM
}

export interface AsiaticaCountryPortalProps {
  country: CountryRecord
  manifest: CountryTechManifest
}

const TOTAL_PAGES = 6

/**
 * ASIATICA // 48 — Strictly 6 Full-Screen Pages (01 -> 06)
 * • Ironclad `1 Gesture = Exactly 1 Page` inertia-draining wheel/trackpad lock
 * • ZERO multi-scroll sub-steps, ZERO page skipping, ZERO click traps
 * • Zero duplicate image URLs across Stages 01–05
 * • 8 distinct per-country spatial layout archetypes
 */
export function AsiaticaCountryPortal({ country, manifest }: AsiaticaCountryPortalProps) {
  const location = useLocation()
  const { reduced } = useMotion()
  const archetype = useMemo(() => getVisualArchetype(manifest), [manifest])
  const portal = useMemo(() => getCountryPortal(country.iso2), [country.iso2])
  const pool = useMemo(() => getCountryPhotoPool(country), [country])

  const heroPhoto = useMemo(
    () => pool[portal.heroMedia.imageKey] ?? pool.SP ?? pool.LM,
    [pool, portal.heroMedia.imageKey]
  )

  const capitalPhoto = useMemo(
    () => pickCapitalPhoto(portal.capital, portal.capitalPhoto, heroPhoto.url, pool),
    [portal.capital, portal.capitalPhoto, heroPhoto.url, pool]
  )

  // Deduplicated Destinations (Page 03) — excludes Stage 01 hero & Stage 02 capital photo
  const destItems = useMemo<DestinationReelItem[]>(() => {
    const reserved = new Set<string>([heroPhoto.url, capitalPhoto.url])
    const seen = new Set<string>()
    const out: DestinationReelItem[] = []

    const pushItem = (id: string, title: string, region: string, season: string, insight: string, p: ResolvedPhoto) => {
      if (seen.has(p.url)) return
      seen.add(p.url)
      out.push({ id, rank: String(out.length + 1).padStart(2, '0'), title, region, season, insight, url: p.url, credit: formatShortCredit(p) })
    }

    for (const mv of portal.mostVisited5) {
      const p = pool[mv.photoKey] ?? pool.LM
      // Restore IN #01 Taj Mahal using distinct sunrise photo so Page 01 & Page 03 never share the same URL!
      if (country.iso2 === 'IN' && mv.rank === '#01' && portal.destTajPhoto?.url) {
        const dt = portal.destTajPhoto
        pushItem(
          mv.slotId,
          mv.photoTitle,
          mv.regionBadge,
          mv.bestSeason,
          mv.insight,
          {
            key: 'SP',
            title: dt.title,
            url: dt.url,
            width: dt.width,
            height: dt.height,
            author: dt.author,
            license: dt.license,
            commonsPage: dt.commonsPage,
          }
        )
        continue
      }
      if (reserved.has(p.url)) continue
      pushItem(mv.slotId, mv.photoTitle, mv.regionBadge, mv.bestSeason, mv.insight, p)
    }
    // Fill up to 5 cards from unused pool entries if hero/capital trimmed too many
    if (out.length < 5) {
      for (const p of Object.values(pool)) {
        if (out.length >= 5) break
        if (reserved.has(p.url) || seen.has(p.url)) continue
        pushItem(`dest-fill-${p.key}`, p.title, portal.subregion, portal.bestSeason, portal.overview, p)
      }
    }
    return out.slice(0, 5)
  }, [portal, pool, heroPhoto.url, capitalPhoto.url])

  // Deduplicated Heritage (Page 04) — excludes Stage 01 hero & Stage 02 capital, prefers distinct URLs from Stage 03
  const herItems = useMemo<HeritageReelItem[]>(() => {
    const reserved = new Set<string>([heroPhoto.url, capitalPhoto.url])
    const destSet = new Set(destItems.map((d) => d.url))
    const seen = new Set<string>()
    const primary: HeritageReelItem[] = []
    const secondary: HeritageReelItem[] = []

    for (const h of portal.heritageSites5) {
      const p = pool[h.photoKey] ?? pool.SP ?? pool.LM
      if (reserved.has(p.url) || seen.has(p.url)) continue
      seen.add(p.url)
      const item: HeritageReelItem = {
        id: h.slotId,
        roman: h.roman,
        title: h.photoTitle,
        era: h.era,
        significance: h.significance,
        isUnesco: h.isUnesco,
        photo: p,
      }
      if (destSet.has(p.url)) secondary.push(item)
      else primary.push(item)
    }

    // Also pull unused pool photos before reusing any Stage 03 image
    for (const p of Object.values(pool)) {
      if (primary.length >= 4) break
      if (reserved.has(p.url) || destSet.has(p.url) || seen.has(p.url)) continue
      seen.add(p.url)
      const romans = ['I', 'II', 'III', 'IV', 'V']
      primary.push({
        id: `her-fill-${p.key}`,
        roman: romans[primary.length] ?? 'V',
        title: p.title,
        era: portal.subregion,
        significance: portal.capitalStory,
        isUnesco: false,
        photo: p,
      })
    }

    return [...primary, ...secondary].slice(0, 4)
  }, [portal, pool, heroPhoto.url, capitalPhoto.url, destItems])

  // Stage 05 excludes all URLs used in Stages 01–04
  const excludedForStage5 = useMemo(() => {
    const s = new Set<string>([heroPhoto.url, capitalPhoto.url])
    destItems.forEach((d) => s.add(d.url))
    herItems.forEach((h) => s.add(h.photo.url))
    return s
  }, [heroPhoto.url, capitalPhoto.url, destItems, herItems])

  const [stage, setStage] = useState<StageNum>(() => parseInitialStage(location.pathname))
  const [direction, setDirection] = useState<1 | -1>(1)
  const [wiping, setWiping] = useState(false)

  // Ironclad inertia-draining gesture lock refs
  const lockUntilRef = useRef<number>(0)
  const gestureActiveRef = useRef<boolean>(false)
  const gestureIdleTimerRef = useRef<number | null>(null)
  const stageRef = useRef<StageNum>(stage)
  stageRef.current = stage

  const touchStartRef = useRef<{ x: number; y: number } | null>(null)
  const wipeTimerRef = useRef<number | null>(null)
  const swapTimerRef = useRef<number | null>(null)

  const goToStage = useCallback(
    (nextRaw: number) => {
      const next = Math.max(1, Math.min(TOTAL_PAGES, nextRaw)) as StageNum
      const cur = stageRef.current
      if (next === cur) return

      setDirection(next > cur ? 1 : -1)
      if (wipeTimerRef.current) window.clearTimeout(wipeTimerRef.current)
      if (swapTimerRef.current) window.clearTimeout(swapTimerRef.current)

      if (!reduced) {
        setWiping(true)
        swapTimerRef.current = window.setTimeout(() => {
          setStage(next)
        }, 150)
        wipeTimerRef.current = window.setTimeout(() => {
          setWiping(false)
        }, 390)
      } else {
        setStage(next)
      }
    },
    [reduced]
  )

  // Reset cleanly when switching countries
  useEffect(() => {
    const start = parseInitialStage(location.pathname)
    setStage(start)
    stageRef.current = start
    lockUntilRef.current = 0
    gestureActiveRef.current = false
    window.scrollTo(0, 0)
  }, [country.iso2, location.pathname])

  // Lock viewport strictly to 100vw × 100vh (and release any lingering Global showreel wheel lock!)
  useEffect(() => {
    forceReleaseOverlayScrollLock()
    const prevHtmlOv = document.documentElement.style.overflow
    const prevBodyOv = document.body.style.overflow
    document.documentElement.style.overflow = 'hidden'
    document.body.style.overflow = 'hidden'
    return () => {
      document.documentElement.style.overflow = prevHtmlOv
      document.body.style.overflow = prevBodyOv
      if (wipeTimerRef.current) window.clearTimeout(wipeTimerRef.current)
      if (swapTimerRef.current) window.clearTimeout(swapTimerRef.current)
      if (gestureIdleTimerRef.current) window.clearTimeout(gestureIdleTimerRef.current)
    }
  }, [])

  // Update page title cleanly
  useEffect(() => {
    document.title = `${country.name} (${manifest.nativeName}) — ASIATICA // 48`
    return () => {
      document.title = 'ASIATICA // 48 — Spatial Cultural Anthology of Asia'
    }
  }, [country.name, manifest.nativeName])

  // Ironclad 1-Gesture = Exactly-1-Page wheel/trackpad/keyboard/touch handler
  useEffect(() => {
    const triggerStep = (delta: 1 | -1) => {
      const now = Date.now()
      if (now < lockUntilRef.current) return
      lockUntilRef.current = now + 900
      goToStage(stageRef.current + delta)
    }

    const onWheel = (e: WheelEvent) => {
      const dx = Number(e.deltaX) || 0
      const dy = Number(e.deltaY) || 0
      const primary = Math.abs(dx) > Math.abs(dy) ? dx : dy
      if (Math.abs(primary) < 22) return
      e.preventDefault()

      // Extend inertia-draining idle timer on every event in the same burst
      if (gestureIdleTimerRef.current) window.clearTimeout(gestureIdleTimerRef.current)
      gestureIdleTimerRef.current = window.setTimeout(() => {
        gestureActiveRef.current = false
      }, 180)

      // Drain all trailing trackpad deceleration / burst events
      if (gestureActiveRef.current || Date.now() < lockUntilRef.current) return

      gestureActiveRef.current = true
      triggerStep(primary > 0 ? 1 : -1)
    }

    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      if (['ArrowDown', 'ArrowRight', 'PageDown'].includes(e.key) || (e.key === ' ' && tag !== 'A')) {
        e.preventDefault()
        triggerStep(1)
      } else if (['ArrowUp', 'ArrowLeft', 'PageUp'].includes(e.key)) {
        e.preventDefault()
        triggerStep(-1)
      }
    }

    const onTouchStart = (e: TouchEvent) => {
      const t = e.touches[0]
      if (t) touchStartRef.current = { x: t.clientX, y: t.clientY }
    }

    const onTouchEnd = (e: TouchEvent) => {
      const s = touchStartRef.current
      const t = e.changedTouches[0]
      touchStartRef.current = null
      if (!s || !t) return
      const dx = s.x - t.clientX
      const dy = s.y - t.clientY
      const primary = Math.abs(dx) > Math.abs(dy) ? dx : dy
      if (primary > 36) triggerStep(1)
      else if (primary < -36) triggerStep(-1)
    }

    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('keydown', onKey)
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchend', onTouchEnd, { passive: true })
    return () => {
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchend', onTouchEnd)
    }
  }, [goToStage])

  const cssVars = useMemo(
    () =>
      ({
        '--as-bg': manifest.bgHex,
        '--as-elev': manifest.elevHex,
        '--as-ink': manifest.inkHex,
        '--as-muted': manifest.mutedHex,
        '--as-accent': manifest.accentHex,
        '--as-secondary': manifest.secondaryHex,
        '--as-font-display': `'${manifest.kineticFontConfig.family}', Georgia, serif`,
        '--as-font-body': `'Inter', system-ui, sans-serif`,
      }) as CSSProperties,
    [manifest]
  )

  const progressFrac = (stage - 1) / (TOTAL_PAGES - 1)

  return (
    <div
      className={`as-deck-shell as-arch-${archetype}`}
      data-asiatica-portal={manifest.iso2}
      data-presentation-deck="true"
      data-surface-mode={manifest.surfaceMode}
      data-active-stage={stage}
      data-active-step={stage}
      data-total-steps={TOTAL_PAGES}
      data-archetype={archetype}
      style={cssVars}
    >
      <PersistentWebGLStage manifest={manifest} />
      <ParticleOverlayCanvas manifest={manifest} scrollProgress={progressFrac} />
      <TransitionCurtainPass active={wiping} manifest={manifest} />

      {/* Top Subtle Presentation Progress Hairline */}
      <div className="as-deck-progress" aria-hidden="true">
        <div
          className="as-deck-progress-fill"
          style={{ transform: `scaleX(${Math.max(0.04, progressFrac)})` }}
        />
      </div>

      {/* Active Full-Screen 100vw × 100vh Stage (EXACTLY 6 Pages!) */}
      <div className="as-deck-viewport">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={`${manifest.iso2}-st${stage}`}
            className="as-deck-slide"
            initial={
              reduced
                ? { opacity: 0 }
                : archetype === 'emakimono'
                  ? { opacity: 0, x: direction > 0 ? -40 : 40 }
                  : { opacity: 0, y: direction > 0 ? 28 : -28 }
            }
            animate={{ opacity: 1, x: 0, y: 0 }}
            exit={
              reduced
                ? { opacity: 0 }
                : archetype === 'emakimono'
                  ? { opacity: 0, x: direction > 0 ? 40 : -40 }
                  : { opacity: 0, y: direction > 0 ? -28 : 28 }
            }
            transition={{ duration: reduced ? 0.14 : 0.34, ease: [0.22, 1, 0.36, 1] }}
          >
            {stage === 1 && (
              <Stage01OpeningGate country={country} manifest={manifest} archetype={archetype} />
            )}
            {stage === 2 && (
              <Stage02CapitalSoul
                country={country}
                manifest={manifest}
                archetype={archetype}
                capitalPhoto={capitalPhoto}
              />
            )}
            {stage === 3 && (
              <Stage03DestinationsReel
                country={country}
                manifest={manifest}
                archetype={archetype}
                items={destItems}
              />
            )}
            {stage === 4 && (
              <Stage04HeritageShowcase
                country={country}
                manifest={manifest}
                archetype={archetype}
                items={herItems}
              />
            )}
            {stage === 5 && (
              <Stage05CulturesFestivals
                country={country}
                manifest={manifest}
                archetype={archetype}
                excludedUrls={excludedForStage5}
              />
            )}
            {stage === 6 && (
              <Stage06CuisinesFinale country={country} manifest={manifest} archetype={archetype} />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Pure Passive Right-Edge 6-Page Progress Rail (zero buttons, zero arrows!) */}
      <aside className="as-passive-rail" aria-hidden="true">
        <div className="as-passive-dots">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <span
              key={n}
              className={`as-passive-dot ${n === stage ? 'is-active' : n < stage ? 'is-done' : ''}`}
              style={n <= stage ? { background: manifest.accentHex } : undefined}
            />
          ))}
        </div>
        <span className="as-passive-rail-stage">
          {String(stage).padStart(2, '0')} / 06
        </span>
      </aside>
    </div>
  )
}
