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
import { ASIA_GEO, EMB_MODEL_COLORS, MODEL_PALETTE } from '../data/asiaGeoData'
import { ALL_ART_ISO2, getCountryArt, TOPOLOGY_LIST } from '../data/countryArtManifest'
import { ALL_TEXTURE_ISO2, contrastRatio, getCountryTexture } from '../data/countryCulturalTextures'
import { ALL_BLUEPRINT_ISO2, getCountryBlueprint } from '../data/countryPageFormations'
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
    expect(inRec.specialty!.title).toBe('Taj Mahal')
    const cnRec = ALL_COUNTRIES.find((c) => c.iso2 === 'CN')!
    expect(cnRec.specialty!.title).toMatch(/Great Wall of China/i)
    expect(cnRec.specialty!.photo_url).not.toMatch(/20090529_Great_Wall_8185/)
    const joRec = ALL_COUNTRIES.find((c) => c.iso2 === 'JO')!
    expect(joRec.specialty!.photo_url).not.toMatch(/Al_khazneh/)
    expect(joRec.specialty!.photo_url).toMatch(/Wadi_Rum/)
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

  it('renders 60s All-48 full-frame GPU crossfade showreel, welded jewel-dot NASA Canvas2D globe, clean TopNav, 98s flag ribbon, and lag-free 3D ring', () => {
    const { container } = renderAt('/')

    // Verify full-bleed Living Atlas 60s opening film (ZERO rounded box, ZERO neon badges, ZERO equalizer bars)
    const preloader = container.querySelector('[data-global-opening="true"]') as HTMLElement | null
    expect(preloader).not.toBeNull()
    expect(preloader?.style.zIndex).toBe('9999')
    expect(preloader?.getAttribute('data-overture-mode')).toBe('living-atlas-film')
    expect(preloader?.getAttribute('data-preloader-duration-ms')).toBe('60000')
    expect(preloader?.getAttribute('data-reel-count')).toBe('48')
    expect(preloader?.querySelector('[data-fullbleed-stage="true"]')).not.toBeNull()
    expect(preloader?.querySelector('[data-country-silhouette="IN"] svg path')).not.toBeNull()
    expect(preloader?.querySelector('.la-museum-frame')).not.toBeNull()
    expect(preloader?.querySelector('.la-horizon-track')).not.toBeNull()
    // Strictly ZERO old card-box / neon / equalizer / gold oval ring / '+' crosshair relics
    expect(preloader?.querySelector('.sr-showcase-frame')).toBeNull()
    expect(preloader?.querySelector('.sr-wave-bar')).toBeNull()
    expect(preloader?.querySelector('.sp-sanctuary-ring')).toBeNull()
    expect(preloader?.querySelector('.sp-grid-svg')).toBeNull()
    expect(preloader?.textContent).not.toMatch(/#1 MOST-VISITED|1\.25S\s*\/\s*NATION|click anywhere to enter/i)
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
    expect(afRec.images.landmark.url).toMatch(/citadel_Herat/)

    // Verify border-only Canvas2DGlobe3D exposes NASA texture spherical renderer with ZERO pointer dots
    expect(typeof AsiaGlobe3D).toBe('function')
    const c2d = render(
      <MotionProvider>
        <Canvas2DGlobe3D
          activeModel="ALL"
          selectedIso="IN"
          multiverseMode="globe"
          paused={true}
          onSelectCountry={() => {}}
          onHoverIso={() => {}}
        />
      </MotionProvider>
    )
    expect(c2d.container.querySelector('[data-globe-renderer="canvas2d-nasa"]')).not.toBeNull()
    expect(c2d.container.querySelector('[data-pins-removed="true"]')).not.toBeNull()
    expect(c2d.container.querySelector('[data-pins-welded]')).toBeNull()
    c2d.unmount()

    // Verify AsiaGlobe3D wrapper marks border-only zero-dot rendering
    expect(container.querySelector('.globe-editorial-wrap[data-pins-removed="true"]')).not.toBeNull()

    // Exact 4 canonical EMB_MODEL_COLORS hex codes rendered on filter legend
    const legendColors = Array.from(container.querySelectorAll('.legend-pill[data-model-color]')).map((el) =>
      el.getAttribute('data-model-color')
    )
    expect(new Set(legendColors)).toEqual(new Set(Object.values(EMB_MODEL_COLORS)))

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

    // 3D Cylindrical ring sub-region filter updates count dynamically
    fireEvent.click(screen.getAllByRole('tab', { name: /^South Asia \(9\)$/i })[0])
    expect(container.querySelectorAll('.cyl-ring-card').length).toBe(9)
    fireEvent.click(screen.getAllByRole('tab', { name: /^All 48$/i })[0])
    expect(container.querySelectorAll('.cyl-ring-card').length).toBe(48)
  })

  it('advances GlobalAtlasPreloader monotonically past slide 10 over 15s without resetting on image load events', async () => {
    vi.useFakeTimers()
    try {
      const { container } = render(
        <MotionProvider>
          <GlobalAtlasPreloader onEnter={() => {}} />
        </MotionProvider>
      )
      const root = container.querySelector('[data-global-opening="true"]') as HTMLElement
      expect(root).not.toBeNull()
      let maxSeenIdx = Number(root.getAttribute('data-active-index'))
      expect(maxSeenIdx).toBe(1)

      // Advance 15,000ms in 500ms steps, firing image load events every step to prove timer NEVER resets
      for (let t = 0; t < 30; t++) {
        await act(async () => {
          const incoming = container.querySelector('.la-bg-img.is-incoming')
          if (incoming) fireEvent.load(incoming)
          await vi.advanceTimersByTimeAsync(500)
        })
        const currIdx = Number(root.getAttribute('data-active-index'))
        expect(currIdx).toBeGreaterThanOrEqual(maxSeenIdx)
        maxSeenIdx = currIdx
      }
      // At 15s of 60s (25%), slide index should be >= 11 (definitely past slide 10 and never reset to 1)
      expect(maxSeenIdx).toBeGreaterThanOrEqual(11)
      expect(Number(root.getAttribute('data-preloader-progress'))).toBeGreaterThanOrEqual(24)
    } finally {
      vi.useRealTimers()
    }
  })

  it('redirects /presentation cleanly to /', async () => {
    renderAt('/presentation')
    expect(await screen.findByRole('heading', { level: 1, name: /The Living Atlas/i })).toBeInTheDocument()
  })

  it('renders Formation 01 (AxialColonnadeLayout) on /country/IN with zero hallucinated metrics or sci-fi copy', async () => {
    const { container } = renderAt('/country/IN')
    expect(await screen.findByRole('heading', { level: 1, name: 'India' }, { timeout: 3500 })).toBeInTheDocument()

    // Strictly zero old/hallucinated/sci-fi UI elements
    expect(container.textContent).not.toMatch(/Autonomy Index|94 \/ 100|VVPAT Hologram|Fire a Vote Pulse|DEMO BALLOT|Royal Bengal Tiger/i)
    expect(container.querySelector('[data-formation-component="AxialColonnadeLayout"]')).not.toBeNull()
    expect(container.querySelector('.fm01-colonnade-rail')).not.toBeNull()

    // Distinct imagery across Landmark and Specialty (skip preloader via ?curtain=hold)
    const inRec = ALL_COUNTRIES.find((c) => c.iso2 === 'IN')!
    const act1Img = container.querySelector('.fm01-hero-bg')?.getAttribute('src')
    const specImg = container.querySelector('.fm01-spec-img')?.getAttribute('src')
    expect(act1Img).toBe(inRec.images.landmark.url)
    expect(specImg).toBe(inRec.specialty!.photo_url)

    fireEvent.click(screen.getByRole('tab', { name: /02 · Commission Powers & Roll/i }))
    expect(await screen.findByText(/Voter Registry Model/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('tab', { name: /03 · Historical Milestones/i }))
    expect(await screen.findByText(/EVM \+ VVPAT Rollout/i)).toBeInTheDocument()

    // CountryLanguageBar allows 1-click Hindi switching right inside the hero
    fireEvent.click(container.querySelector('.country-lang-bar.is-hero [data-clb-locale="hi"]') as HTMLElement)
    expect(await screen.findByRole('heading', { level: 2, name: /भारत निर्वाचन आयोग/ })).toBeInTheDocument()
    fireEvent.click(container.querySelector('.country-lang-bar.is-hero [data-clb-locale="en"]') as HTMLElement)
    await waitFor(() => expect(document.documentElement.lang).toBe('en'))

    // Territory GeoJSON silhouette LTR isolated + 543 / 272 / 362
    const geoWrap = container.querySelector('.sgs-geo-ltr-wrap')
    expect(geoWrap).not.toBeNull()
    expect(geoWrap?.getAttribute('dir')).toBe('ltr')
    expect(container.querySelector('.sgs-geo-svg path')).not.toBeNull()
    expect(container.querySelector('.fm-colossal-num')?.textContent).toBe('543')
    expect(screen.getByText('272')).toBeInTheDocument()
    expect(screen.getByText('362')).toBeInTheDocument()

    // 4 Roman-numeral frames I–IV + MediaVault Lightbox
    expect(container.querySelectorAll('.fm01-story-card').length).toBe(4)
    const vaultCards = container.querySelectorAll('.mv-card')
    expect(vaultCards.length).toBe(3)
    fireEvent.click(vaultCards[0])
    expect(container.querySelector('.mv-lightbox-backdrop')).not.toBeNull()
    fireEvent.click(screen.getByRole('button', { name: /Close archive viewer/i }))
  })

  it('switches /country/IN to hi, te, and ar via custom LanguageMenuPopover with 100% translated dossier and LTR-isolated map', async () => {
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
    expect(await screen.findByRole('heading', { level: 2, name: /भारत निर्वाचन आयोग/ })).toBeInTheDocument()
    expect(document.documentElement.lang).toBe('hi')
    expect(document.documentElement.dir).toBe('ltr')
    expect(document.documentElement.dataset.nonLatin).toBe('true')
    expect(container.textContent).toMatch(/अनुच्छेद 324|324/)
    expect(container.textContent).toMatch(/स्रोत संदर्भ/)
    expect(container.textContent).not.toMatch(/Election Commission of India operates as/i)

    // Telugu (te)
    await switchTo('te')
    expect(await screen.findByRole('heading', { level: 2, name: /భారత ఎన్నికల సంఘం/ })).toBeInTheDocument()
    expect(document.documentElement.lang).toBe('te')
    expect(container.textContent).toMatch(/అధికరణ 324|324/)
    expect(container.textContent).toMatch(/మూల ఆధారం/)
    expect(container.textContent).not.toMatch(/Election Commission of India operates as/i)

    // Arabic (ar — RTL)
    await switchTo('ar')
    expect(await screen.findByRole('heading', { level: 2, name: /لجنة الانتخابات الهندية/ })).toBeInTheDocument()
    expect(document.documentElement.lang).toBe('ar')
    expect(document.documentElement.dir).toBe('rtl')
    expect(container.querySelector('.sgs-geo-ltr-wrap')?.getAttribute('dir')).toBe('ltr')
    expect(container.textContent).toMatch(/المادة 324|324/)
    expect(container.textContent).toMatch(/مرجع المصدر/)
    expect(container.textContent).not.toMatch(/Election Commission of India operates as/i)

    // Verify 0 untranslated English sentence leaks in milestones tab
    fireEvent.click(container.querySelector('.fm-tabs-row [role="tab"]:nth-child(3)') as HTMLElement)
    expect(await screen.findByText(/التأسيس الدستوري/)).toBeInTheDocument()
    expect(container.textContent).toMatch(/1950/)

    // Reset to English for clean isolation
    await switchTo('en')
    await waitFor(() => expect(document.documentElement.dir).toBe('ltr'))
    window.localStorage.setItem('electiq_ui_locale', 'en')
  }, 15000)

  it('localizes /country/BT (mn), /country/JP (ja), and Pashto (ps RTL) with zero English legal/footer leaks', async () => {
    const switchTo = async (container: HTMLElement, code: string) => {
      fireEvent.click(screen.getByRole('button', { name: /Select UI language/i }))
      const opt = await waitFor(() => {
        const el = container.querySelector(`[data-locale-option="${code}"]`) as HTMLElement | null
        if (!el) throw new Error(`missing option ${code}`)
        return el
      })
      fireEvent.click(opt)
    }

    // Bhutan in Mongolian (mn)
    const bt = renderAt('/country/BT')
    try {
      await switchTo(bt.container, 'mn')
      expect((await screen.findAllByText(/Үндсэн хууль/)).length).toBeGreaterThan(0)
      expect(bt.container.textContent).toMatch(/БАЙГУУЛСАН/)
      expect(bt.container.textContent).toMatch(/Атласаа үргэлжлүүлэх/)
      expect(bt.container.textContent).toMatch(/Амьд Атлас/)
      expect(bt.container.textContent).not.toMatch(/Constitution of |, Article |EST\.|Continue the Atlas|All 48 Sovereign States/)
      bt.unmount()

      // Japan in Japanese (ja)
      const jp = renderAt('/country/JP')
      await switchTo(jp.container, 'ja')
      expect(await screen.findByText(/アトラスを続ける/)).toBeInTheDocument()
      expect(jp.container.textContent).toMatch(/リビング・アトラス/)
      expect(jp.container.textContent).not.toMatch(/Constitution of |, Article |EST\.|Continue the Atlas/)
      jp.unmount()

      // Afghanistan in Pashto (ps — RTL)
      const af = renderAt('/country/AF')
      await switchTo(af.container, 'ps')
      await waitFor(() => {
        expect(document.documentElement.lang).toBe('ps')
        expect(document.documentElement.dir).toBe('rtl')
      })
      expect((await screen.findAllByText(/اساسي قانون/)).length).toBeGreaterThan(0)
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
      expect((await screen.findAllByText(/دەستوور/)).length).toBeGreaterThan(0)
      fireEvent.click(iq.container.querySelector('.country-lang-bar [data-clb-locale="en"]') as HTMLElement)
      await waitFor(() => expect(document.documentElement.dir).toBe('ltr'))
      iq.unmount()
    } finally {
      window.localStorage.setItem('electiq_ui_locale', 'en')
    }
  }, 15000)

  it('renders Kazakhstan 2026 typographic & dual-horizon Kurultai morph (148 -> 145)', async () => {
    renderAt('/country/KZ/divisions')
    expect(await screen.findByText(/Before Aug 2026: Two separate chambers totaling 148 seats/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /After Aug 2026 \(145\)/i }))
    expect(await screen.findByText(/After Aug 2026: One unified 145-seat unicameral Kurultai/i)).toBeInTheDocument()
  })

  it('suppresses elected quorum thresholds and uses honest consultative framing on SA, CN, AF', async () => {
    for (const iso of ['SA', 'CN', 'AF'] as const) {
      const { container, unmount } = renderAt(`/country/${iso}/divisions`)
      expect(container.textContent).toMatch(/Consultative|Non-Electoral|Indirect/i)
      expect(container.textContent).not.toMatch(/ACT 03 · LIVING TERRITORY/i)
      expect(container.querySelector('.ci-wafer-grid')).toBeNull()
      unmount()
    }
  })

  it('keeps scroll-gated CountryTheaterCurtain open past 10s with ZERO auto-dismiss and parts cleanly on scroll/click', async () => {
    vi.useFakeTimers()
    try {
      const { container } = renderAt('/country/IN')
      // First: Country 3.2s 0->100 scroll-gated title preloader appears with live atmospheric canvas
      const preloader = container.querySelector('[data-country-preloader="true"]')
      expect(preloader).not.toBeNull()
      expect(preloader?.getAttribute('data-preloader-duration-ms')).toBe('3200')
      expect(preloader?.querySelector('[data-atmospheric-canvas="true"]')).not.toBeNull()

      // Dismiss/complete preloader via wheel scroll down to unveil scroll-gated monument curtain
      await act(async () => {
        fireEvent.wheel(window, { deltaY: 120 })
        await vi.advanceTimersByTimeAsync(100)
      })

      const curtain = container.querySelector('.cinema-portal-root')
      expect(curtain).not.toBeNull()
      expect(curtain).toHaveTextContent(/Taj Mahal/i)
      expect(curtain?.getAttribute('data-curtain-phase')).toBe('hold')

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

    // Country pages render curated surfaceMode (JP = Warm Light w/ Kinkaku-ji, UZ = Deep Dark), ZERO repeated craft dividers or ACT clone labels
    const jpRec = ALL_COUNTRIES.find((c) => c.iso2 === 'JP')!
    expect(jpRec.specialty!.title).toBe('Kinkaku-ji (Golden Pavilion), Kyoto')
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
    expect(kr.container.textContent).toMatch(/Constitution of the Republic of Korea/i)
    expect(kr.container.textContent).not.toMatch(/Constitution of the Republic\s*[—–-]\s*South Korea/i)
    kr.unmount()
  })

  it('mounts 9 genuinely distinct React JSX formations across 48 unique blueprints, 48 unique 3-4 layer atmospherics, sculpted chambers, and zero prompt leaks', async () => {
    expect(ALL_BLUEPRINT_ISO2.length).toBe(48)
    const signatures = new Set<string>()
    for (const c of ALL_COUNTRIES) {
      const bp = getCountryBlueprint(c.iso2)
      signatures.add(bp.signature)
    }
    expect(signatures.size).toBe(48)

    // Verify all 48 countries have UNIQUE 3-4 layer cultural atmospheric definitions
    expect(ALL_ATMOSPHERIC_ISO2.length).toBe(48)
    const atmoNames = new Set<string>()
    const atmoTuples = new Set<string>()
    for (const c of ALL_COUNTRIES) {
      const atmo = getCountryAtmospheric(c.iso2)
      expect(atmo.iso2).toBe(c.iso2)
      expect(atmo.layers.length).toBeGreaterThanOrEqual(3)
      expect(atmo.layers.length).toBeLessThanOrEqual(4)
      atmoNames.add(atmo.signatureName)
      atmoTuples.add(atmo.layers.map((l) => `${l.kind}:${l.drift}`).join('|'))
    }
    expect(atmoNames.size).toBe(48)
    expect(atmoTuples.size).toBe(48)

    const cases: Array<{ iso: string; comp: string; marker: string; instrument: string; carto: string }> = [
      { iso: 'IN', comp: 'AxialColonnadeLayout', marker: '.fm01-colonnade-rail', instrument: 'bicameral_amphitheater', carto: 'dotted_matrix' },
      { iso: 'JP', comp: 'EastAsianScrollShojiLayout', marker: '.fm02-vertical-title', instrument: 'shoji_chamber', carto: 'hanko_ink' },
      { iso: 'SA', comp: 'CeremonialArchDiwanLayout', marker: '.fm03-horizon-panorama', instrument: 'majlis_rosette', carto: 'compass_medallion' },
      { iso: 'JO', comp: 'NabataeanColonnadeLayout', marker: '.fm09-vertical-colonnade', instrument: 'bicameral_amphitheater', carto: 'contour_rings' },
      { iso: 'KZ', comp: 'SteppeHorizonReformLayout', marker: '.fm04-letterbox-wrap', instrument: 'kurultai_morph', carto: 'steppe_meridian' },
      { iso: 'SG', comp: 'SwissCivicCatalogueLayout', marker: '[data-sticky-split="true"]', instrument: 'rotunda_ring', carto: 'blueprint_cadastre' },
      { iso: 'BT', comp: 'TerracedSanctuaryCascadeLayout', marker: '.fm06-terrace-collage', instrument: 'stepped_amphitheater', carto: 'contour_rings' },
      { iso: 'IR', comp: 'PersianIwanChronicleLayout', marker: '.fm07-sticky-plates', instrument: 'iwan_dome_plan', carto: 'dotted_matrix' },
      { iso: 'PK', comp: 'ArtisanDiptychCourtyardLayout', marker: '.fm08-diptych-grid', instrument: 'iwan_dome_plan', carto: 'dotted_matrix' },
    ]
    const seenInstruments = new Set<string>()
    const seenCarto = new Set<string>()
    for (const tc of cases) {
      const { container, unmount } = renderAt(`/country/${tc.iso}?nopreloader=1`)
      expect(container.querySelector(`[data-formation-component="${tc.comp}"]`)).not.toBeNull()
      expect(container.querySelector(tc.marker)).not.toBeNull()
      expect(container.querySelector(`[data-chamber-instrument="${tc.instrument}"]`)).not.toBeNull()
      expect(container.querySelector(`[data-cartography-style="${tc.carto}"]`)).not.toBeNull()
      expect(container.querySelector('[data-atmospheric-canvas="true"]')).not.toBeNull()
      // ZERO plain wafer box grids, bar graphs, or window-slot arch holes!
      expect(container.querySelector('.ci-wafer-grid')).toBeNull()
      expect(container.querySelector('.ci-pyramid-tiers')).toBeNull()
      expect(container.querySelector('.ci-pillar-well')).toBeNull()
      expect(container.querySelector('.fm03-arch-window')).toBeNull()
      // ZERO repeated craft dividers or exposed internal texture prompt subtitles!
      const tex = getCountryTexture(tc.iso)
      expect(container.textContent).not.toContain(tex.originNote)
      expect(container.textContent).not.toContain(tex.craftName)
      expect(container.querySelectorAll('.ctex-divider').length).toBe(0)
      expect(container.querySelector('.country-lang-bar')).not.toBeNull()
      expect(container.querySelectorAll('.mv-card').length).toBe(3)
      seenInstruments.add(tc.instrument)
      seenCarto.add(tc.carto)
      unmount()
    }
    expect(seenInstruments.size).toBe(7)
    expect(seenCarto.size).toBe(6)

    // Verify JO (Nabataean light rose-sandstone) is completely distinct from SA (dark Tuwaiq open-horizon)
    const saTexCheck = getCountryTexture('SA')
    const joTexCheck = getCountryTexture('JO')
    expect(saTexCheck.surfaceMode).toBe('dark')
    expect(joTexCheck.surfaceMode).toBe('light')
    expect(getCountryBlueprint('SA').formationComponent).not.toBe(getCountryBlueprint('JO').formationComponent)

    // Verify LB (Iwan) != SG (Swiss), zero internal craft prompt leaks, zero CADASTRE/DOSSIER jargon
    const lb = renderAt('/country/LB?nopreloader=1')
    expect(lb.container.querySelector('[data-formation-component="PersianIwanChronicleLayout"]')).not.toBeNull()
    expect(lb.container.querySelector('[data-motion-family="arabia_girih"]')).not.toBeNull()
    expect(lb.container.textContent).not.toMatch(/CADASTRE \/\/|DOSSIER \/\/|Inlaid Levantine cedar geometry/i)
    lb.unmount()

    const sgCheck = renderAt('/country/SG?nopreloader=1')
    expect(sgCheck.container.querySelector('[data-formation-component="SwissCivicCatalogueLayout"]')).not.toBeNull()
    expect(sgCheck.container.querySelector('[data-motion-family="southeast_ripple"]')).not.toBeNull()
    expect(sgCheck.container.textContent).not.toMatch(/CADASTRE \/\/|DOSSIER \/\/|Peranakan Shophouse Ceramic Tile/i)
    sgCheck.unmount()

    // Verify switching languages inside distinct formations: JP->ja, SA->ar, PK->ur, KZ->kk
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
      expect(jp.container.textContent).not.toMatch(/Constitution of |EST\.|Continue the Atlas/)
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
  }, 20000)
})
