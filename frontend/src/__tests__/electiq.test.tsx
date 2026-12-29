import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { ThemeProvider } from '../context/ThemeContext'
import { MotionProvider } from '../context/MotionContext'
import { App } from '../App'
import { ALL_COUNTRIES, EMB_MODELS, formatCleanAdminSentence, getCleanAdminPair, wcagContrast } from '../data/electoralData'
import { ASIA_GEO, MODEL_PALETTE } from '../data/asiaGeoData'
import { generateDeterministicQuiz } from '../data/quizEngine'
import { ALL_ART_ISO2, getCountryArt, TOPOLOGY_LIST } from '../data/countryArtManifest'
import { classifyScriptDirection, interpolatePolygons, resamplePolygonPoints } from '../utils/pathMorph'
import { getMajorityStatus } from '../components/story/ParliamentVisualBuilder'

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

describe('ElectIQ — Brand-New Simple Visual Story Modules Suite', () => {
  it('bundles 48 Natural Earth 50m polygons, 48/48 data_as_of, integer seat counts, and KZ 145-seat Kurultai', () => {
    expect(ASIA_GEO.features.length).toBe(48)
    const geoIsos = new Set(ASIA_GEO.features.map((f) => f.id))
    for (const c of ALL_COUNTRIES) {
      expect(geoIsos.has(c.iso2)).toBe(true)
      expect(typeof c.data_as_of).toBe('string')
      expect(c.data_as_of.length).toBeGreaterThanOrEqual(10)
      for (const k of ['elected_seats', 'ipu_raw_seats', 'active_current_seats'] as const) {
        const v = c.legislature[k]
        expect(v === null || typeof v === 'number').toBe(true)
      }
    }
    const mv = ALL_COUNTRIES.find((c) => c.iso2 === 'MV')!
    expect(mv.legislature.elected_seats).toBe(93)

    const kz = ALL_COUNTRIES.find((c) => c.iso2 === 'KZ')!
    expect(kz.legislature.structure).toBe('Unicameral')
    expect(kz.legislature.elected_seats).toBe(145)
    expect(kz.legislature.chambers[0].name).toBe('Kurultai')
  })

  it('produces zero duplicate admin unit strings across all 48 Asian countries', () => {
    for (const c of ALL_COUNTRIES) {
      const pair = getCleanAdminPair(c)
      expect(pair.headline.toLowerCase()).not.toBe(pair.detail.toLowerCase())
      expect(pair.headline.toLowerCase().includes(pair.detail.toLowerCase())).toBe(false)
      const sentence = formatCleanAdminSentence(c)
      expect(sentence).not.toMatch(/\((\w+)\)\s*\(\1\)/i)
      expect(sentence).not.toMatch(/Prefectures\s*\(Prefectures\)/i)
      expect(sentence).not.toMatch(/Regions\s*\(Regions/i)
    }
    const sa = ALL_COUNTRIES.find((c) => c.iso2 === 'SA')!
    expect(formatCleanAdminSentence(sa)).toBe('13 Administrative Regions (Emirates)')
  })

  it('maintains WCAG >= 4.5:1 contrast for ALL 48 country themes AND governance model badges', () => {
    for (const c of ALL_COUNTRIES) {
      expect(wcagContrast(c.theme.light.primary_hex, '#ffffff')).toBeGreaterThanOrEqual(4.5)
      expect(wcagContrast(c.theme.dark.primary_hex, '#0b0f19')).toBeGreaterThanOrEqual(4.5)
    }
    for (const m of EMB_MODELS) {
      const pal = MODEL_PALETTE[m]
      expect(wcagContrast(pal.badge, '#f7f4ec')).toBeGreaterThanOrEqual(4.5)
      expect(wcagContrast(pal.badgeDark, '#111622')).toBeGreaterThanOrEqual(4.5)
    }
  })

  it('renders BOTH 3D Globe at top AND 2D Asia Map down below with Pause control and 4-Model Color Key', () => {
    const { container } = renderAt('/')
    const pauseBtn = screen.getByRole('button', { name: /Pause globe auto-rotation/i })
    expect(pauseBtn).toHaveAttribute('aria-pressed', 'false')
    fireEvent.click(pauseBtn)
    expect(screen.getByRole('button', { name: /Resume globe auto-rotation/i })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getAllByRole('group', { name: /4-Governance-Model Color Key/i }).length).toBeGreaterThanOrEqual(1)
    expect(container.querySelectorAll('.asia-map-country').length).toBe(48)
  })

  it('opens a SINGLE mobile tap preview sheet with loaded flag src on narrow viewport (<= 900px)', async () => {
    const originalWidth = window.innerWidth
    Object.defineProperty(window, 'innerWidth', { configurable: true, writable: true, value: 390 })
    try {
      const { container } = renderAt('/')
      expect(container.querySelectorAll('.asia-map-country').length).toBe(48)
      fireEvent.click(container.querySelector('path[data-iso2="JP"]')!)
      const sheet = await screen.findByRole('dialog', { name: /Japan quick preview/i })
      expect(sheet).toBeInTheDocument()
      expect(screen.getAllByRole('dialog').length).toBe(1)
      expect(sheet.querySelector('img')?.getAttribute('src')).toContain('wikimedia.org')
    } finally {
      Object.defineProperty(window, 'innerWidth', { configurable: true, writable: true, value: originalWidth })
    }
  })

  it('renders standalone flag (zero sparkle pill box), zero heavy SVG filters, simple visual stories & IN 272 majority', async () => {
    const scrollSpy = vi.spyOn(window, 'scrollTo')
    const { container } = renderAt('/country/IN/rules')
    expect(await screen.findByRole('heading', { level: 1, name: 'India' })).toBeInTheDocument()
    expect(screen.getAllByText(/भारत/).length).toBeGreaterThan(0)

    // Flag stands cleanly alone (no gray sparkle pill next to it!)
    const flagCluster = container.querySelector('.spatial-flag-cluster')!
    expect(flagCluster.querySelectorAll('span, .glass-pill-muted').length).toBe(0)

    // Zero heavy SVG blur/displacement filters left in country hero
    expect(container.querySelector('feDisplacementMap')).toBeNull()
    expect(container.querySelector('.film-progress-rail')).not.toBeNull()
    expect(container.querySelector('.huxley-filmstrip-section')).not.toBeNull()
    expect(container.textContent).not.toMatch(/35\.5°N|68\.2°E|Wikidata P150/i)
    expect(container.textContent).not.toMatch(/\b(lower_chamber|upper_chamber)\b/)

    // Brand-new Huxley full-bleed scrollytelling film acts
    expect(screen.getByText(/How India Governs/i)).toBeInTheDocument()
    expect(screen.getByText(/Inside the Lawmaking Chambers/i)).toBeInTheDocument()
    expect(screen.getByText(/How the Election Body Started/i)).toBeInTheDocument()
    expect(screen.getByText(/How a Citizen’s Vote Turns Into a Seat/i)).toBeInTheDocument()
    expect(screen.getByText(/Independence & Mandate Scope/i)).toBeInTheDocument()
    expect(container.textContent).not.toMatch(/CHAPTER I|Snapshot Card|PASS I/i)
    expect(container.querySelector('.magnetic-cursor-dot')).toBeNull()
    expect(container.querySelector('.magnetic-cursor-ring')).toBeNull()

    // Zero AI prompt badges / layout meta-tags in user-facing hero
    expect(container.textContent).not.toMatch(/Radial Mandala Court|Agra Red Sandstone|Orbital Bento Islands/i)

    // Simple majority === 272 seats (elected_seats = 543)
    expect(screen.getByText(/Majority Needed to Pass a Law \(272 seats\)/i)).toBeInTheDocument()

    // Lower <-> Upper House switch
    fireEvent.click(screen.getByRole('tab', { name: /Upper House/i }))
    expect(screen.getByText(/Majority Needed to Pass a Law \(123 seats\)/i)).toBeInTheDocument()

    // Chapter switch via right-edge Film Progress Rail without scrollTo(0, 0) fight
    scrollSpy.mockClear()
    fireEvent.click(screen.getByRole('button', { name: /The Chamber/i }))
    expect(scrollSpy).not.toHaveBeenCalledWith(0, 0)
    scrollSpy.mockRestore()
  })

  it('switches open-canvas legislative quorum presets (Majority / 2/3 Supermajority / Full House) cleanly', async () => {
    expect(getMajorityStatus(250, 543).label).toMatch(/needs other groups/i)
    expect(getMajorityStatus(272, 543).label).toMatch(/everyday laws/i)
    expect(getMajorityStatus(362, 543).label).toMatch(/Supermajority/i)

    renderAt('/country/IN/divisions')
    const superBtn = await screen.findByRole('button', { name: /2\/3 Supermajority · 362/i })
    fireEvent.click(superBtn)
    expect(superBtn).toHaveAttribute('aria-pressed', 'true')
    const fullBtn = screen.getByRole('button', { name: /Full House · 543/i })
    fireEvent.click(fullBtn)
    expect(fullBtn).toHaveAttribute('aria-pressed', 'true')
  })

  it('switches Kazakhstan Before vs. After 2026 Merger (148 in 2 houses -> 145 in 1 house) and shows Unicameral label', async () => {
    renderAt('/country/KZ/divisions')
    expect(await screen.findByText(/Before 2026: 148 Seats in 2 Houses/i)).toBeInTheDocument()
    expect(screen.getByText(/MÄJILIS · 98 SEATS/i)).toBeInTheDocument()
    expect(screen.getByText(/SENATE · 50 SEATS/i)).toBeInTheDocument()
    expect(screen.getByText(/Unicameral Assembly/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /After \(145 · 1 House\)/i }))
    expect(await screen.findByText(/After 2026: 145 Seats in 1 House \(Kurultai\)/i)).toBeInTheDocument()
    expect(screen.getByText(/KURULTAI · 145 SEATS/i)).toBeInTheDocument()
  })

  it('renders 360 degree circular Majlis council ring for Saudi Arabia without LOWER CHAMBER label', async () => {
    renderAt('/country/SA/divisions')
    expect(await screen.findByRole('img', { name: /360 degree circular council layout/i })).toBeInTheDocument()
    expect(screen.getByText(/Consultative Council/i)).toBeInTheDocument()
    expect(screen.queryByText(/^Lower Chamber$/i)).not.toBeInTheDocument()
    expect(screen.getAllByText(/13 Administrative Regions \(Emirates\)/i).length).toBeGreaterThanOrEqual(1)
    expect(screen.queryByText(/151 elected seats/i)).not.toBeInTheDocument()
  })

  it('adapts simple voting paths honestly for SA, BN, AE, QA, CN, AF', async () => {
    const cases: Array<[string, RegExp]> = [
      ['SA', /How Representatives Are Chosen in Saudi Arabia/i],
      ['BN', /How Representatives Are Chosen in Brunei/i],
      ['AE', /How Representatives Are Chosen in the UAE/i],
      ['QA', /How Representatives Are Chosen in Qatar/i],
      ['CN', /How Representatives Are Chosen in China/i],
      ['AF', /How Representatives Are Chosen in Afghanistan/i],
    ]
    for (const [iso, pattern] of cases) {
      const { unmount } = renderAt(`/country/${iso}/rules`)
      expect(await screen.findByText(pattern)).toBeInTheDocument()
      unmount()
    }
  })

  it('opens and skips/replays CountryTheaterCurtain and toggles Parliament <-> Specialty lens', async () => {
    renderAt('/country/IN')
    const curtain = await screen.findByRole('dialog', { name: /India national specialty cinema portal/i })
    expect(curtain).toHaveTextContent(/Royal Bengal Tiger/i)
    fireEvent.click(screen.getByRole('button', { name: /Skip India opening portal/i }))
    await waitFor(() => {
      expect(screen.queryByRole('dialog', { name: /India national specialty cinema portal/i })).not.toBeInTheDocument()
    })

    const lensBtn = screen.getByRole('button', { name: /Toggle between India parliament architecture and Royal Bengal Tiger/i })
    fireEvent.click(lensBtn)
    expect(lensBtn).toHaveClass('is-active')

    fireEvent.click(screen.getByRole('button', { name: /Replay India opening curtain/i }))
    expect(await screen.findByRole('dialog', { name: /India national specialty cinema portal/i })).toBeInTheDocument()
  })

  it('renders Knowledge Hub FLIP Cluster, Comparator, Deterministic Quiz & 5-slide Presentation deck', async () => {
    const { unmount } = renderAt('/knowledge')
    expect(await screen.findByRole('img', { name: /Proportional breakdown of 48 nations/i })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('tab', { name: /Compare Countries/i }))
    expect(screen.getAllByText(/145 seats/i).length).toBeGreaterThan(0)
    const q1 = generateDeterministicQuiz({ type: 'all' }, 15)
    const q2 = generateDeterministicQuiz({ type: 'all' }, 15)
    expect(q1.map((q) => q.id)).toEqual(q2.map((q) => q.id))
    unmount()

    renderAt('/presentation')
    expect(await screen.findByText(/Slide 1 \/ 5/i)).toBeInTheDocument()
  })

  it('hides legislative quorum controls on non-electoral chambers (SA, CN, AF)', async () => {
    for (const iso of ['SA', 'CN', 'AF'] as const) {
      const { unmount } = renderAt(`/country/${iso}/rules`)
      expect(screen.queryByRole('group', { name: /Select legislative quorum threshold/i })).not.toBeInTheDocument()
      unmount()
    }
  })

  it('includes West Asia sub-region questions in the deterministic quiz', () => {
    const all = generateDeterministicQuiz({ type: 'all' }, 15)
    const westAsia = all.filter((q) => q.subregion === 'West Asia')
    expect(westAsia.length).toBeGreaterThan(0)
    const waSub = generateDeterministicQuiz({ type: 'subregion', subregion: 'West Asia' }, 5)
    expect(waSub.length).toBeGreaterThan(0)
  })

  it('classifies native script directions and resamples polygon morph paths', () => {
    expect(classifyScriptDirection('IN', 'भारत')).toBe('ltr')
    expect(classifyScriptDirection('JP', '日本')).toBe('vertical')
    expect(classifyScriptDirection('AE', 'الإمارات العربيّة المُتَّحِدة')).toBe('rtl')
    const sq = resamplePolygonPoints([[0, 0], [10, 0], [10, 10], [0, 10]], 16)
    expect(sq.length).toBe(16)
    expect(interpolatePolygons(sq, sq, 0.5).startsWith('M')).toBe(true)
  })

  it('verifies countryArtManifest: 48 unique materials, 12 topologies, distinct visual worlds & WCAG-AA contrast', () => {
    expect(ALL_ART_ISO2.length).toBe(48)
    expect(TOPOLOGY_LIST.length).toBe(12)
    const materials = new Set<string>()
    const usedTopologies = new Set<number>()
    for (const c of ALL_COUNTRIES) {
      const art = getCountryArt(c)
      materials.add(art.material)
      usedTopologies.add(art.topologyId)
      expect(wcagContrast(art.accentLight, '#ffffff')).toBeGreaterThanOrEqual(4.5)
      expect(wcagContrast(art.accentLight, '#f7f4ec')).toBeGreaterThanOrEqual(4.5)
      expect(wcagContrast(art.accentDark, '#070d19')).toBeGreaterThanOrEqual(4.5)
      expect(wcagContrast(art.accentDark, '#0d1526')).toBeGreaterThanOrEqual(4.5)
    }
    expect(materials.size).toBe(48)
    expect(usedTopologies.size).toBe(12)

    const pk = getCountryArt(ALL_COUNTRIES.find((c) => c.iso2 === 'PK')!)
    const sa = getCountryArt(ALL_COUNTRIES.find((c) => c.iso2 === 'SA')!)
    expect(pk.material).not.toBe(sa.material)
    expect(pk.accentLight).not.toBe(sa.accentLight)
    expect(pk.topologyId).not.toBe(sa.topologyId)

    const id = getCountryArt(ALL_COUNTRIES.find((c) => c.iso2 === 'ID')!)
    const jp = getCountryArt(ALL_COUNTRIES.find((c) => c.iso2 === 'JP')!)
    const sg = getCountryArt(ALL_COUNTRIES.find((c) => c.iso2 === 'SG')!)
    const bh = getCountryArt(ALL_COUNTRIES.find((c) => c.iso2 === 'BH')!)
    expect(new Set([id.accentLight, jp.accentLight, sg.accentLight, bh.accentLight]).size).toBe(4)
  })

  it('switches the 3D Multiverse between Globe, 5 Sub-Regions, and 4 EMB Clusters + toggles Sound HUD', async () => {
    renderAt('/')
    const tabGlobe = screen.getByRole('tab', { name: /3D Globe/i })
    const tabSub = screen.getByRole('tab', { name: /5 Sub-Regions/i })
    const tabClusters = screen.getByRole('tab', { name: /4 EMB Clusters/i })

    expect(tabGlobe).toHaveAttribute('aria-selected', 'true')
    fireEvent.click(tabSub)
    expect(tabSub).toHaveAttribute('aria-selected', 'true')
    fireEvent.click(tabClusters)
    expect(tabClusters).toHaveAttribute('aria-selected', 'true')

    const soundBtn = screen.getByRole('button', { name: /Enable sound effects/i })
    expect(soundBtn).toHaveAttribute('aria-pressed', 'false')
    fireEvent.click(soundBtn)
    expect(screen.getByRole('button', { name: /Mute sound effects/i })).toHaveAttribute('aria-pressed', 'true')
  })

  it('interacts with Meridian Split Comparator (hiding Country C in 2-country mode) and Physics Quiz Token Tray', async () => {
    renderAt('/knowledge')
    fireEvent.click(screen.getByRole('tab', { name: /Compare Countries/i }))
    expect(screen.queryByLabelText(/^Country C$/i)).not.toBeInTheDocument()
    const handle = await screen.findByRole('slider', { name: /Drag center meridian handle/i })
    fireEvent.change(handle, { target: { value: '68' } })
    expect(handle).toHaveValue('68')

    fireEvent.click(screen.getByRole('button', { name: /Switch to 3-Country Matrix/i }))
    expect(screen.getByLabelText(/^Country C$/i)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('tab', { name: /Quick Quiz/i }))
    expect(await screen.findByLabelText(/quiz token tray/i)).toBeInTheDocument()
  })

  it('binds Legislature facts (NOT commissioner appointment text) under Row 2 (# [Seats]) for IN & MN', async () => {
    const rIn = renderAt('/country/IN')
    const rowsIn = rIn.container.querySelectorAll('.huxley-lore-row')
    expect(rowsIn[1].textContent).toMatch(/Lok Sabha/i)
    expect(rowsIn[1].textContent).not.toMatch(/Chief Election Commissioner/i)
    expect(rowsIn[2].textContent).toMatch(/Minimum voting age/i)
    rIn.unmount()

    const rMn = renderAt('/country/MN')
    const rowsMn = rMn.container.querySelectorAll('.huxley-lore-row')
    expect(rowsMn[1].textContent).toMatch(/# 126/)
    expect(rowsMn[1].textContent).toMatch(/Aimags/i)
    expect(rowsMn[1].textContent).not.toMatch(/appointed by the President/i)
    rMn.unmount()
  })

  it('exercises Tactile Voting Hardware Sandboxes for IN (EVM/VVPAT), JP (Dual-Vote), ID (Paper), and AE (Switchboard)', async () => {
    const rIn = renderAt('/country/IN/rules')
    const evmBtn = await screen.findByRole('button', { name: /Cast demo EVM vote for Candidate A/i })
    fireEvent.click(evmBtn)
    expect(await screen.findByText(/VERIFIED PAPER SLIP/i)).toBeInTheDocument()
    rIn.unmount()

    const rJp = renderAt('/country/JP/rules')
    expect(await screen.findByText(/Split-Ticket Constituency \+ Party-List Simulator/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Party List C/i }))
    expect(await screen.findByText(/PR pool credit goes to/i)).toBeInTheDocument()
    rJp.unmount()

    const rId = renderAt('/country/ID/rules')
    const stampBtn = await screen.findByRole('button', { name: /1\. Stamp Ballot/i })
    fireEvent.click(stampBtn)
    expect(await screen.findByText(/STAMPED/i)).toBeInTheDocument()
    rId.unmount()

    const rAe = renderAt('/country/AE/rules')
    const ageSlider = await screen.findByRole('slider', { name: /Test citizen age eligibility/i })
    fireEvent.change(ageSlider, { target: { value: '30' } })
    expect(await screen.findByText(/Meets 25\+ age threshold/i)).toBeInTheDocument()
    rAe.unmount()
  })
})
