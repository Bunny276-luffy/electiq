import { describe, expect, it } from 'vitest'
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

  it('renders unobstructed Living Atlas hero, ALL 48 countries in gallery slider, zero Fauna text, and mobile nav drawer on /', () => {
    const { container } = renderAt('/')
    expect(screen.getByRole('heading', { level: 1, name: /The Living Atlas/i })).toBeInTheDocument()
    expect(container.querySelectorAll('.gallery-placard').length).toBe(48)
    expect(container.textContent).not.toMatch(/\bFauna:\b|\bRoyal Bengal Tiger\b|\bGiant Panda\b/i)
    expect(container.querySelectorAll('.asia-map-country').length).toBe(48)

    // Responsive hamburger drawer works
    const menuBtn = screen.getByRole('button', { name: /Open navigation menu/i })
    fireEvent.click(menuBtn)
    expect(screen.getByRole('dialog', { name: /Mobile navigation menu/i })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Close navigation menu/i }))

    // Gallery sub-region filter works dynamically
    fireEvent.click(screen.getByRole('tab', { name: /^South \(9\)$/i }))
    expect(container.querySelectorAll('.gallery-placard').length).toBe(9)
    fireEvent.click(screen.getAllByRole('tab', { name: /^All 48$/i })[0])
    expect(container.querySelectorAll('.gallery-placard').length).toBe(48)
  })

  it('renders the 3 Option-A full-bleed scrollytelling acts on /country/IN with zero hallucinated metrics or sci-fi copy', async () => {
    const { container } = renderAt('/country/IN')
    expect(await screen.findByRole('heading', { level: 1, name: 'India' })).toBeInTheDocument()

    // Strictly zero old/hallucinated/sci-fi UI elements
    expect(container.textContent).not.toMatch(/Autonomy Index|94 \/ 100|VVPAT Hologram|Fire a Vote Pulse|DEMO BALLOT|Royal Bengal Tiger/i)
    expect(container.querySelector('.chs-stage')).toBeNull()
    expect(container.querySelector('.strata-glass-slab')).toBeNull()
    expect(container.querySelector('.conduit-beam-rail')).toBeNull()

    // Option-A Act 02: CulturalMandateBackdrop
    expect(container.querySelector('.cmb-stage')).not.toBeNull()
    expect(screen.getByText(/ACT 02 · ARCHITECTURAL SOUL & CONSTITUTIONAL REFEREE/i)).toBeInTheDocument()
    expect(container.textContent).toMatch(/Taj Mahal/i)

    // Option-A Act 03: SovereignGeographyStage (GeoJSON silhouette + 543 / 272 / 362)
    expect(container.querySelector('.sgs-geo-svg path')).not.toBeNull()
    expect(container.querySelector('.sgs-colossal-num')?.textContent).toBe('543')
    expect(screen.getByText('272')).toBeInTheDocument()
    expect(screen.getByText('362')).toBeInTheDocument()

    // Option-A Act 04: CivicBallotFilmstrip (4 Roman-numeral frames I–IV)
    expect(container.querySelectorAll('.cbf-frame').length).toBe(4)
  })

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

  it('keeps Meridian Split Comparator clean (zero semi-circles) and deterministic quiz', async () => {
    const { container } = renderAt('/knowledge')
    fireEvent.click(await screen.findByRole('tab', { name: /Compare Countries/i }))
    expect(container.querySelector('.meridian-mini-hemi')).toBeNull()
    expect(container.querySelectorAll('.meridian-power-crest').length).toBe(2)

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
