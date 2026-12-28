import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { ThemeProvider } from '../context/ThemeContext'
import { MotionProvider } from '../context/MotionContext'
import { App } from '../App'
import { ALL_COUNTRIES, EMB_MODELS, formatCleanAdminSentence, getCleanAdminPair, wcagContrast } from '../data/electoralData'
import { ASIA_GEO, MODEL_PALETTE } from '../data/asiaGeoData'
import { generateDeterministicQuiz } from '../data/quizEngine'
import { classifyScriptDirection, interpolatePolygons, resamplePolygonPoints } from '../utils/pathMorph'
import { getMajorityStatus } from '../components/SeatHemicycleInteractive'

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

describe('ElectIQ: The Living Atlas — Hardened Regression Suite', () => {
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
    expect(typeof mv.legislature.elected_seats).toBe('number')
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
      expect(sentence).not.toMatch(/Governorates\s*\(Governorates\)/i)
      expect(sentence).not.toMatch(/Emirates\s*\(Emirates\)/i)
    }
  })

  it('maintains WCAG >= 4.5:1 contrast for ALL 48 country themes AND governance model badges (Light + Dark)', () => {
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

  it('renders unified Globe-to-Map stage with Pause control, 4-Model Color Key, and 48-path flat map toggle', async () => {
    const { container } = renderAt('/')
    const pauseBtn = screen.getByRole('button', { name: /Pause globe auto-rotation/i })
    expect(pauseBtn).toHaveAttribute('aria-pressed', 'false')
    fireEvent.click(pauseBtn)
    expect(screen.getByRole('button', { name: /Resume globe auto-rotation/i })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('group', { name: /4-Governance-Model Color Key/i })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /Unroll Flat Map/i }))
    await waitFor(() => {
      expect(container.querySelectorAll('.asia-map-country').length).toBe(48)
    })
  })

  it('opens a SINGLE mobile tap preview sheet with loaded flag src on narrow viewport (<= 900px)', async () => {
    const originalWidth = window.innerWidth
    Object.defineProperty(window, 'innerWidth', { configurable: true, writable: true, value: 390 })
    try {
      const { container } = renderAt('/')
      fireEvent.click(screen.getByRole('button', { name: /Unroll Flat Map/i }))
      await waitFor(() => {
        expect(container.querySelectorAll('.asia-map-country').length).toBe(48)
      })
      fireEvent.click(container.querySelector('path[data-iso2="JP"]')!)
      const sheet = await screen.findByRole('dialog', { name: /Japan quick preview/i })
      expect(sheet).toBeInTheDocument()
      expect(screen.getAllByRole('dialog').length).toBe(1)
      expect(sheet.querySelector('img')?.getAttribute('src')).toContain('wikimedia.org')
    } finally {
      Object.defineProperty(window, 'innerWidth', { configurable: true, writable: true, value: originalWidth })
    }
  })

  it('renders CountryOvertureHero frameless map, IN majority === 272, zero lower_chamber leaks, and zero scrollTo(0) fight', async () => {
    const scrollSpy = vi.spyOn(window, 'scrollTo')
    const { container } = renderAt('/country/IN/rules')
    expect(await screen.findByRole('heading', { name: 'India' })).toBeInTheDocument()
    expect(screen.getAllByText(/भारत/).length).toBeGreaterThan(0)
    expect(container.querySelector('.carto-plate-svg path')).not.toBeNull()
    expect(container.querySelector('.exhibition-chapter .hairline-metrics')).toBeNull()
    expect(container.querySelector('.overture-hero')?.getAttribute('data-layout-variant')).toBe('monumental_split')
    expect(container.textContent).not.toMatch(/Monumental Split Atlas|Architectural Cinema Panorama|Asymmetric Bento Dossier|Ceremonial Diptych/i)

    // India Lok Sabha elected_seats = 543 -> 50% + 1 majority = 272 (NOT 273!)
    expect(screen.getByText(/Majority: 272 seats/i)).toBeInTheDocument()
    expect(screen.queryByText(/Majority: 273 seats/i)).not.toBeInTheDocument()

    // Zero raw lower_chamber / upper_chamber snake_case leaks anywhere on page
    expect(container.textContent).not.toMatch(/\b(lower_chamber|upper_chamber)\b/)

    // Bicameral Lower <-> Upper Chamber toggle
    const upperBtn = screen.getByRole('tab', { name: /Upper Chamber/i })
    fireEvent.click(upperBtn)
    expect(await screen.findByText(/Majority: 123 seats/i)).toBeInTheDocument()

    // Architectural horizontal/stepped schematic tab selection (I · II · III · IV)
    expect(container.querySelectorAll('.signal-pulse-packet').length).toBeGreaterThan(0)
    fireEvent.click(screen.getByRole('tab', { name: /02 Selection Panel/i }))
    expect(await screen.findByText(/2023 Appointment Act/i)).toBeInTheDocument()

    scrollSpy.mockClear()
    fireEvent.click(screen.getByRole('button', { name: /Divisions & Parliament/i }))
    expect(scrollSpy).not.toHaveBeenCalledWith(0, 0)

    expect(screen.getAllByText(/Verified Dec 2026/i).length).toBeGreaterThan(0)
    expect(screen.getByText(/Latest IPU chamber snapshot:/i)).toBeInTheDocument()
    expect(screen.queryByText(/Wikidata P150:\s*\d+/i)).not.toBeInTheDocument()
    expect(screen.getAllByText(/Constitution of India, Article 324; Representation of the People Acts \(1950, 1951\)/i).length).toBeGreaterThanOrEqual(1)
    expect(screen.getByText(/Constitutional Profile Instrument/i)).toBeInTheDocument()
    expect(screen.getByText(/Seat Scale vs\. Asia Maximum/i)).toBeInTheDocument()
    expect(screen.getByText(/EMB Independence Architecture/i)).toBeInTheDocument()
    scrollSpy.mockRestore()
  })

  it('renders 4 distinct hero layout_variant archetypes across IN, JP, KZ, and AE', async () => {
    const expected: Array<[string, string, string]> = [
      ['IN', 'monumental_split', 'India'],
      ['JP', 'cinema_panorama', 'Japan'],
      ['KZ', 'asymmetric_bento', 'Kazakhstan'],
      ['AE', 'ceremonial_diptych', 'United Arab Emirates'],
    ]
    for (const [iso, variant, name] of expected) {
      const { container, unmount } = renderAt(`/country/${iso}`)
      expect(await screen.findByRole('heading', { level: 1, name })).toBeInTheDocument()
      expect(container.querySelector('.overture-hero')?.getAttribute('data-layout-variant')).toBe(variant)
      expect(container.textContent).not.toMatch(/\b(lower_chamber|upper_chamber)\b/)
      unmount()
    }
  })

  it('suppresses animated signal-pulse packets when Motion: Reduced is active', async () => {
    window.localStorage.setItem('electiq-motion-pref', 'reduced')
    try {
      const { container } = renderAt('/country/IN')
      expect(await screen.findByRole('heading', { name: 'India' })).toBeInTheDocument()
      expect(container.querySelectorAll('.signal-pulse-packet').length).toBe(0)
      expect(screen.getByText(/Constitutional Profile Instrument/i)).toBeInTheDocument()
    } finally {
      window.localStorage.setItem('electiq-motion-pref', 'full')
    }
  })

  it('adapts Citizen-Journey Timelines for SA, BN, AE, QA, CN, AF', async () => {
    const cases: Array<[string, RegExp]> = [
      ['SA', /Royal Decree Shura & Municipal Voting Track/i],
      ['BN', /Appointed Legislative Council & Local Village Track/i],
      ['AE', /Emirati Electoral College & Ruler-Appointment Track/i],
      ['QA', /Post-2024 Appointed Shura & Municipal Voting Track/i],
      ['CN', /Multi-Tier People’s Congress Selection Track/i],
      ['AF', /Suspended 2004 Electoral Architecture/i],
    ]
    for (const [iso, pattern] of cases) {
      const { unmount } = renderAt(`/country/${iso}/rules`)
      expect(await screen.findByText(pattern)).toBeInTheDocument()
      unmount()
    }
  })

  it('renders Knowledge Hub FLIP Cluster summary bar, visual KZ comparator, and deterministic Quiz', async () => {
    renderAt('/knowledge')
    expect(await screen.findByRole('img', { name: /Proportional breakdown of 48 nations/i })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('tab', { name: /Side-by-Side Comparator/i }))
    expect(screen.getAllByText(/Kazakhstan/i).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/145 seats/i).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/Verified Dec 2026/i).length).toBeGreaterThan(0)

    const q1 = generateDeterministicQuiz({ type: 'all' }, 15)
    const q2 = generateDeterministicQuiz({ type: 'all' }, 15)
    expect(q1.length).toBe(15)
    expect(q1.map((q) => q.id)).toEqual(q2.map((q) => q.id))
  })

  it('navigates all 5 slides in the cinematic /presentation deck', async () => {
    renderAt('/presentation')
    expect(await screen.findByText(/Slide 1 \/ 5/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Next/i }))
    expect(await screen.findByText(/Four Electoral Governance Models Across Asia/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Next/i }))
    expect(await screen.findByText(/Primary Electoral Systems Across 48 Assemblies/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Next/i }))
    expect(await screen.findByText(/Country Spotlight Switcher/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Next/i }))
    expect(await screen.findByText(/Zero-Hallucination Civic Accuracy/i)).toBeInTheDocument()
  })

  it('evaluates Hypothetical Majority Simulator thresholds (272 simple / 362 supermajority) and slider interaction', async () => {
    expect(getMajorityStatus(250, 543).label).toMatch(/Minority/i)
    expect(getMajorityStatus(272, 543).label).toMatch(/Simple Legislative Majority/i)
    expect(getMajorityStatus(362, 543).label).toMatch(/2\/3 Constitutional Amendment/i)

    renderAt('/country/IN/divisions')
    const slider = await screen.findByRole('slider', { name: /Hypothetical seat allocation simulator/i })
    expect(screen.getByText(/HYPOTHETICAL SEAT SIMULATION/i)).toBeInTheDocument()

    fireEvent.change(slider, { target: { value: '200' } })
    expect(await screen.findByText(/Minority \/ Hung Chamber/i)).toBeInTheDocument()

    fireEvent.change(slider, { target: { value: '272' } })
    expect(await screen.findByText(/Simple Legislative Majority Reached/i)).toBeInTheDocument()

    fireEvent.change(slider, { target: { value: '362' } })
    expect(await screen.findByText(/2\/3 Constitutional Amendment Threshold Reached/i)).toBeInTheDocument()
  })

  it('scrubs Kazakhstan 2026 Bicameral (98+50=148) to Unicameral 145-seat Kurultai Merger Showpiece', async () => {
    renderAt('/country/KZ/divisions')
    const scrubber = await screen.findByRole('slider', { name: /Kazakhstan 2026 bicameral to unicameral Kurultai merger scrubber/i })
    expect(screen.getByTestId('kz-merger-stage').textContent).toMatch(/98 \+ 50 = 148/i)

    fireEvent.change(scrubber, { target: { value: '100' } })
    expect(screen.getByTestId('kz-merger-stage').textContent).toMatch(/145-Seat Kurultai/i)

    fireEvent.change(scrubber, { target: { value: '0' } })
    expect(screen.getByTestId('kz-merger-stage').textContent).toMatch(/Pre-Aug 2026 Bicameral/i)
  })

  it('classifies native script directions (LTR, RTL, Vertical) and resamples polygon morph paths', async () => {
    expect(classifyScriptDirection('IN', 'भारत')).toBe('ltr')
    expect(classifyScriptDirection('KR', '대한민국')).toBe('ltr')
    expect(classifyScriptDirection('KZ', 'Қазақстан')).toBe('ltr')
    expect(classifyScriptDirection('JP', '日本')).toBe('vertical')
    expect(classifyScriptDirection('CN', '中华人民共和国')).toBe('vertical')
    expect(classifyScriptDirection('AE', 'الإمارات العربيّة المُتَّحِدة')).toBe('rtl')
    expect(classifyScriptDirection('SA', 'المملكة العربية السعودية')).toBe('rtl')
    expect(classifyScriptDirection('PK', 'پاکستان')).toBe('rtl')

    const sq = resamplePolygonPoints([[0, 0], [10, 0], [10, 10], [0, 10]], 16)
    expect(sq.length).toBe(16)
    const morphed = interpolatePolygons(sq, sq, 0.5)
    expect(morphed.startsWith('M') && morphed.endsWith('Z')).toBe(true)

    const { container: aeDom, unmount: unmountAe } = renderAt('/country/AE')
    await screen.findByRole('heading', { level: 1, name: 'United Arab Emirates' })
    expect(aeDom.querySelector('[data-script-dir="rtl"]')).not.toBeNull()
    unmountAe()

    const { container: jpDom, unmount: unmountJp } = renderAt('/country/JP')
    await screen.findByRole('heading', { level: 1, name: 'Japan' })
    expect(jpDom.querySelector('[data-script-dir="vertical"]')).not.toBeNull()
    unmountJp()
  })

  it('links Kazakhstan 2026 merger showpiece from /knowledge', async () => {
    renderAt('/knowledge')
    expect(await screen.findByRole('link', { name: /Explore Showpiece: Kazakhstan 2026 Unicameral Merger/i })).toHaveAttribute(
      'href',
      '/country/KZ/divisions'
    )
  })

  it('opens and skips/replays CountryTheaterCurtain with verified 48/48 national wildlife photos', async () => {
    expect(ALL_COUNTRIES.every((c) => Boolean(c.images.wildlife?.url && c.images.wildlife?.animal_name))).toBe(true)
    expect(ALL_COUNTRIES.every((c) => Boolean(c.specialty?.photo_url && c.specialty?.title))).toBe(true)

    renderAt('/country/IN')
    const curtain = await screen.findByRole('dialog', { name: /India national specialty cinema portal/i })
    expect(curtain).toHaveTextContent(/Royal Bengal Tiger/i)

    fireEvent.click(screen.getByRole('button', { name: /Skip India opening portal/i }))
    await waitFor(() => {
      expect(screen.queryByRole('dialog', { name: /India national specialty cinema portal/i })).not.toBeInTheDocument()
    })

    const replayBtn = await screen.findByRole('button', { name: /Replay India opening curtain/i })
    fireEvent.click(replayBtn)
    expect(await screen.findByRole('dialog', { name: /India national specialty cinema portal/i })).toBeInTheDocument()
    expect(screen.getByText(/Past → Present · 3D Constitutional Evolution Rail/i)).toBeInTheDocument()
  })

  it('renders all 4 physical motion states (gas, liquid, semi-liquid, solid), comparison meters, and flowing streams', async () => {
    const { container } = renderAt('/country/IN/formation')
    expect(await screen.findByText(/Constitutional Pulse Board/i)).toBeInTheDocument()
    expect(container.querySelector('[data-physics-state="gas"]')).not.toBeNull()
    expect(container.querySelector('[data-physics-state="liquid"]')).not.toBeNull()
    expect(container.querySelector('[data-physics-state="semi-liquid"]')).not.toBeNull()
    expect(container.querySelector('[data-physics-state="solid"]')).not.toBeNull()
    expect(screen.getByText(/Voting Age Meter/i)).toBeInTheDocument()
    expect(screen.getByText(/Representation Ratio \(Women in Chamber/i)).toBeInTheDocument()
    expect(screen.getByText(/Seat Share & Turnout Meter/i)).toBeInTheDocument()
    expect(container.querySelector('#liquid-ripple-IN feDisplacementMap')).not.toBeNull()
    expect(container.querySelectorAll('.liquid-light-stream').length).toBeGreaterThanOrEqual(2)

    // Shared-layout morphing milestone card expansion in-place
    const originCard = screen.getByRole('button', { name: /Constitutional & Statutory Origin milestone/i })
    expect(originCard).toHaveAttribute('aria-expanded', 'false')
    fireEvent.click(originCard)
    expect(originCard).toHaveAttribute('aria-expanded', 'true')
    expect(await screen.findByText(/Source:/i)).toBeInTheDocument()
  })

  it('renders unified glassmorphism hero, holo-glass territory morph chip, floating pill dock, and specialty lens toggle', async () => {
    const { container } = renderAt('/country/IN')
    expect(await screen.findByRole('heading', { level: 1, name: 'India' })).toBeInTheDocument()
    expect(container.querySelector('.holo-glass-chip[data-morph-ready="true"]')).not.toBeNull()
    expect(container.querySelector('.floating-glass-dock')).not.toBeNull()
    expect(container.querySelectorAll('.fluid-node-capsule').length).toBeGreaterThanOrEqual(4)
    expect(container.textContent).not.toMatch(/35\.5°N|68\.2°E/)

    const lensBtn = screen.getByRole('button', { name: /Toggle between India parliament architecture and Royal Bengal Tiger/i })
    fireEvent.click(lensBtn)
    expect(lensBtn).toHaveClass('is-active')
    expect(lensBtn).toHaveTextContent(/PARLIAMENT/i)
  })
})
