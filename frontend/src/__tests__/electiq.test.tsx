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
    }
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
    expect(screen.getAllByRole('group', { name: /4-Governance-Model Color Key/i }).length).toBeGreaterThanOrEqual(2)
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
    expect(container.querySelector('.holo-glass-chip[data-morph-ready="true"]')).not.toBeNull()
    expect(container.querySelector('.floating-glass-dock')).not.toBeNull()
    expect(container.textContent).not.toMatch(/35\.5°N|68\.2°E|Wikidata P150/i)
    expect(container.textContent).not.toMatch(/\b(lower_chamber|upper_chamber)\b/)

    // Brand-new simple visual story sections (zero old Chapter I–IV or Snapshot Card labels!)
    expect(screen.getByText(/How This Country Works/i)).toBeInTheDocument()
    expect(screen.getByText(/Inside the Lawmaking Chambers/i)).toBeInTheDocument()
    expect(screen.getByText(/How the Election Body Started/i)).toBeInTheDocument()
    expect(screen.getByText(/How a Citizen’s Vote Turns Into a Seat/i)).toBeInTheDocument()
    expect(container.textContent).not.toMatch(/CHAPTER I|Snapshot Card|PASS I/i)

    // Simple majority === 272 seats (elected_seats = 543)
    expect(screen.getByText(/Majority Needed to Pass a Law \(272 seats\)/i)).toBeInTheDocument()

    // Lower <-> Upper House switch
    fireEvent.click(screen.getByRole('tab', { name: /Upper House/i }))
    expect(screen.getByText(/Majority Needed to Pass a Law \(123 seats\)/i)).toBeInTheDocument()

    // Chapter switch without scrollTo(0, 0) fight
    scrollSpy.mockClear()
    fireEvent.click(screen.getByRole('button', { name: /Lawmaking Chambers/i }))
    expect(scrollSpy).not.toHaveBeenCalledWith(0, 0)
    scrollSpy.mockRestore()
  })

  it('evaluates majority slider outcomes cleanly in simple everyday English', async () => {
    expect(getMajorityStatus(250, 543).label).toMatch(/needs other groups/i)
    expect(getMajorityStatus(272, 543).label).toMatch(/everyday laws/i)
    expect(getMajorityStatus(362, 543).label).toMatch(/Supermajority/i)

    renderAt('/country/IN/divisions')
    const slider = await screen.findByRole('slider', { name: /Drag to test seat majority/i })
    fireEvent.change(slider, { target: { value: '200' } })
    expect(await screen.findByText(/needs other groups/i)).toBeInTheDocument()
    fireEvent.change(slider, { target: { value: '272' } })
    expect(await screen.findByText(/Majority reached/i)).toBeInTheDocument()
    fireEvent.change(slider, { target: { value: '362' } })
    expect(await screen.findByText(/Supermajority reached/i)).toBeInTheDocument()
  })

  it('switches Kazakhstan Before vs. After 2026 Merger (148 in 2 houses -> 145 in 1 house)', async () => {
    renderAt('/country/KZ/divisions')
    expect(await screen.findByText(/Before 2026: 148 Seats in 2 Houses/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /After \(145 · 1 House\)/i }))
    expect(await screen.findByText(/After 2026: 145 Seats in 1 House \(Kurultai\)/i)).toBeInTheDocument()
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

  it('hides the Parliament slider on non-electoral chambers (SA, CN, AF)', async () => {
    for (const iso of ['SA', 'CN', 'AF'] as const) {
      const { unmount } = renderAt(`/country/${iso}/rules`)
      expect(screen.queryByRole('slider', { name: /Drag to test seat majority/i })).not.toBeInTheDocument()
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
})
