import { describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { ThemeProvider } from '../context/ThemeContext'
import { MotionProvider } from '../context/MotionContext'
import { App } from '../App'
import { AsiaGlobe3D } from '../components/AsiaGlobe3D'
import { Canvas2DGlobe3D } from '../components/Canvas2DGlobe3D'
import { GlobalAtlasPreloader } from '../components/GlobalAtlasPreloader'
import { ALL_COUNTRIES, EMB_MODELS, formatCleanAdminSentence, getCleanAdminPair, wcagContrast } from '../data/electoralData'
import { ASIA_GEO, MODEL_PALETTE } from '../data/asiaGeoData'
import { ALL_ART_ISO2, getCountryArt, TOPOLOGY_LIST } from '../data/countryArtManifest'
import { ALL_TEXTURE_ISO2, contrastRatio, getCountryTexture } from '../data/countryCulturalTextures'
import { ALL_BLUEPRINT_ISO2 } from '../data/countryPageFormations'
import { ALL_COUNTRY_SPECS_48, ALL_SPEC_ISO2, getCountrySpec, specContrastRatio } from '../components/countries/registry'
import { ALL_ATMOSPHERIC_ISO2, getCountryAtmospheric } from '../data/countryAtmospherics48'
import { computeClampedTooltipPosition } from '../components/AsiaVectorMapSection'
import { classifyScriptDirection, interpolatePolygons, resamplePolygonPoints } from '../utils/pathMorph'

function renderAt(path: string) {
  return render(
    <ThemeProvider>
      <MotionProvider>
        <MemoryRouter initialEntries={[path]}>
          <App />
        </MemoryRouter>
      </MotionProvider>
    </ThemeProvider>
  )
}

describe('ElectIQ // SOVEREIGN 48 — Architectural Scrollytelling & Zero-Animal Suite', () => {
  it('bundles 48 Natural Earth 50m polygons, ZERO wildlife slots, 48 heritage architecture sites, and KZ 145 Kurultai', () => {
    expect(ASIA_GEO.features.length).toBe(48)
    const geoIsos = new Set(ASIA_GEO.features.map((f) => f.id))
    const bannedFauna = /\b(fauna|wildlife|animal|panda|bengal tiger|golden steppe eagle|snow leopard|mouflon|markhor|oryx|takin)\b/i
    for (const c of ALL_COUNTRIES) {
      expect(geoIsos.has(c.iso2)).toBe(true)
      expect(typeof c.data_as_of).toBe('string')
      expect('wildlife' in c.images).toBe(false)
      expect(c.specialty).toBeDefined()
      expect(c.specialty!.http_status).toBe(200)
      expect(c.specialty!.width).toBeGreaterThanOrEqual(1200)
      expect(`${c.specialty!.category} ${c.specialty!.title} ${c.specialty!.subtitle}`).not.toMatch(bannedFauna)
    }
    const kz = ALL_COUNTRIES.find((c) => c.iso2 === 'KZ')!
    expect(kz.legislature.structure).toBe('Unicameral')
    expect(kz.legislature.elected_seats).toBe(145)
    expect(kz.legislature.chambers[0].name).toBe('Kurultai')
    const inRec = ALL_COUNTRIES.find((c) => c.iso2 === 'IN')!
    expect(inRec.specialty!.title).toMatch(/Taj Mahal/i)
    const cnRec = ALL_COUNTRIES.find((c) => c.iso2 === 'CN')!
    expect(cnRec.specialty!.title).toMatch(/Forbidden City|Great Wall/i)
    expect(cnRec.specialty!.photo_url).not.toMatch(/20090529_Great_Wall_8185/)
    const joRec = ALL_COUNTRIES.find((c) => c.iso2 === 'JO')!
    expect(joRec.specialty!.photo_url).not.toMatch(/Al_khazneh/)
    expect(joRec.specialty!.photo_url).toMatch(/petra|Wadi_Rum/i)
  })

  it('produces zero duplicate admin unit strings across all 48 Asian countries', () => {
    for (const c of ALL_COUNTRIES) {
      const pair = getCleanAdminPair(c)
      expect(pair.headline.toLowerCase()).not.toBe(pair.detail.toLowerCase())
      expect(pair.headline.toLowerCase().includes(pair.detail.toLowerCase())).toBe(false)
      const sentence = formatCleanAdminSentence(c)
      expect(sentence).not.toMatch(/\((\w+)\)\s*\(\1\)/i)
      expect(sentence).not.toMatch(/Regions\s*\(Regions/i)
    }
    const sa = ALL_COUNTRIES.find((c) => c.iso2 === 'SA')!
    expect(formatCleanAdminSentence(sa)).toBe('13 Administrative Regions (Emirates)')
  })

  it('maintains WCAG >= 4.5:1 contrast across ALL 48 themes, manifest configs, and governance badges', () => {
    expect(ALL_ART_ISO2.length).toBe(48)
    expect(TOPOLOGY_LIST.length).toBe(12)
    const materials = new Set<string>()
    for (const c of ALL_COUNTRIES) {
      expect(wcagContrast(c.theme.light.primary_hex, '#ffffff')).toBeGreaterThanOrEqual(4.5)
      expect(wcagContrast(c.theme.dark.primary_hex, '#0b0f19')).toBeGreaterThanOrEqual(4.5)
      const art = getCountryArt(c)
      materials.add(art.material)
      expect(wcagContrast(art.accentLight, '#ffffff')).toBeGreaterThanOrEqual(4.5)
      expect(wcagContrast(art.accentLight, '#f7f4ec')).toBeGreaterThanOrEqual(4.5)
      expect(wcagContrast(art.accentDark, '#070d19')).toBeGreaterThanOrEqual(4.5)
      expect(wcagContrast(art.accentDark, '#0d1526')).toBeGreaterThanOrEqual(4.5)
    }
    expect(materials.size).toBe(48)
    for (const m of EMB_MODELS) {
      const pal = MODEL_PALETTE[m]
      expect(wcagContrast(pal.badge, '#f7f4ec')).toBeGreaterThanOrEqual(4.5)
      expect(wcagContrast(pal.badgeDark, '#111622')).toBeGreaterThanOrEqual(4.5)
    }
  })

  it('renders 14-chapter 3–4 monument mosaic showreel, border-only PAUSE-free 3D globe, clean TopNav, 98s flag ribbon, and lag-free 3D ring', () => {
    const { container, unmount } = renderAt('/')

    // Verify 14-chapter 3–4 monument mosaic showreel (~20.3s total, zero overlap, zero PAUSE button on globe)
    const preloader = container.querySelector('[data-global-opening="true"]') as HTMLElement | null
    expect(preloader).not.toBeNull()
    expect(preloader?.style.zIndex).toBe('9999')
    expect(preloader?.getAttribute('data-overture-mode')).toBe('living-atlas-mosaic')
    expect(preloader?.getAttribute('data-preloader-duration-ms')).toBe('20300')
    expect(preloader?.getAttribute('data-chapter-count')).toBe('14')
    expect(preloader?.getAttribute('data-reel-count')).toBe('48')
    expect(preloader?.querySelectorAll('.la-tile').length).toBeGreaterThanOrEqual(3)
    expect(preloader?.querySelectorAll('.la-tile').length).toBeLessThanOrEqual(4)
    expect(preloader?.querySelector('[data-fullbleed-stage="true"]')).not.toBeNull()
    expect(preloader?.querySelector('[data-country-silhouette="IN"] svg path')).not.toBeNull()
    expect(preloader?.querySelector('.la-horizon-track')).not.toBeNull()
    expect(preloader?.querySelector('[data-skip-showreel="true"]')).not.toBeNull()
    expect(preloader?.textContent).toMatch(/ElectIQ/i)
    expect(preloader?.textContent).toMatch(/Taj Mahal/i)
    fireEvent.wheel(window, { deltaY: 120 })
    expect(window.scrollY).toBe(0)

    expect(screen.getByRole('heading', { level: 1, name: /The Living Atlas/i })).toBeInTheDocument()
    // Rich architectural cartographic depth inside hero backdrop
    expect(container.querySelector('.ll-hero-carto-bg')).not.toBeNull()
    // Strictly ZERO Learn & Quiz, Ask AI, Small States, Spotlight, or redundant 3D ROTATING GLOBE label
    expect(container.textContent).not.toMatch(/Learn & Quiz|Ask AI|Small States|SPOTLIGHT|3D ROTATING GLOBE/i)
    expect(container.querySelector('.axe-spotlight')).toBeNull()
    expect(container.querySelector('.asia-map-micro-bar')).toBeNull()

    // Single compact flags-only ribbon (ZERO second monument row; 98s CSS glide)
    expect(container.querySelector('[data-single-flag-ribbon="true"]')).not.toBeNull()
    expect(container.querySelectorAll('.single-flag-chip').length).toBe(96)
    expect(container.querySelector('.heritage-ribbon')).toBeNull()

    // Global audio placeholder slot (GLOBAL-AUDIO-00 / 00-ASIA-AUDIO) cleanly integrated on Hub
    const globalAudioSlot = container.querySelector('[data-slot-id="GLOBAL-AUDIO-00"]')
    expect(globalAudioSlot).not.toBeNull()
    expect(globalAudioSlot?.getAttribute('data-slot-kind')).toBe('audio')
    expect(globalAudioSlot?.textContent).toMatch(/00-ASIA-AUDIO/)

    // True 3D Curved Cylindrical Ring Carousel (48 cards with 3D translate3d + rotateY) & NO 01 / 48 counter
    const ring = container.querySelector('[data-cylindrical-ring="true"]')
    expect(ring).not.toBeNull()
    expect(container.querySelector('[data-explorer-counter]')).toBeNull()
    expect(container.querySelector('.gallery-counter')).toBeNull()
    expect(container.querySelector('.atlas-directory-section')).toBeNull()
    expect(container.querySelector('.hairline-directory')).toBeNull()
    const ringCards = container.querySelectorAll('.cyl-ring-card')
    expect(ringCards.length).toBe(48)
    expect(ringCards[0].getAttribute('style')).toMatch(/translate3d\([^)]+\)\s*rotateY\(/)
    expect(container.querySelectorAll('.axe-plate-minimap svg').length).toBe(48)
    expect(container.querySelectorAll('.asia-map-country').length).toBe(48)
    expect(container.querySelectorAll('[data-sovereign-pin]').length).toBeGreaterThanOrEqual(10)

    // Docked inspector lives outside map polygons with locked shake-free dimensions
    expect(container.querySelector('.map-cmd-grid.is-locked-height')).not.toBeNull()
    expect(container.querySelector('[data-map-docked-inspector="true"].is-locked-height')).not.toBeNull()
    expect(container.querySelector('.asia-map-floating-tooltip')).toBeNull()

    // Verify AE has zero airplane filenames and AF has zero Darul Aman pedestrians
    const aeRec = ALL_COUNTRIES.find((c) => c.iso2 === 'AE')!
    const afRec = ALL_COUNTRIES.find((c) => c.iso2 === 'AF')!
    expect(aeRec.images.landmark.url.toLowerCase()).not.toMatch(/airbus|boeing|etihad|aircraft|plane/)
    expect(aeRec.images.landmark.url).toMatch(/Al_Jahili_Fort/)
    expect(afRec.images.landmark.url).not.toMatch(/Darulaman_palace/)
    expect(afRec.images.landmark.url).toMatch(/Blue_Mosque|citadel_Herat/)

    // Verify border-only Canvas2DGlobe3D exposes NASA texture spherical renderer with ZERO pointer dots & disabled country hover/click
    expect(typeof AsiaGlobe3D).toBe('function')
    const c2d = render(
      <MotionProvider>
        <Canvas2DGlobe3D
          activeModel="ALL"
          multiverseMode="globe"
          paused={true}
        />
      </MotionProvider>
    )
    expect(c2d.container.querySelector('[data-globe-renderer="canvas2d-nasa"]')).not.toBeNull()
    expect(c2d.container.querySelector('[data-pins-removed="true"]')).not.toBeNull()
    expect(c2d.container.querySelector('[data-country-interaction="disabled"]')).not.toBeNull()
    expect(Number(c2d.container.querySelector('[data-rotation-speed]')?.getAttribute('data-rotation-speed'))).toBeLessThanOrEqual(0.045)
    expect(c2d.container.querySelector('[data-pins-welded]')).toBeNull()
    c2d.unmount()

    // Verify AsiaGlobe3D wrapper marks border-only, disabled country hover/click, slower spin & ZERO pause button / preview box
    const globeWrap = container.querySelector('.globe-editorial-wrap')
    expect(globeWrap?.getAttribute('data-pins-removed')).toBe('true')
    expect(globeWrap?.getAttribute('data-country-interaction')).toBe('disabled')
    expect(Number(globeWrap?.getAttribute('data-rotation-speed'))).toBeLessThanOrEqual(0.045)
    expect(container.querySelector('.ll-active-nation-line')).toBeNull()
    expect(container.querySelector('.globe-glass-hud')).toBeNull()
    expect(container.querySelector('.ll-pause-tab')).toBeNull()

    // Exact 4 canonical EMB_MODEL_COLORS hex codes rendered on filter legend
    const legendColors = Array.from(container.querySelectorAll('.legend-pill[data-model-color]')).map((el) =>
      el.getAttribute('data-model-color')
    )
    expect(new Set(legendColors)).toEqual(new Set(['#10B981', '#F59E0B', '#A855F7', '#06B6D4', '#F43F5E']))

    // Clean TopNav: ZERO Sun/Moon light/dark toggle, ZERO center underlined Atlas link, ZERO native <select>
    const header = container.querySelector('header.top-nav')!
    expect(header.querySelector('select')).toBeNull()
    expect(header.querySelector('.editorial-nav-links')).toBeNull()
    expect(header.querySelector('button[aria-label*="light mode" i]')).toBeNull()
    expect(header.querySelector('button[aria-label*="dark mode" i]')).toBeNull()
    expect(header.textContent).not.toMatch(/Learn & Quiz|Ask AI|Presentation/i)
    const langTrigger = screen.getByRole('button', { name: /Select UI language/i })
    fireEvent.click(langTrigger)
    expect(container.querySelectorAll('[data-locale-option]').length).toBe(70)
    fireEvent.click(langTrigger)

    // Responsive hamburger drawer works (no Learn & Quiz link, no theme toggle)
    fireEvent.click(screen.getByRole('button', { name: /Open navigation menu/i }))
    const drawer = screen.getByRole('dialog', { name: /Mobile navigation menu/i })
    expect(drawer).toBeInTheDocument()
    expect(drawer.textContent).not.toMatch(/Learn & Quiz/i)
    expect(drawer.querySelector('button[aria-label*="light mode" i]')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: /Close navigation menu/i }))

    // 3D Cylindrical ring 5-Cultural-Realm filter updates count dynamically
    fireEvent.click(screen.getAllByRole('tab', { name: /Sacred Stone/i })[0])
    expect(container.querySelectorAll('.cyl-ring-card').length).toBe(9)
    fireEvent.click(screen.getAllByRole('tab', { name: /All Realms 48/i })[0])
    expect(container.querySelectorAll('.cyl-ring-card').length).toBe(48)
    unmount()
  })

  it('advances GlobalAtlasPreloader mosaic chapters monotonically from chapter 1 to chapter 11+ over 15s', async () => {
    vi.useFakeTimers()
    try {
      const { container } = render(
        <MotionProvider>
          <GlobalAtlasPreloader onEnter={() => {}} />
        </MotionProvider>
      )
      const root = container.querySelector('[data-global-opening="true"]') as HTMLElement
      expect(root).not.toBeNull()
      let maxSeenChapter = Number(root.getAttribute('data-active-chapter'))
      expect(maxSeenChapter).toBe(1)

      for (let t = 0; t < 30; t++) {
        await act(async () => {
          await vi.advanceTimersByTimeAsync(500)
        })
        const currCh = Number(root.getAttribute('data-active-chapter'))
        expect(currCh).toBeGreaterThanOrEqual(maxSeenChapter)
        maxSeenChapter = currCh
      }
      // At 15s of 20.3s (~74%), chapter should be >= 10 and progress >= 70%
      expect(maxSeenChapter).toBeGreaterThanOrEqual(10)
      expect(Number(root.getAttribute('data-preloader-progress'))).toBeGreaterThanOrEqual(70)
    } finally {
      vi.useRealTimers()
    }
  })

  it('redirects /presentation cleanly to /', async () => {
    renderAt('/presentation')
    expect(await screen.findByRole('heading', { level: 1, name: /The Living Atlas/i })).toBeInTheDocument()
  })

  it('renders bespoke India Basalt-Slate Cultural Monograph on /country/IN with zero election jargon or hallucinated metrics', async () => {
    const { container } = renderAt('/country/IN')
    expect(await screen.findByRole('heading', { level: 1, name: 'India' }, { timeout: 3500 })).toBeInTheDocument()

    // Strictly zero old/hallucinated/election UI elements
    expect(container.textContent).not.toMatch(/Autonomy Index|94 \/ 100|VVPAT Hologram|Fire a Vote Pulse|DEMO BALLOT|Royal Bengal Tiger|Institutional Representation in Four Frames|Election Commission|Lok Sabha/i)
    expect(container.querySelector('[data-country-layout="12-in-dholpur-basalt-monograph"]')).not.toBeNull()
    expect(container.querySelector('.sc-iso-in')).not.toBeNull()
    expect(container.querySelector('.in-jaali-corner')).toBeNull()

    // Cultural & Tourism Highlights + KineticText + UNESCO 45 (2026 WHC)
    expect(container.textContent).toMatch(/Marble Inlay, Jaali & Living Crafts/i)
    expect(container.textContent).toMatch(/UNESCO World Heritage/i)
    expect(container.textContent).toMatch(/45/)
    expect(container.querySelector('.kt-root')).not.toBeNull()

    // CountryLanguageBar allows 1-click Hindi switching right inside the hero
    try {
      fireEvent.click(container.querySelector('.country-lang-bar.is-hero [data-clb-locale="hi"]') as HTMLElement)
      await waitFor(() => expect(document.documentElement.lang).toBe('hi'))
      fireEvent.click(container.querySelector('.country-lang-bar.is-hero [data-clb-locale="en"]') as HTMLElement)
      await waitFor(() => expect(document.documentElement.lang).toBe('en'))
    } finally {
      window.localStorage.setItem('electiq_ui_locale', 'en')
    }

    // Territory GeoJSON silhouette LTR isolated & lives STRICTLY inside Section 1 ONLY!
    const allMaps = container.querySelectorAll('.sgs-geo-ltr-wrap')
    expect(allMaps.length).toBe(1)
    expect(allMaps[0].closest('[data-section="1"]')).not.toBeNull()
    expect(allMaps[0].getAttribute('dir')).toBe('ltr')
    expect(container.querySelector('.sgs-geo-svg path')).not.toBeNull()
    expect(container.querySelector('[data-heritage-highlights="true"]')?.querySelectorAll('svg').length).toBe(0)

    // Exact 5 sections + 13 deterministic placeholder slots + ZERO "0 UNESCO" + ZERO monument <img>/<video>/<audio>
    const secs = Array.from(container.querySelectorAll('[data-section]')).map((el) => el.getAttribute('data-section'))
    expect(secs).toEqual(['1', '2', '3', '4', '5'])
    const slotIds = Array.from(container.querySelectorAll('[data-slot-id]')).map((el) => el.getAttribute('data-slot-id'))
    expect(slotIds.length).toBe(13)
    expect(new Set(slotIds)).toEqual(new Set([
      'IN-AUDIO-01', 'IN-HERO-IMAGE-01', 'IN-HERO-VIDEO-01',
      'IN-VISITED-01', 'IN-VISITED-02', 'IN-VISITED-03', 'IN-VISITED-04', 'IN-VISITED-05',
      'IN-HERITAGE-01', 'IN-HERITAGE-02', 'IN-HERITAGE-03', 'IN-HERITAGE-04', 'IN-HERITAGE-05',
    ]))
    expect(container.querySelectorAll('video, audio').length).toBe(0)
    expect(container.textContent).not.toMatch(/\b0\s+UNESCO\b/i)
    expect(container.querySelectorAll('a[href*="wikipedia.org"], a[href*="wikimedia.org"], a[href*="wikidata.org"]').length).toBe(0)
    expect(container.querySelectorAll('[data-official-sources="true"]').length).toBeGreaterThanOrEqual(2)
    expect(container.querySelectorAll('[data-official-source-url^="https://"]').length).toBeGreaterThanOrEqual(4)
    expect(container.querySelectorAll('.sc-visited-card').length).toBe(5)
    expect(container.querySelectorAll('.sc-heritage-card').length).toBe(5)
    expect(container.querySelectorAll('.sc-festival-card').length).toBe(3)
    expect(container.querySelectorAll('.sc-lineage-card').length).toBe(3)
    expect(container.querySelectorAll('.sc-neighbor-card').length).toBe(5)
  })

  it('switches /country/IN to hi, te, and ar via custom LanguageMenuPopover with RTL support and LTR-isolated map', async () => {
    const { container } = renderAt('/country/IN')
    expect(await screen.findByRole('heading', { level: 1, name: 'India' }, { timeout: 3500 })).toBeInTheDocument()

    const switchTo = async (code: string) => {
      fireEvent.click(screen.getByRole('button', { name: /Select UI language/i }))
      const opt = await screen.findByRole('option', { name: new RegExp(`^${code}$`, 'i') }).catch(() =>
        container.querySelector(`[data-locale-option="${code}"]`) as HTMLElement
      )
      fireEvent.click(opt)
    }

    // Hindi (hi)
    await switchTo('hi')
    await waitFor(() => expect(document.documentElement.lang).toBe('hi'))
    expect(document.documentElement.dir).toBe('ltr')
    expect(document.documentElement.dataset.nonLatin).toBe('true')

    // Telugu (te)
    await switchTo('te')
    await waitFor(() => expect(document.documentElement.lang).toBe('te'))

    // Arabic (ar — RTL)
    await switchTo('ar')
    await waitFor(() => {
      expect(document.documentElement.lang).toBe('ar')
      expect(document.documentElement.dir).toBe('rtl')
    })
    expect(container.querySelector('.sgs-geo-ltr-wrap')?.getAttribute('dir')).toBe('ltr')

    // Reset to English for clean isolation
    await switchTo('en')
    await waitFor(() => expect(document.documentElement.dir).toBe('ltr'))
    window.localStorage.setItem('electiq_ui_locale', 'en')
  }, 25000)

  it('localizes /country/BT (mn), /country/JP (ja), and Pashto (ps RTL) via 70-locale manifest', async () => {
    const switchTo = async (container: HTMLElement, code: string) => {
      fireEvent.click(screen.getByRole('button', { name: /Select UI language/i }))
      const opt = await waitFor(() => {
        const el = container.querySelector(`[data-locale-option="${code}"]`) as HTMLElement | null
        if (!el) throw new Error(`missing option ${code}`)
        return el
      })
      fireEvent.click(opt)
    }

    try {
      const bt = renderAt('/country/BT')
      await switchTo(bt.container, 'mn')
      await waitFor(() => expect(document.documentElement.lang).toBe('mn'))
      await waitFor(() => expect(bt.container.textContent).toMatch(/Амьд Атлас/))
      bt.unmount()

      const jp = renderAt('/country/JP')
      await switchTo(jp.container, 'ja')
      await waitFor(() => expect(document.documentElement.lang).toBe('ja'))
      await waitFor(() => expect(jp.container.textContent).toMatch(/リビング・アトラス/))
      jp.unmount()

      const af = renderAt('/country/AF')
      await switchTo(af.container, 'ps')
      await waitFor(() => {
        expect(document.documentElement.lang).toBe('ps')
        expect(document.documentElement.dir).toBe('rtl')
      })
      af.unmount()

      // South Korea: 1-click English <-> 한국어 in CountryLanguageBar
      const kr = renderAt('/country/KR')
      fireEvent.click(kr.container.querySelector('.country-lang-bar [data-clb-locale="ko"]') as HTMLElement)
      await waitFor(() => expect(document.documentElement.lang).toBe('ko'))
      expect((await screen.findAllByText(/대한민국|한국어/)).length).toBeGreaterThan(0)
      fireEvent.click(kr.container.querySelector('.country-lang-bar [data-clb-locale="en"]') as HTMLElement)
      await waitFor(() => expect(document.documentElement.lang).toBe('en'))
      kr.unmount()

      // India: +19 Regional drawer exposes Santali (sat), Manipuri (mni), etc. + pinned TopNav header
      const inView = renderAt('/country/IN')
      fireEvent.click(inView.container.querySelector('.country-lang-bar .clb-more-btn') as HTMLElement)
      expect(inView.container.querySelectorAll('[data-clb-option]').length).toBe(19)
      expect(inView.container.querySelector('[data-clb-option="sat"]')).not.toBeNull()
      fireEvent.click(screen.getByRole('button', { name: /Select UI language/i }))
      expect(inView.container.querySelector('[data-pinned-header="IN"]')).not.toBeNull()
      inView.unmount()

      // Timor-Leste: Tetum (tet) + Português (pt) inline pills
      const tl = renderAt('/country/TL')
      expect(tl.container.querySelector('.country-lang-bar [data-clb-locale="tet"]')).not.toBeNull()
      expect(tl.container.querySelector('.country-lang-bar [data-clb-locale="pt"]')).not.toBeNull()
      tl.unmount()

      // Iraq: Kurdish Sorani (ckb — RTL)
      const iq = renderAt('/country/IQ')
      fireEvent.click(iq.container.querySelector('.country-lang-bar [data-clb-locale="ckb"]') as HTMLElement)
      await waitFor(() => {
        expect(document.documentElement.lang).toBe('ckb')
        expect(document.documentElement.dir).toBe('rtl')
      })
      expect((await screen.findAllByText(/گەڕان|کوردیی ناوەندی/)).length).toBeGreaterThan(0)
      fireEvent.click(iq.container.querySelector('.country-lang-bar [data-clb-locale="en"]') as HTMLElement)
      await waitFor(() => expect(document.documentElement.dir).toBe('ltr'))
      iq.unmount()
    } finally {
      window.localStorage.setItem('electiq_ui_locale', 'en')
    }
  }, 15000)

  it('renders cultural & tourism highlights on KZ, SA, CN, AF with zero parliamentary seats or election copy', async () => {
    for (const iso of ['KZ', 'SA', 'CN', 'AF'] as const) {
      const { container, unmount } = renderAt(`/country/${iso}/divisions`)
      expect(container.textContent).toMatch(/UNESCO World Heritage/i)
      expect(container.textContent).not.toMatch(/ACT 03 · LIVING TERRITORY|Simple Majority \(50%\+1\)|Election Commission/i)
      expect(container.querySelector('.ci-wafer-grid')).toBeNull()
      expect(container.querySelector('[data-heritage-highlights="true"]')?.querySelectorAll('svg').length).toBe(0)
      unmount()
    }
  })

  it('reserves pure white exclusively for TM and pure black exclusively for KP across all 48 country specs', async () => {
    const pureWhites = new Set(['#FFFFFF', '#FAF9F6', '#F8F8F6'])
    const pureBlacks = new Set(['#000000', '#050507'])
    const whiteOwners: string[] = []
    const blackOwners: string[] = []
    for (const sp of ALL_COUNTRY_SPECS_48) {
      const bg = sp.palette.surfaceBg.toUpperCase()
      if (pureWhites.has(bg)) whiteOwners.push(sp.iso2)
      if (pureBlacks.has(bg)) blackOwners.push(sp.iso2)
    }
    expect(whiteOwners).toEqual(['TM'])
    expect(blackOwners).toEqual(['KP'])
  })

  it('keeps scroll-gated CountryTheaterCurtain open past 10s with ZERO auto-dismiss and parts cleanly on scroll/click', async () => {
    vi.useFakeTimers()
    try {
      const { container } = renderAt('/country/IN')
      // Verify CountryTheaterCurtain renders opening monument + integrated 0% -> 100% (2.4s) counter.
      expect(container.querySelector('[data-country-preloader="true"]')).toBeNull()
      const curtain = container.querySelector('.cinema-portal-root')
      expect(curtain).not.toBeNull()
      expect(curtain?.getAttribute('data-curtain-phase')).toBe('hold')
      expect(curtain?.getAttribute('data-curtain-duration-ms')).toBe('2400')
      expect(curtain?.querySelector('.cinema-lb-progress-cluster')).not.toBeNull()
      expect(curtain?.querySelector('[data-atmospheric-canvas="true"]')).not.toBeNull()

      // Advance 10,000ms — MUST remain open in 'hold' phase (ZERO auto-vanish timers!)
      await act(async () => {
        await vi.advanceTimersByTimeAsync(10000)
      })
      expect(container.querySelector('.cinema-portal-root')?.getAttribute('data-curtain-phase')).toBe('hold')

      // Fire intentional wheel scroll down -> transitions to parting and unlocks page
      await act(async () => {
        fireEvent.wheel(window, { deltaY: 120 })
      })
      expect(container.querySelector('.cinema-portal-root')?.getAttribute('data-curtain-phase')).toBe('parting')
      await act(async () => {
        await vi.advanceTimersByTimeAsync(900)
      })
      const post = container.querySelector('.cinema-portal-root')
      expect(post === null || post.hasAttribute('inert')).toBe(true)
    } finally {
      vi.useRealTimers()
    }
  })

  it('redirects /knowledge cleanly to / with pure static SPA routing and zero quiz/chat routes', async () => {
    renderAt('/knowledge')
    expect(await screen.findByRole('heading', { level: 1, name: /The Living Atlas/i })).toBeInTheDocument()

    expect(classifyScriptDirection('IN', 'भारत')).toBe('ltr')
    expect(classifyScriptDirection('JP', '日本')).toBe('vertical')
    expect(classifyScriptDirection('AE', 'الإمارات العربيّة المُتَّحِدة')).toBe('rtl')
    const sq = resamplePolygonPoints([[0, 0], [10, 0], [10, 10], [0, 10]], 16)
    expect(interpolatePolygons(sq, sq, 0.5).startsWith('M')).toBe(true)
  })

  it('defines 48 unique cultural textures with >= 4.5:1 WCAG AA contrast, open-canvas map zoom/tooltip clamping, and live country surfaces', async () => {
    expect(ALL_TEXTURE_ISO2.length).toBe(48)
    const craftNames = new Set<string>()
    const patternIds = new Set<string>()
    const patternSigs = new Set<string>()
    let lightCount = 0
    let darkCount = 0

    for (const c of ALL_COUNTRIES) {
      const tex = getCountryTexture(c.iso2)
      expect(tex.iso2).toBe(c.iso2)
      craftNames.add(tex.craftName)
      patternIds.add(tex.svgPatternId)
      patternSigs.add(JSON.stringify(tex.pattern))
      if (tex.surfaceMode === 'light') lightCount++
      else darkCount++

      for (const modeKey of ['light', 'dark'] as const) {
        const pal = tex[modeKey]
        expect(contrastRatio(pal.inkPrimary, pal.surfaceBg)).toBeGreaterThanOrEqual(4.5)
        expect(contrastRatio(pal.inkMuted, pal.surfaceBg)).toBeGreaterThanOrEqual(4.5)
        expect(contrastRatio(pal.accentPrimary, pal.surfaceBg)).toBeGreaterThanOrEqual(4.5)
        expect(contrastRatio(pal.accentSecondary, pal.surfaceBg)).toBeGreaterThanOrEqual(4.5)
        expect(contrastRatio(pal.inkMuted, pal.surfaceElevated)).toBeGreaterThanOrEqual(4.5)
        expect(contrastRatio(pal.accentPrimary, pal.surfaceElevated)).toBeGreaterThanOrEqual(4.5)
      }
    }
    expect(craftNames.size).toBe(48)
    expect(patternIds.size).toBe(48)
    expect(patternSigs.size).toBe(48)
    expect(lightCount).toBeGreaterThanOrEqual(15)
    expect(darkCount).toBeGreaterThanOrEqual(20)

    // Verify PK vs SA share zero green-flag clone similarity
    const pkTex = getCountryTexture('PK')
    const saTex = getCountryTexture('SA')
    expect(pkTex.craftName).not.toBe(saTex.craftName)
    expect(pkTex.dark.surfaceBg).not.toBe(saTex.dark.surfaceBg)
    expect(pkTex.dark.accentPrimary).not.toBe(saTex.dark.accentPrimary)

    // Verify unclipped tooltip clamping & bottom-flip behavior for southern/large nations
    const southTip = computeClampedTooltipPosition(720, 490, 1000, 520, 320, 192, 14)
    expect(southTip.flippedAbove).toBe(true)
    expect(southTip.top).toBeGreaterThanOrEqual(14)
    expect(southTip.top + 192).toBeLessThanOrEqual(520 - 14)
    expect(southTip.left + 320).toBeLessThanOrEqual(1000 - 14)
    const eastEdgeTip = computeClampedTooltipPosition(985, 110, 1000, 520, 320, 192, 14)
    expect(eastEdgeTip.left + 320).toBeLessThanOrEqual(1000 - 14)
    expect(eastEdgeTip.flippedAbove).toBe(false)

    // Global Page (/) renders sub-region focus controls, zoom buttons, clean obsidian cards, ZERO empty window icons
    const home = renderAt('/')
    expect(home.container.querySelector('[data-map-region="ALL"]')).not.toBeNull()
    expect(home.container.querySelector('[data-map-region="South Asia"]')).not.toBeNull()
    expect(home.container.querySelector('[data-map-region="East Asia"]')).not.toBeNull()
    expect(home.container.querySelector('[data-map-region="Southeast Asia"]')).not.toBeNull()
    expect(home.container.querySelector('[data-map-region="Central Asia"]')).not.toBeNull()
    expect(home.container.querySelector('[data-map-region="West Asia"]')).not.toBeNull()
    expect(home.container.querySelectorAll('.ctex-swatch').length).toBe(0)
    expect(home.container.querySelectorAll('.country-tile-textured').length).toBe(0)
    expect(home.container.querySelectorAll('.gallery-obsidian-card').length).toBe(48)
    expect(home.container.querySelectorAll('.ll-ghost-vector-link').length).toBe(0)
    fireEvent.click(home.container.querySelector('[data-map-region="South Asia"]') as HTMLElement)
    expect(home.container.querySelector('.asia-map-svg')?.getAttribute('viewBox')).not.toBe('0.0 0.0 1040.0 560.0')
    fireEvent.click(screen.getByRole('button', { name: /Reset map view/i }))
    expect(home.container.querySelector('.asia-map-svg')?.getAttribute('viewBox')).toBe('0.0 0.0 1040.0 560.0')
    home.unmount()

    // Country pages render curated surfaceMode (JP = Warm Light, UZ = Deep Dark), ZERO repeated craft dividers or ACT clone labels
    const jp = renderAt('/country/JP')
    expect(await screen.findByRole('heading', { level: 1, name: 'Japan' })).toBeInTheDocument()
    expect(jp.container.querySelector('.huxley-film-shell')?.getAttribute('data-surface-mode')).toBe('light')
    expect(jp.container.querySelector('.ctex-layer')).not.toBeNull()
    expect(jp.container.querySelectorAll('.ctex-divider').length).toBe(0)
    expect(jp.container.textContent).not.toMatch(/ACT 02|ACT 03 · LIVING TERRITORY|ACT 04 · THE CITIZEN/i)
    jp.unmount()

    const uz = renderAt('/country/UZ')
    expect(await screen.findByRole('heading', { level: 1, name: /Uzbekistan/i })).toBeInTheDocument()
    expect(uz.container.querySelector('.huxley-film-shell')?.getAttribute('data-surface-mode')).toBe('dark')
    uz.unmount()

    const kr = renderAt('/country/KR')
    expect(await screen.findByRole('heading', { level: 1, name: 'South Korea' })).toBeInTheDocument()
    expect(kr.container.textContent).toMatch(/Celadon Jade & Hanji Paper/i)
    expect(kr.container.textContent).not.toMatch(/Election Commission|Lok Sabha|National Assembly/i)
    kr.unmount()
  })

  it('renders 48 completely unique country page architectures (AF -> YE) with WCAG AA palettes, 0 four-frames clone strings, pure kinetic chambers, and calm single-motif atmospherics', async () => {
    expect(ALL_BLUEPRINT_ISO2.length).toBe(48)
    expect(ALL_SPEC_ISO2.length).toBe(48)
    expect(ALL_COUNTRY_SPECS_48.length).toBe(48)

    const layoutIds = new Set<string>()
    const heroVariants = new Set<string>()
    const charterVariants = new Set<string>()
    const territoryVariants = new Set<string>()
    const franchiseVariants = new Set<string>()
    const galleryVariants = new Set<string>()
    const signatures = new Set<string>()
    const franchiseHeadings = new Set<string>()
    const displayFonts = new Set<string>()
    const dividerStyles = new Set<string>()

    for (const c of ALL_COUNTRIES) {
      const sp = getCountrySpec(c.iso2)
      expect(sp.iso2).toBe(c.iso2)
      layoutIds.add(sp.layoutId)
      heroVariants.add(sp.heroVariant)
      charterVariants.add(sp.charterVariant)
      territoryVariants.add(sp.territoryVariant)
      franchiseVariants.add(sp.franchiseVariant)
      galleryVariants.add(sp.galleryVariant)
      signatures.add(sp.signature)
      franchiseHeadings.add(sp.headings.franchise)
      displayFonts.add(sp.displayFontName)
      dividerStyles.add(sp.dividerStyle)
      expect(sp.headings.franchise).not.toMatch(/Institutional Representation in Four Frames/i)

      // Enforce WCAG AA >= 4.5:1 on every country's primary AND alternate palettes
      for (const pal of [sp.palette, sp.altPalette]) {
        expect(specContrastRatio(pal.inkPrimary, pal.surfaceBg)).toBeGreaterThanOrEqual(4.5)
        expect(specContrastRatio(pal.inkMuted, pal.surfaceBg)).toBeGreaterThanOrEqual(4.5)
        expect(specContrastRatio(pal.accentPrimary, pal.surfaceBg)).toBeGreaterThanOrEqual(4.5)
        expect(specContrastRatio(pal.accentSecondary, pal.surfaceBg)).toBeGreaterThanOrEqual(4.5)
        expect(specContrastRatio(pal.inkMuted, pal.surfaceElevated)).toBeGreaterThanOrEqual(4.5)
        expect(specContrastRatio(pal.accentPrimary, pal.surfaceElevated)).toBeGreaterThanOrEqual(4.5)
      }
    }
    expect(layoutIds.size).toBe(48)
    expect(heroVariants.size).toBe(48)
    expect(charterVariants.size).toBe(48)
    expect(territoryVariants.size).toBe(48)
    expect(franchiseVariants.size).toBe(48)
    expect(galleryVariants.size).toBe(48)
    expect(signatures.size).toBe(48)
    expect(franchiseHeadings.size).toBe(48)
    expect(displayFonts.size).toBe(10)
    expect(dividerStyles.size).toBeGreaterThanOrEqual(7)

    // Verify all 48 countries have single-motif, visible gentle cultural animations (18–24 small elements, 0.34–0.48 alpha)
    expect(ALL_ATMOSPHERIC_ISO2.length).toBe(48)
    for (const c of ALL_COUNTRIES) {
      const atmo = getCountryAtmospheric(c.iso2)
      expect(atmo.iso2).toBe(c.iso2)
      expect(atmo.layers.length).toBe(1)
      expect(atmo.layers[0].count).toBeGreaterThanOrEqual(18)
      expect(atmo.layers[0].count).toBeLessThanOrEqual(24)
      expect(atmo.layers[0].alphaRange[0]).toBeGreaterThanOrEqual(0.34)
      expect(atmo.layers[0].alphaRange[1]).toBeLessThanOrEqual(0.48)
    }

    // Smoke-render 12 structurally contrasting countries across ALL regions & shells
    const sampleIsos = ['QA', 'SA', 'AE', 'OM', 'JP', 'IN', 'KZ', 'TR', 'AF', 'BH', 'ID', 'SY'] as const
    const seenShells = new Set<string>()
    const seenVisitedLayouts = new Set<string>()
    const seenHeritageLayouts = new Set<string>()
    for (const iso of sampleIsos) {
      const sp = getCountrySpec(iso)
      const { container, unmount } = renderAt(`/country/${iso}?nopreloader=1`)
      const rootEl = container.querySelector(`.sc-root[data-country-layout="${sp.layoutId}"]`)
      expect(rootEl).not.toBeNull()
      expect(container.querySelector(`[data-shell-kind="${sp.shellKind}"]`)).not.toBeNull()
      expect(container.textContent).not.toMatch(/Institutional Representation in Four Frames|ACT 02|ACT 03|ACT 04|\b0\s+UNESCO\b/i)
      // Strict 5-section skeleton order
      const sectionIds = Array.from(container.querySelectorAll('[data-section]')).map((el) => el.getAttribute('data-section'))
      expect(sectionIds).toEqual(['1', '2', '3', '4', '5'])
      // Strict Section-1-only map outline (0 mid-page outlines!)
      const mapEls = container.querySelectorAll('[data-country-outline-map="true"], .sgs-geo-ltr-wrap')
      expect(mapEls.length).toBeGreaterThanOrEqual(1)
      mapEls.forEach((el) => expect(el.closest('[data-section="1"]')).not.toBeNull())
      // Exact 13 deterministic placeholder slots per country
      const slots = Array.from(container.querySelectorAll('[data-slot-id]')).map((el) => el.getAttribute('data-slot-id'))
      expect(slots.length).toBe(13)
      expect(new Set(slots).size).toBe(13)
      expect(slots).toContain(`${iso}-AUDIO-01`)
      expect(slots).toContain(`${iso}-HERO-IMAGE-01`)
      expect(slots).toContain(`${iso}-HERO-VIDEO-01`)
      for (let i = 1; i <= 5; i++) {
        expect(slots).toContain(`${iso}-VISITED-0${i}`)
        expect(slots).toContain(`${iso}-HERITAGE-0${i}`)
      }
      // Zero live <video> or <audio> elements in Stage 4C
      expect(container.querySelectorAll('video, audio').length).toBe(0)
      const instEl = container.querySelector('[data-heritage-highlights="true"]')
      expect(instEl).not.toBeNull()
      expect(instEl?.getAttribute('data-zero-svg-charts')).toBe('true')
      expect(instEl?.getAttribute('data-lining-nums')).toBe('true')
      expect(instEl?.querySelectorAll('svg').length).toBe(0)
      expect(container.querySelector(`[data-cartography-style="${sp.mapStyle}"]`)).not.toBeNull()
      expect(container.querySelector('.country-lang-bar')).not.toBeNull()
      seenShells.add(sp.shellKind)
      seenVisitedLayouts.add(rootEl?.getAttribute('data-visited-layout') ?? '')
      seenHeritageLayouts.add(rootEl?.getAttribute('data-heritage-layout') ?? '')
      unmount()
    }
    expect(seenShells.size).toBeGreaterThanOrEqual(10)
    expect(seenVisitedLayouts.size).toBeGreaterThanOrEqual(4)
    expect(seenHeritageLayouts.size).toBeGreaterThanOrEqual(4)

    // Verify switching languages inside distinct country layouts: JP->ja, SA->ar, PK->ur, KZ->kk
    const switchLocale = async (container: HTMLElement, code: string) => {
      fireEvent.click(screen.getByRole('button', { name: /Select UI language/i }))
      const opt = await waitFor(() => {
        const el = container.querySelector(`[data-locale-option="${code}"]`) as HTMLElement | null
        if (!el) throw new Error(`missing locale ${code}`)
        return el
      })
      fireEvent.click(opt)
    }

    try {
      const jp = renderAt('/country/JP')
      await switchLocale(jp.container, 'ja')
      await waitFor(() => expect(document.documentElement.lang).toBe('ja'))
      expect(jp.container.textContent).not.toMatch(/Institutional Representation in Four Frames|Constitution of |EST\.|Continue the Atlas/)
      jp.unmount()

      const sa = renderAt('/country/SA')
      await switchLocale(sa.container, 'ar')
      await waitFor(() => {
        expect(document.documentElement.lang).toBe('ar')
        expect(document.documentElement.dir).toBe('rtl')
      })
      expect(sa.container.querySelector('.sgs-geo-ltr-wrap')?.getAttribute('dir')).toBe('ltr')
      sa.unmount()

      const pk = renderAt('/country/PK')
      await switchLocale(pk.container, 'ur')
      await waitFor(() => {
        expect(document.documentElement.lang).toBe('ur')
        expect(document.documentElement.dir).toBe('rtl')
      })
      expect(pk.container.querySelector('.sgs-geo-ltr-wrap')?.getAttribute('dir')).toBe('ltr')
      pk.unmount()

      const kz = renderAt('/country/KZ')
      await switchLocale(kz.container, 'kk')
      await waitFor(() => {
        expect(document.documentElement.lang).toBe('kk')
        expect(document.documentElement.dir).toBe('ltr')
      })
      kz.unmount()
    } finally {
      window.localStorage.setItem('electiq_ui_locale', 'en')
    }
  }, 25000)
})
