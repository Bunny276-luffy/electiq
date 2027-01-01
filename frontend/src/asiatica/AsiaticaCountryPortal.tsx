import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import Lenis from 'lenis'
import { ExternalLink, ShieldCheck } from 'lucide-react'
import type { CountryRecord } from '../types/electiq'
import type { CountryTechManifest } from '../data/asia48TechManifest'
import { getCountryPortal } from '../data/countryCulturalPortals48'
import {
  formatShortCredit,
  getCountryPhotoPool,
  getCountryVideoClipMeta,
  type ResolvedPhoto,
} from '../components/countries/countryMediaResolver'
import { PersistentWebGLStage } from './PersistentWebGLStage'
import { ParticleOverlayCanvas } from './ParticleOverlayCanvas'
import { Stage01OpeningGate } from './stages/Stage01OpeningGate'
import { SplitHorizonPanoramaStage } from '../components/exhibitions/SplitHorizonPanoramaStage'
import { LivingMotionFilmStage } from '../components/exhibitions/LivingMotionFilmStage'
import { ExhibitionRenderer } from '../components/exhibitions/ExhibitionRenderer'
import { MediaVaultLightbox } from '../components/exhibitions/MediaVaultLightbox'
import type { ExhibitionPlate } from '../components/exhibitions/types'
import { KineticDisplayTitle } from '../components/KineticTypography'
import { useMotion } from '../context/MotionContext'
import { forceReleaseOverlayScrollLock } from '../utils/overlayScrollLock'
import '../components/exhibitions/exhibitions.css'
import './asiatica.css'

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

type ChapterId = 'overview' | 'motion-film' | 'destinations' | 'heritage' | 'festivals' | 'cuisine'

const CHAPTERS: Array<{ id: ChapterId; label: string }> = [
  { id: 'overview', label: 'Overview' },
  { id: 'motion-film', label: 'Motion Film' },
  { id: 'destinations', label: 'Destinations' },
  { id: 'heritage', label: 'Heritage' },
  { id: 'festivals', label: 'Festivals' },
  { id: 'cuisine', label: 'Cuisine' },
]

function parseInitialChapter(pathname: string): ChapterId | null {
  if (/\/(capital|soul)\/?$/.test(pathname)) return 'overview'
  if (/\/(motion-film|film|video)\/?$/.test(pathname)) return 'motion-film'
  if (/\/(destinations|regions|divisions)\/?$/.test(pathname)) return 'destinations'
  if (/\/(heritage|rules)\/?$/.test(pathname)) return 'heritage'
  if (/\/(culture|crafts|festivals|formation)\/?$/.test(pathname)) return 'festivals'
  if (/\/(almanac|cuisine|cuisines)\/?$/.test(pathname)) return 'cuisine'
  return null
}

function pickCapitalPhoto(
  capital: string,
  portalCapitalPhoto:
    | { title: string; url: string; width: number; height: number; author: string; license: string; commonsPage: string }
    | undefined,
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

const HERITAGE_HEADLINES = [
  'Sacred & Architectural Lineage',
  'Living Stone & Memory',
  'Citadels, Sanctuaries & Vaults',
  'Monumental Craft in Stone & Light',
  'Timeless Places of Heritage',
  'Enduring Architectural Voices',
]

export interface AsiaticaCountryPortalProps {
  country: CountryRecord
  manifest: CountryTechManifest
}

/**
 * ASIATICA // 48 — Single Continuous Long-Scroll Monograph Page
 * • Initial 100vh Opening Gate curtain on arrival (scrollY === 0 lock, dismissed on first scroll/click)
 * • Fluid Lenis vertical scrolling down Overview → 16:9 Living Motion Film → Destinations → Heritage → Festivals → Cuisine
 * • Zero locked 100vh slide hijacks, zero squished slivers, zero tilted overlaps
 * • Balanced 3-column Festivals row & 2×2 Cuisines spread
 * • Full click-to-open MediaVaultLightbox on every photograph
 */
export function AsiaticaCountryPortal({ country, manifest }: AsiaticaCountryPortalProps) {
  const location = useLocation()
  const { reduced } = useMotion()
  const archetype = useMemo(() => getVisualArchetype(manifest), [manifest])
  const portal = useMemo(() => getCountryPortal(country.iso2), [country.iso2])
  const pool = useMemo(() => getCountryPhotoPool(country), [country])
  const clipMeta = useMemo(() => getCountryVideoClipMeta(country.iso2), [country.iso2])

  const heroPhoto = useMemo(
    () => pool[portal.heroMedia.imageKey] ?? pool.SP ?? pool.LM,
    [pool, portal.heroMedia.imageKey]
  )

  const capitalPhoto = useMemo(
    () => pickCapitalPhoto(portal.capital, portal.capitalPhoto, heroPhoto.url, pool),
    [portal.capital, portal.capitalPhoto, heroPhoto.url, pool]
  )

  // Deduplicated Destinations (5 full-frame plates)
  const destPlates = useMemo<ExhibitionPlate[]>(() => {
    const reserved = new Set<string>([heroPhoto.url, capitalPhoto.url])
    const seen = new Set<string>()
    const out: ExhibitionPlate[] = []

    const pushPlate = (
      id: string,
      title: string,
      region: string,
      season: string,
      insight: string,
      p: ResolvedPhoto
    ) => {
      if (seen.has(p.url)) return
      seen.add(p.url)
      out.push({
        id,
        kicker: `#${String(out.length + 1).padStart(2, '0')} · ${region} · ${season}`,
        title,
        description: insight,
        url: p.url,
        alt: title,
        credit: formatShortCredit(p),
        commonsPage: p.commonsPage,
        license: p.license,
      })
    }

    for (const mv of portal.mostVisited5) {
      const p = pool[mv.photoKey] ?? pool.LM
      if (country.iso2 === 'IN' && mv.rank === '#01' && portal.destTajPhoto?.url) {
        const dt = portal.destTajPhoto
        pushPlate(mv.slotId, mv.photoTitle, mv.regionBadge, mv.bestSeason, mv.insight, {
          key: 'SP',
          title: dt.title,
          url: dt.url,
          width: dt.width,
          height: dt.height,
          author: dt.author,
          license: dt.license,
          commonsPage: dt.commonsPage,
        })
        continue
      }
      if (reserved.has(p.url)) continue
      pushPlate(mv.slotId, mv.photoTitle, mv.regionBadge, mv.bestSeason, mv.insight, p)
    }

    if (out.length < 5) {
      for (const p of Object.values(pool)) {
        if (out.length >= 5) break
        if (reserved.has(p.url) || seen.has(p.url)) continue
        pushPlate(`dest-fill-${p.key}`, p.title, portal.subregion, portal.bestSeason, portal.overview, p)
      }
    }
    return out.slice(0, 5)
  }, [country.iso2, portal, pool, heroPhoto.url, capitalPhoto.url])

  // Deduplicated Heritage (4 full-frame plates)
  const heritagePlates = useMemo<ExhibitionPlate[]>(() => {
    const reserved = new Set<string>([heroPhoto.url, capitalPhoto.url])
    const destSet = new Set(destPlates.map((d) => d.url))
    const seen = new Set<string>()
    const primary: ExhibitionPlate[] = []
    const secondary: ExhibitionPlate[] = []

    for (const h of portal.heritageSites5) {
      const p = pool[h.photoKey] ?? pool.SP ?? pool.LM
      if (reserved.has(p.url) || seen.has(p.url)) continue
      seen.add(p.url)
      const plate: ExhibitionPlate = {
        id: h.slotId,
        kicker: `${h.roman} · ${h.era}`,
        title: h.photoTitle,
        description: h.significance,
        url: p.url,
        alt: h.photoTitle,
        badge: h.isUnesco ? 'UNESCO' : undefined,
        credit: formatShortCredit(p),
        commonsPage: p.commonsPage,
        license: p.license,
      }
      if (destSet.has(p.url)) secondary.push(plate)
      else primary.push(plate)
    }

    for (const p of Object.values(pool)) {
      if (primary.length >= 4) break
      if (reserved.has(p.url) || destSet.has(p.url) || seen.has(p.url)) continue
      seen.add(p.url)
      const romans = ['I', 'II', 'III', 'IV', 'V']
      primary.push({
        id: `her-fill-${p.key}`,
        kicker: `${romans[primary.length] ?? 'V'} · ${portal.subregion}`,
        title: p.title,
        description: portal.capitalStory,
        url: p.url,
        alt: p.title,
        credit: formatShortCredit(p),
        commonsPage: p.commonsPage,
        license: p.license,
      })
    }

    return [...primary, ...secondary].slice(0, 4)
  }, [portal, pool, heroPhoto.url, capitalPhoto.url, destPlates])

  // Festivals (clean 3-column row, excludes Stages 01–04 URLs when picking fallbacks)
  const festivalPlates = useMemo<ExhibitionPlate[]>(() => {
    const usedSoFar = new Set<string>([heroPhoto.url, capitalPhoto.url])
    destPlates.forEach((d) => usedSoFar.add(d.url))
    heritagePlates.forEach((h) => usedSoFar.add(h.url))
    const unusedPool = Object.values(pool).filter((p) => !usedSoFar.has(p.url))
    const fallbackList = unusedPool.length > 0 ? unusedPool : Object.values(pool)
    let fbIdx = 0

    return portal.festivals.slice(0, 3).map((f, i) => {
      let url = f.photoUrl
      let credit = f.credit
      let commonsPage = f.commonsPage
      if (!url) {
        const fb = fallbackList[fbIdx % fallbackList.length] ?? pool.LM
        url = fb.url
        credit = formatShortCredit(fb)
        commonsPage = fb.commonsPage
        fbIdx++
      }
      return {
        id: `${country.iso2}-fest-${i}`,
        kicker: `${String(i + 1).padStart(2, '0')} · ${f.season}`,
        title: f.name,
        description: f.celebration,
        url,
        alt: `${f.name} — ${country.name}`,
        credit,
        commonsPage,
        license: f.license,
      }
    })
  }, [country.iso2, country.name, portal.festivals, pool, heroPhoto.url, capitalPhoto.url, destPlates, heritagePlates])

  // Cuisines (balanced 2×2 spread = 4 items)
  const cuisinePlates = useMemo<ExhibitionPlate[]>(() => {
    return (portal.cuisines ?? []).slice(0, 4).map((dish, idx) => ({
      id: `${country.iso2}-dish-${idx}`,
      kicker: `${String(idx + 1).padStart(2, '0')} · ${dish.regionOrOrigin}`,
      title: dish.name,
      description: dish.description,
      url: dish.photoUrl || pool.LM.url,
      alt: `${dish.name} — ${country.name}`,
      credit: dish.credit,
      commonsPage: dish.commonsPage,
      license: dish.license,
    }))
  }, [country.iso2, country.name, portal.cuisines, pool.LM.url])

  // Unified lightbox state across every photograph on the page
  const [lightboxState, setLightboxState] = useState<{ items: ExhibitionPlate[]; index: number } | null>(null)
  const openLightbox = useCallback((items: ExhibitionPlate[], index: number) => {
    if (items.length === 0) return
    setLightboxState({ items, index })
  }, [])

  const heroPlate = useMemo<ExhibitionPlate>(
    () => ({
      id: `${country.iso2}-hero`,
      kicker: `${manifest.subregion} · ${portal.capital}`,
      title: portal.heroMedia.imageTitle,
      description: portal.tagline,
      url: heroPhoto.url,
      alt: portal.heroMedia.imageTitle,
      credit: formatShortCredit(heroPhoto),
      commonsPage: heroPhoto.commonsPage,
      license: heroPhoto.license,
    }),
    [country.iso2, manifest.subregion, portal.capital, portal.heroMedia.imageTitle, portal.tagline, heroPhoto]
  )

  const capitalPlate = useMemo<ExhibitionPlate>(
    () => ({
      id: `${country.iso2}-capital`,
      kicker: `Capital · ${portal.capital}`,
      title: capitalPhoto.title,
      description: portal.capitalStory,
      url: capitalPhoto.url,
      alt: capitalPhoto.title,
      credit: formatShortCredit(capitalPhoto),
      commonsPage: capitalPhoto.commonsPage,
      license: capitalPhoto.license,
    }),
    [country.iso2, portal.capital, portal.capitalStory, capitalPhoto]
  )

  // Initial 100vh Opening Gate Curtain — dismissed on first scroll/wheel/key/touch/click
  const initialDeepChapter = parseInitialChapter(location.pathname)
  const [curtainDismissed, setCurtainDismissed] = useState<boolean>(() => Boolean(initialDeepChapter))
  const [scrollProgress, setScrollProgress] = useState(0)
  const [activeChapter, setActiveChapter] = useState<ChapterId>(initialDeepChapter ?? 'overview')
  const lenisRef = useRef<Lenis | null>(null)
  const curtainDismissedRef = useRef(curtainDismissed)
  curtainDismissedRef.current = curtainDismissed

  // Ensure any lingering global overlay lock is released & unlock natural vertical scrolling
  useEffect(() => {
    forceReleaseOverlayScrollLock()
    document.documentElement.style.overflow = ''
    document.body.style.overflow = ''
    return () => {
      document.documentElement.style.overflow = ''
      document.body.style.overflow = ''
    }
  }, [])

  // Reset state on country navigation
  useEffect(() => {
    const deep = parseInitialChapter(location.pathname)
    setCurtainDismissed(Boolean(deep))
    curtainDismissedRef.current = Boolean(deep)
    setActiveChapter(deep ?? 'overview')
    setScrollProgress(0)
    setLightboxState(null)
    window.scrollTo(0, 0)
  }, [country.iso2, location.pathname])

  // Page title
  useEffect(() => {
    document.title = `${country.name} (${manifest.nativeName}) — ASIATICA // 48`
    return () => {
      document.title = 'ASIATICA // 48 — Spatial Cultural Anthology of Asia'
    }
  }, [country.name, manifest.nativeName])

  // Initialize Lenis smooth vertical scrolling (continuous long-scroll, zero 100vh slide hijack!)
  useEffect(() => {
    if (reduced || typeof window === 'undefined') return
    let lenis: Lenis | null = null
    let rafId = 0
    try {
      lenis = new Lenis({
        duration: 1.05,
        easing: (t) => 1 - Math.pow(1 - t, 3),
        smoothWheel: true,
        touchMultiplier: 1.4,
      })
      lenisRef.current = lenis
      ;(window as unknown as { __electiqLenis?: Lenis | null }).__electiqLenis = lenis

      const raf = (time: number) => {
        lenis?.raf(time)
        rafId = window.requestAnimationFrame(raf)
      }
      rafId = window.requestAnimationFrame(raf)
    } catch {
      lenisRef.current = null
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId)
      lenis?.destroy()
      lenisRef.current = null
      if ((window as unknown as { __electiqLenis?: Lenis | null }).__electiqLenis === lenis) {
        ;(window as unknown as { __electiqLenis?: Lenis | null }).__electiqLenis = null
      }
    }
  }, [reduced, country.iso2])

  // Hold scrollY === 0 while the initial 100vh Opening Gate is visible, dismiss on first gesture!
  useEffect(() => {
    if (curtainDismissed) return
    window.scrollTo(0, 0)
    lenisRef.current?.stop?.()

    const dismiss = () => {
      if (curtainDismissedRef.current) return
      curtainDismissedRef.current = true
      setCurtainDismissed(true)
      window.scrollTo(0, 0)
      lenisRef.current?.start?.()
    }

    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) < 8) return
      e.preventDefault()
      dismiss()
    }
    const onTouchMove = () => dismiss()
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      if (['ArrowDown', 'PageDown', ' ', 'Enter', 'Escape'].includes(e.key)) {
        e.preventDefault()
        dismiss()
      }
    }

    const prevOv = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('touchmove', onTouchMove, { passive: true })
    window.addEventListener('keydown', onKey)

    return () => {
      document.body.style.overflow = prevOv
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('touchmove', onTouchMove)
      window.removeEventListener('keydown', onKey)
      lenisRef.current?.start?.()
    }
  }, [curtainDismissed])

  // Scroll to deep-linked chapter on initial load (e.g. /country/IN/destinations)
  useEffect(() => {
    const deep = parseInitialChapter(location.pathname)
    if (!deep || deep === 'overview') return
    const timer = window.setTimeout(() => {
      const el = document.getElementById(deep)
      if (!el) return
      if (lenisRef.current) lenisRef.current.scrollTo(el, { offset: -76, immediate: true })
      else el.scrollIntoView({ behavior: 'auto', block: 'start' })
    }, 120)
    return () => window.clearTimeout(timer)
  }, [location.pathname, country.iso2])

  // Continuous scroll progress hairline + active chapter spy
  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight)
      setScrollProgress(Math.max(0, Math.min(1, window.scrollY / maxScroll)))

      const probeY = window.scrollY + 220
      let current: ChapterId = 'overview'
      for (const ch of CHAPTERS) {
        const el = document.getElementById(ch.id)
        if (el && el.offsetTop <= probeY) {
          current = ch.id
        }
      }
      setActiveChapter(current)
    }

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [country.iso2, curtainDismissed])

  const jumpToChapter = useCallback((id: ChapterId) => {
    if (!curtainDismissedRef.current) {
      curtainDismissedRef.current = true
      setCurtainDismissed(true)
      lenisRef.current?.start?.()
    }
    setActiveChapter(id)
    window.setTimeout(() => {
      const el = document.getElementById(id)
      if (!el) return
      if (lenisRef.current) {
        lenisRef.current.scrollTo(el, { offset: -84, duration: 0.9 })
      } else {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    }, 30)
  }, [])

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

  const destMethod = manifest.pageMethods[1]
  const heritageMethod = manifest.pageMethods[2]
  const heritageHeading = HERITAGE_HEADLINES[manifest.order % HERITAGE_HEADLINES.length]

  return (
    <div
      className={`as-long-shell as-arch-${archetype}`}
      data-asiatica-portal={manifest.iso2}
      data-long-scroll-portal="true"
      data-surface-mode={manifest.surfaceMode}
      data-archetype={archetype}
      data-curtain-active={curtainDismissed ? 'false' : 'true'}
      style={cssVars}
    >
      <PersistentWebGLStage manifest={manifest} />
      <ParticleOverlayCanvas manifest={manifest} scrollProgress={scrollProgress} />

      {/* Razor-Thin Continuous Top Scroll-Progress Hairline */}
      <div className="as-scroll-progress" aria-hidden="true">
        <div
          className="as-scroll-progress-fill"
          style={{ transform: `scaleX(${Math.max(0.02, scrollProgress)})` }}
        />
      </div>

      {/* Subtle Floating Quick-Jump Chapter Anchors */}
      <nav className="as-chapter-nav" aria-label={`${country.name} chapter navigation`}>
        {CHAPTERS.map((ch) => (
          <button
            key={ch.id}
            type="button"
            className={`as-chapter-pill ${activeChapter === ch.id ? 'is-active' : ''}`}
            onClick={() => jumpToChapter(ch.id)}
            aria-current={activeChapter === ch.id ? 'location' : undefined}
          >
            {ch.label}
          </button>
        ))}
      </nav>

      {/* Initial 100vh Opening Gate Curtain (dismissed on first scroll/click) */}
      <AnimatePresence>
        {!curtainDismissed && (
          <motion.div
            key={`${manifest.iso2}-curtain`}
            className="as-curtain-overlay"
            initial={{ opacity: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: '-8%' }}
            transition={{ duration: reduced ? 0.16 : 0.55, ease: [0.22, 1, 0.36, 1] }}
            onClick={() => jumpToChapter('overview')}
          >
            <Stage01OpeningGate
              country={country}
              manifest={manifest}
              archetype={archetype}
              onOpenHeroLightbox={() => openLightbox([heroPlate], 0)}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Single Seamless Continuous Long-Scroll Monograph */}
      <article className="as-long-article" aria-hidden={!curtainDismissed ? true : undefined}>
        {/* 01 — Compact Hero Masthead + Capital & Civilizational Soul */}
        <section id="overview" className="as-long-section as-long-overview" data-stage="1" data-chapter="overview">
          <div className="as-long-hero-banner">
            <button
              type="button"
              className="ex-plate-btn as-long-hero-btn"
              onClick={() => openLightbox([heroPlate], 0)}
              aria-label={`View full photograph: ${heroPlate.title}`}
            >
              <div className="as-long-hero-frame">
                <img
                  src={heroPhoto.url}
                  alt={portal.heroMedia.imageTitle}
                  className="as-cover-img"
                  loading="eager"
                  decoding="sync"
                />
                <div className="as-long-hero-scrim" aria-hidden="true" />
              </div>
            </button>
            <div className="as-long-hero-heading">
              <div className="as-s1-eyebrow">
                <img src={country.images.flag.url} alt={`Flag of ${country.name}`} className="as-flag" />
                <span className="as-kicker">{manifest.subregion} · {portal.capital}</span>
              </div>
              <KineticDisplayTitle as="h1" immediate className="as-long-h1">
                {country.name}
              </KineticDisplayTitle>
              <div className="as-s1-native notranslate" translate="no" style={{ color: manifest.accentHex }}>
                {manifest.nativeName}
              </div>
              <p className="as-long-tagline">{portal.tagline}</p>
            </div>
          </div>

          <div className="as-long-capital-wrap" data-stage="2">
            <SplitHorizonPanoramaStage
              capital={portal.capital}
              capitalStory={portal.capitalStory}
              overview={portal.overview}
              scripts={portal.scripts}
              languagesLabel={portal.languagesLabel}
              bestSeason={portal.bestSeason}
              leadPhoto={capitalPhoto}
              archetype={archetype}
              countryIso2={country.iso2}
              reduced={reduced}
              onOpenCapitalLightbox={() => openLightbox([capitalPlate], 0)}
            />
          </div>
        </section>

        {/* 02 — Prominent Un-Dimmed 16:9 Living Motion Film Stage */}
        <section id="motion-film" className="as-long-section as-long-film-section" data-chapter="motion-film">
          <header className="as-long-section-header">
            <span className="as-kicker">02 · Living Motion Film</span>
            <KineticDisplayTitle as="h2" immediate className="as-stage-title-sm">
              {`${country.name} in Motion`}
            </KineticDisplayTitle>
            <p className="as-long-section-sub">
              {clipMeta?.isVerifiedScenic
                ? 'Verified scenic ambient loop sourced from Wikimedia Commons.'
                : 'Curated 16:9 optical parallax cinema plate rendered over a verified high-resolution landscape.'}
            </p>
          </header>

          <LivingMotionFilmStage
            iso2={country.iso2}
            countryName={country.name}
            clip={clipMeta}
            fallbackImageUrl={heroPhoto.url}
            fallbackTitle={portal.heroMedia.imageTitle}
            fallbackCredit={formatShortCredit(heroPhoto)}
            accentHex={manifest.accentHex}
            reduced={reduced}
          />
        </section>

        {/* 03 — Iconic & Most-Visited Destinations (varied image-safe choreography) */}
        <section
          id="destinations"
          className="as-long-section"
          data-stage="3"
          data-chapter="destinations"
          data-visual-method={destMethod}
          data-destinations-bento={country.iso2}
        >
          <header className="as-long-section-header">
            <span className="as-kicker">03 · Iconic &amp; Most-Visited Destinations</span>
            <KineticDisplayTitle as="h2" immediate className="as-stage-title-sm">
              {`${country.name} — Signature Horizons`}
            </KineticDisplayTitle>
          </header>

          <ExhibitionRenderer
            method={destMethod}
            items={destPlates}
            accentHex={manifest.accentHex}
            secondaryHex={manifest.secondaryHex}
            stageKey={`${country.iso2}-dest`}
            reduced={reduced}
            nativeHint={manifest.nativeName}
            onOpenLightbox={(_p, idx, list) => openLightbox(list, idx)}
          />
        </section>

        {/* 04 — Architectural & Cultural Heritage (distinct image-safe choreography) */}
        <section
          id="heritage"
          className="as-long-section"
          data-stage="4"
          data-chapter="heritage"
          data-visual-method={heritageMethod}
          data-heritage-gallery={country.iso2}
        >
          <header className="as-long-section-header">
            <span className="as-kicker">04 · Architectural &amp; Cultural Heritage</span>
            <KineticDisplayTitle as="h2" immediate className="as-stage-title-sm">
              {heritageHeading}
            </KineticDisplayTitle>
          </header>

          <ExhibitionRenderer
            method={heritageMethod}
            items={heritagePlates}
            accentHex={manifest.accentHex}
            secondaryHex={manifest.secondaryHex}
            stageKey={`${country.iso2}-her`}
            reduced={reduced}
            nativeHint={manifest.nativeName}
            onOpenLightbox={(_p, idx, list) => openLightbox(list, idx)}
          />
        </section>

        {/* 05 — Living Cultures, Crafts & Festivals (clean 3-column row) */}
        <section id="festivals" className="as-long-section" data-stage="5" data-chapter="festivals">
          <header className="as-long-section-header">
            <span className="as-kicker">05 · Living Cultures, Crafts &amp; Festivals</span>
            <KineticDisplayTitle as="h2" immediate className="as-stage-title-sm">
              {portal.livingCrafts.name}
            </KineticDisplayTitle>
            <p className="as-long-section-sub">{portal.livingCrafts.summary}</p>
          </header>

          <div className="ex-festival-grid" data-festivals-grid={country.iso2}>
            {festivalPlates.map((item, idx) => (
              <motion.article
                key={item.id}
                className="ex-grid-card"
                initial={reduced ? undefined : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.14 }}
                transition={{ duration: 0.42, delay: idx * 0.06, ease: [0.22, 1, 0.36, 1] }}
              >
                <button
                  type="button"
                  className="ex-plate-btn"
                  onClick={() => openLightbox(festivalPlates, idx)}
                  aria-label={`View full photograph: ${item.title}`}
                >
                  <div className="ex-frame-16x10">
                    <img src={item.url} alt={item.alt} className="as-cover-img" loading="lazy" decoding="async" />
                  </div>
                </button>
                <div className="ex-plate-copy">
                  <span className="as-kicker">{item.kicker}</span>
                  <h3 className="ex-plate-title">{item.title}</h3>
                  <p className="ex-plate-desc">{item.description}</p>
                  {item.credit && <span className="as-credit-mini">{item.credit}</span>}
                </div>
              </motion.article>
            ))}
          </div>
        </section>

        {/* 06 — National Cuisines (balanced 2×2 culinary spread) & Official Portals Finale */}
        <section id="cuisine" className="as-long-section as-long-finale" data-stage="6" data-chapter="cuisine">
          <header className="as-long-section-header is-row">
            <div>
              <span className="as-kicker">06 · National Cuisines &amp; Official Portals</span>
              <KineticDisplayTitle as="h2" immediate className="as-stage-title-sm">
                {`Taste of ${country.name}`}
              </KineticDisplayTitle>
            </div>
            <div className="as-s6-header-links">
              <span className="as-kicker-row">
                <ShieldCheck size={12} aria-hidden="true" />
                <span className="as-kicker">Official Portals</span>
              </span>
              <div className="as-s6-link-row">
                {portal.officialSources.slice(0, 3).map((src) => (
                  <a
                    key={src.url}
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="as-official-pill"
                  >
                    <span>{src.authority}</span>
                    <ExternalLink size={11} aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>
          </header>

          <div className="ex-cuisine-grid" data-cuisines-grid={country.iso2}>
            {cuisinePlates.map((item, idx) => (
              <motion.article
                key={item.id}
                className="ex-grid-card"
                initial={reduced ? undefined : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.14 }}
                transition={{ duration: 0.42, delay: (idx % 2) * 0.06, ease: [0.22, 1, 0.36, 1] }}
              >
                <button
                  type="button"
                  className="ex-plate-btn"
                  onClick={() => openLightbox(cuisinePlates, idx)}
                  aria-label={`View full photograph: ${item.title}`}
                >
                  <div className="ex-frame-16x10">
                    <img src={item.url} alt={item.alt} className="as-cover-img" loading="lazy" decoding="async" />
                  </div>
                </button>
                <div className="ex-plate-copy">
                  <span className="as-kicker">{item.kicker}</span>
                  <h3 className="ex-plate-title">{item.title}</h3>
                  <p className="ex-plate-desc">{item.description}</p>
                  {item.credit && <span className="as-credit-mini">{item.credit}</span>}
                </div>
              </motion.article>
            ))}
          </div>

          {portal.conclusion && (
            <footer className="as-long-conclusion">
              <blockquote className="as-lead-prose">{portal.conclusion.quote}</blockquote>
              <p className="as-body-prose" style={{ marginTop: 10 }}>{portal.conclusion.reflection}</p>
            </footer>
          )}
        </section>
      </article>

      <MediaVaultLightbox
        items={lightboxState?.items ?? []}
        activeIndex={lightboxState?.index ?? null}
        onClose={() => setLightboxState(null)}
        onChangeIndex={(nextIdx) =>
          setLightboxState((prev) => (prev ? { ...prev, index: nextIdx } : prev))
        }
      />
    </div>
  )
}
