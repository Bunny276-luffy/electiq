import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { ThemeProvider } from '../context/ThemeContext'
import { MotionProvider } from '../context/MotionContext'
import { App } from '../App'
import { ALL_COUNTRIES, EMB_MODELS, formatCleanAdminSentence, getCleanAdminPair, wcagContrast } from '../data/electoralData'
import { ASIA_GEO, EMB_MODEL_COLORS, MODEL_PALETTE } from '../data/asiaGeoData'
import { generateDeterministicQuiz } from '../data/quizEngine'
import { ALL_ART_ISO2, getCountryArt, TOPOLOGY_LIST } from '../data/countryArtManifest'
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
    expect(cnRec.specialty!.title).toBe('Great Wall of China')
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

  it('renders unobstructed Living Atlas hero, ALL 48 countries, 4-color EMB legend, zero dot-box modes, zero native select in TopNav', () => {
    const { container } = renderAt('/')
    expect(screen.getByRole('heading', { level: 1, name: /The Living Atlas/i })).toBeInTheDocument()
    expect(container.querySelectorAll('.gallery-placard').length).toBe(48)
    expect(container.textContent).not.toMatch(/\bFauna:\b|\bRoyal Bengal Tiger\b|\bGiant Panda\b/i)
    expect(container.textContent).not.toMatch(/5 SUB-REGIONS|4 EMB CLUSTERS/i)
    expect(container.querySelectorAll('.asia-map-country').length).toBe(48)

    // Exact 4 canonical EMB_MODEL_COLORS hex codes rendered on filter legend
    const legendColors = Array.from(container.querySelectorAll('.legend-pill[data-model-color]')).map((el) =>
      el.getAttribute('data-model-color')
    )
    expect(new Set(legendColors)).toEqual(new Set(Object.values(EMB_MODEL_COLORS)))

    // Zero native <select> elements in TopNav; custom glass LanguageMenuPopover lists ALL 70 languages
    const header = container.querySelector('header.top-nav')!
    expect(header.querySelector('select')).toBeNull()
    expect(header.textContent).not.toMatch(/\bPresentation\b/i)
    const langTrigger = screen.getByRole('button', { name: /Select UI language/i })
    fireEvent.click(langTrigger)
    const options = container.querySelectorAll('[data-locale-option]')
    expect(options.length).toBe(70)
    expect(container.querySelector('[data-locale-option="sat"]')).not.toBeNull()
    expect(container.querySelector('[data-locale-option="mni"]')).not.toBeNull()
    expect(container.querySelector('[data-locale-option="ckb"]')).not.toBeNull()
    expect(container.querySelector('[data-locale-option="tet"]')).not.toBeNull()
    expect(container.querySelector('[data-locale-option="yue"]')).not.toBeNull()
    expect(container.querySelector('[data-locale-option="bal"]')).not.toBeNull()
    fireEvent.click(langTrigger)

    // Responsive hamburger drawer works
    const menuBtn = screen.getByRole('button', { name: /Open navigation menu/i })
    fireEvent.click(menuBtn)
    expect(screen.getByRole('dialog', { name: /Mobile navigation menu/i })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Close navigation menu/i }))

    // Gallery sub-region filter works dynamically
    fireEvent.click(screen.getAllByRole('tab', { name: /^South Asia \(9\)$/i })[0])
    expect(container.querySelectorAll('.gallery-placard').length).toBe(9)
    fireEvent.click(screen.getAllByRole('tab', { name: /^All 48$/i })[0])
    expect(container.querySelectorAll('.gallery-placard').length).toBe(48)
  })

  it('redirects /presentation cleanly to /', async () => {
    renderAt('/presentation')
    expect(await screen.findByRole('heading', { level: 1, name: /The Living Atlas/i })).toBeInTheDocument()
  })

  it('renders the 3 Option-A full-bleed scrollytelling acts on /country/IN with zero hallucinated metrics or sci-fi copy', async () => {
    const { container } = renderAt('/country/IN')
    expect(await screen.findByRole('heading', { level: 1, name: 'India' })).toBeInTheDocument()

    // Strictly zero old/hallucinated/sci-fi UI elements
    expect(container.textContent).not.toMatch(/Autonomy Index|94 \/ 100|VVPAT Hologram|Fire a Vote Pulse|DEMO BALLOT|Royal Bengal Tiger/i)
    expect(container.querySelector('.chs-stage')).toBeNull()
    expect(container.querySelector('.strata-glass-slab')).toBeNull()
    expect(container.querySelector('.conduit-beam-rail')).toBeNull()

    // Option-A Act 02: CulturalMandateBackdrop (uses distinct media_vault[0] scene!)
    expect(container.querySelector('.cmb-stage')).not.toBeNull()
    expect(screen.getByText(/ACT 02 · STATUTORY DOSSIER & CONSTITUTIONAL REFEREE/i)).toBeInTheDocument()
    const inRec = ALL_COUNTRIES.find((c) => c.iso2 === 'IN')!
    const curtainImg = container.querySelector('.cinema-portal-img')?.getAttribute('src')
    const act1Img = container.querySelector('.huxley-hero-photo')?.getAttribute('src')
    const act2Img = container.querySelector('.cmb-bg-photo')?.getAttribute('src')
    expect(curtainImg).toBe(inRec.specialty!.photo_url)
    expect(act1Img).toBe(inRec.images.landmark.url)
    expect(act2Img).toBe(inRec.media_vault![0].url)
    expect(new Set([curtainImg, act1Img, act2Img]).size).toBe(3)
    fireEvent.click(screen.getByRole('tab', { name: /02 · Commission Powers & Roll/i }))
    expect(await screen.findByText(/Voter Registry Model/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('tab', { name: /03 · Historical Milestones/i }))
    expect(await screen.findByText(/EVM \+ VVPAT Rollout/i)).toBeInTheDocument()
    // CountryLanguageBar allows 1-click Hindi switching right inside the dossier header
    fireEvent.click(container.querySelector('.country-lang-bar.is-dossier [data-clb-locale="hi"]') as HTMLElement)
    expect(await screen.findByRole('heading', { level: 2, name: /भारत निर्वाचन आयोग/ })).toBeInTheDocument()
    fireEvent.click(container.querySelector('.country-lang-bar.is-dossier [data-clb-locale="en"]') as HTMLElement)
    await waitFor(() => expect(document.documentElement.lang).toBe('en'))

    // Option-A Act 03: SovereignGeographyStage (GeoJSON silhouette LTR isolated + 543 / 272 / 362)
    const geoWrap = container.querySelector('.sgs-geo-ltr-wrap')
    expect(geoWrap).not.toBeNull()
    expect(geoWrap?.getAttribute('dir')).toBe('ltr')
    expect(container.querySelector('.sgs-geo-svg path')).not.toBeNull()
    expect(container.querySelector('.sgs-colossal-num')?.textContent).toBe('543')
    expect(screen.getByText('272')).toBeInTheDocument()
    expect(screen.getByText('362')).toBeInTheDocument()

    // Option-A Act 04: CivicBallotFilmstrip (4 Roman-numeral frames I–IV + MediaVault Lightbox)
    expect(container.querySelectorAll('.cbf-frame').length).toBe(4)
    const vaultCards = container.querySelectorAll('.mv-card')
    expect(vaultCards.length).toBe(3)
    fireEvent.click(vaultCards[0])
    expect(container.querySelector('.mv-lightbox-backdrop')).not.toBeNull()
    fireEvent.click(screen.getByRole('button', { name: /Close archive viewer/i }))
  })

  it('switches /country/IN to hi, te, and ar via custom LanguageMenuPopover with 100% translated dossier and LTR-isolated map', async () => {
    const { container } = renderAt('/country/IN')
    expect(await screen.findByRole('heading', { level: 1, name: 'India' })).toBeInTheDocument()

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
    fireEvent.click(container.querySelector('.cmb-dossier-tabs [role="tab"]:nth-child(3)') as HTMLElement)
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
      fireEvent.click(kr.container.querySelector('.country-lang-bar.is-hero [data-clb-locale="ko"]') as HTMLElement)
      await waitFor(() => expect(document.documentElement.lang).toBe('ko'))
      expect((await screen.findAllByText(/대한민국|한국어/)).length).toBeGreaterThan(0)
      fireEvent.click(kr.container.querySelector('.country-lang-bar.is-hero [data-clb-locale="en"]') as HTMLElement)
      await waitFor(() => expect(document.documentElement.lang).toBe('en'))
      kr.unmount()

      // India: +19 Regional drawer exposes Santali (sat), Manipuri (mni), etc. + pinned TopNav header
      const inView = renderAt('/country/IN')
      fireEvent.click(inView.container.querySelector('.country-lang-bar.is-hero .clb-more-btn') as HTMLElement)
      expect(inView.container.querySelectorAll('[data-clb-option]').length).toBe(19)
      expect(inView.container.querySelector('[data-clb-option="sat"]')).not.toBeNull()
      fireEvent.click(screen.getByRole('button', { name: /Select UI language/i }))
      expect(inView.container.querySelector('[data-pinned-header="IN"]')).not.toBeNull()
      inView.unmount()

      // Timor-Leste: Tetum (tet) + Português (pt) inline pills
      const tl = renderAt('/country/TL')
      expect(tl.container.querySelector('.country-lang-bar.is-hero [data-clb-locale="tet"]')).not.toBeNull()
      expect(tl.container.querySelector('.country-lang-bar.is-hero [data-clb-locale="pt"]')).not.toBeNull()
      tl.unmount()

      // Iraq: Kurdish Sorani (ckb — RTL)
      const iq = renderAt('/country/IQ')
      fireEvent.click(iq.container.querySelector('.country-lang-bar.is-hero [data-clb-locale="ckb"]') as HTMLElement)
      await waitFor(() => {
        expect(document.documentElement.lang).toBe('ckb')
        expect(document.documentElement.dir).toBe('rtl')
      })
      expect((await screen.findAllByText(/دەستوور/)).length).toBeGreaterThan(0)
      fireEvent.click(iq.container.querySelector('.country-lang-bar.is-hero [data-clb-locale="en"]') as HTMLElement)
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
      expect(await screen.findByText(/ACT 03 · LIVING TERRITORY & LEGISLATIVE SCALE/i)).toBeInTheDocument()
      expect(container.querySelector('.sgs-optical-rule')).toBeNull()
      unmount()
    }
  })

  it('opens and skips/replays CountryTheaterCurtain with cultural monument (Taj Mahal)', async () => {
    renderAt('/country/IN')
    const curtain = await screen.findByRole('dialog', { name: /India cultural monument cinema portal/i })
    expect(curtain).toHaveTextContent(/Taj Mahal/i)
    fireEvent.click(screen.getByRole('button', { name: /Skip India opening portal/i }))
    await waitFor(() => {
      expect(screen.queryByRole('dialog', { name: /India cultural monument cinema portal/i })).not.toBeInTheDocument()
    })
  })

  it('keeps /knowledge strictly neutral ("Learn & Quiz" with 3 tabs, ZERO country-vs-country comparator) and deterministic quiz', async () => {
    const { container } = renderAt('/knowledge')
    expect(await screen.findByRole('heading', { level: 1, name: /Learn & Quiz/i })).toBeInTheDocument()
    expect(screen.queryByRole('tab', { name: /Compare Countries/i })).toBeNull()
    expect(container.textContent).not.toMatch(/Compare & Quiz|Collide two nations|Side-by-Side Country Comparator/i)
    expect(container.querySelector('.meridian-stage')).toBeNull()
    expect(screen.getByRole('tab', { name: /48 Countries/i })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: /Quick Quiz/i })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: /Ask & Search/i })).toBeInTheDocument()

    const q1 = generateDeterministicQuiz({ type: 'all' }, 15)
    const q2 = generateDeterministicQuiz({ type: 'all' }, 15)
    expect(q1.map((q) => q.id)).toEqual(q2.map((q) => q.id))
    expect(q1.some((q) => q.subregion === 'West Asia')).toBe(true)

    expect(classifyScriptDirection('IN', 'भारत')).toBe('ltr')
    expect(classifyScriptDirection('JP', '日本')).toBe('vertical')
    expect(classifyScriptDirection('AE', 'الإمارات العربيّة المُتَّحِدة')).toBe('rtl')
    const sq = resamplePolygonPoints([[0, 0], [10, 0], [10, 10], [0, 10]], 16)
    expect(interpolatePolygons(sq, sq, 0.5).startsWith('M')).toBe(true)
  })
})
