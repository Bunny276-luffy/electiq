import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { ThemeProvider } from '../context/ThemeContext'
import { MotionProvider } from '../context/MotionContext'
import { App } from '../App'
import { ASIA48_TECH_MANIFEST, ALL_ASIA48_ISOS } from '../data/asia48TechManifest'
import { ASIA48_CULTURE_BY_ISO } from '../data/asia48CultureManifest'
import { LAZY_PORTAL_REGISTRY } from '../asiatica/lazyPortalRegistry'
import { PARTICLE_MOTIFS_48 } from '../asiatica/ParticleOverlayCanvas'
import { getCountryPortal } from '../data/countryCulturalPortals48'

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

describe('ASIATICA // 48 — Full-Viewport 6-Stage Motion-Graphics Presentation Deck', () => {
  it('registers exactly 48 unique entries in asia48TechManifest.ts, culture manifest, and lazy portal registry', () => {
    expect(ASIA48_TECH_MANIFEST.length).toBe(48)
    expect(new Set(ALL_ASIA48_ISOS).size).toBe(48)
    expect(new Set(ASIA48_TECH_MANIFEST.map((c) => c.layoutEngine)).size).toBe(48)
    expect(new Set(ASIA48_TECH_MANIFEST.map((c) => c.particleShaderPreset)).size).toBe(48)
    expect(new Set(ASIA48_TECH_MANIFEST.map((c) => c.transitionGLSL)).size).toBe(48)
    expect(new Set(ASIA48_TECH_MANIFEST.map((c) => c.scrollMode)).size).toBe(48)
    expect(new Set(ASIA48_TECH_MANIFEST.map((c) => c.kineticFontConfig.mode)).size).toBe(48)
    expect(Object.keys(LAZY_PORTAL_REGISTRY).length).toBe(48)
    for (const iso of ALL_ASIA48_ISOS) {
      expect(LAZY_PORTAL_REGISTRY[iso]).toBeDefined()
      expect(ASIA48_CULTURE_BY_ISO[iso]).toBeDefined()
    }
  })

  it('keeps the Global Page (/) completely silent with zero audio playback or audio button', () => {
    const { container } = renderAt('/')
    const audioEl = container.querySelector('audio[data-sound-engine="true"]')
    expect(audioEl).not.toBeNull()
    expect(audioEl?.getAttribute('data-global-silent')).toBe('true')
    expect(audioEl?.getAttribute('src')).toBeNull()
    expect(container.querySelector('[data-topnav-audio="true"]')).toBeNull()
  })

  it('registers 48 single-species ultra-gentle particle motifs and 8 distinct slider modes', () => {
    expect(Object.keys(PARTICLE_MOTIFS_48).length).toBe(48)
    expect(new Set(Object.values(PARTICLE_MOTIFS_48).map((m) => m.id)).size).toBe(48)
    for (const m of Object.values(PARTICLE_MOTIFS_48)) {
      expect(m.count).toBeGreaterThanOrEqual(12)
      expect(m.count).toBeLessThanOrEqual(16)
      expect(m.pureColor).toMatch(/^#[0-9A-Fa-f]{6}$/)
    }
    expect(PARTICLE_MOTIFS_48.IN.drawKey).toBe('lotus')
    expect(PARTICLE_MOTIFS_48.MN.drawKey).toBe('snowflake')
    expect(PARTICLE_MOTIFS_48.AZ.drawKey).toBe('shebeke_prism')
    expect(PARTICLE_MOTIFS_48.JP.drawKey).toBe('sakura_maple')
    expect(PARTICLE_MOTIFS_48.SA.drawKey).toBe('sand_ribbon')
    expect(PARTICLE_MOTIFS_48.TH.drawKey).toBe('sky_lantern')
    expect(PARTICLE_MOTIFS_48.PS.drawKey).toBe('olive_leaf')

    // CRITICAL: For ALL 48 countries, sections MUST use 5 strictly DISTINCT image-safe methods!
    for (const c of ASIA48_TECH_MANIFEST) {
      expect(c.pageMethods.length).toBe(5)
      expect(new Set(c.pageMethods).size).toBe(5)
    }
    const byIso = Object.fromEntries(ASIA48_TECH_MANIFEST.map((c) => [c.iso2, c]))
    expect(byIso.IN.pageMethods).toEqual(['split_horizon', 'sticky_monograph', 'zigzag_broadsheet', 'panoramic_museum', 'stepped_spread'])
    expect(byIso.JP.pageMethods).toEqual(['split_horizon', 'cinema_reel', 'sticky_monograph', 'stepped_spread', 'zigzag_broadsheet'])
    expect(byIso.AZ.pageMethods).toEqual(['split_horizon', 'panoramic_museum', 'cinema_reel', 'zigzag_broadsheet', 'sticky_monograph'])

    // Verify AZ & JP photo-caption alignment fixes (single Shirvanshahs slot in AZ!)
    const azHer0 = getCountryPortal('AZ').heritageSites5.find((h) => h.photoKey === 'V2')
    expect(azHer0?.photoTitle).toMatch(/Shirvanshahs/i)
    const azV0 = getCountryPortal('AZ').mostVisited5.find((m) => m.photoKey === 'V0')
    expect(azV0?.photoTitle).toMatch(/Heydar Aliyev/i)
    const jpSp = getCountryPortal('JP').heritageSites5.find((h) => h.photoKey === 'SP')
    expect(jpSp?.photoTitle).toMatch(/Phoenix Hall/i)

    // Verify MN Khongoryn Els accurate Gobi Desert dunes text
    const mnKhon = getCountryPortal('MN').heritageSites5.find((h) => /khongoryn/i.test(h.photoTitle))
    expect(mnKhon?.significance).toMatch(/Gobi Desert/i)
    expect(mnKhon?.significance).not.toMatch(/lava terraces/i)
  })

  it('renders continuous long-scroll India monograph with LivingMotionFilmStage, 3-col Festivals, 2x2 Cuisines, and lightbox', async () => {
    const { container } = renderAt('/country/IN')

    await waitFor(() => expect(container.querySelector('[data-long-scroll-portal="true"]')).not.toBeNull(), { timeout: 5000 })
    const shell = container.querySelector('[data-long-scroll-portal="true"]') as HTMLElement
    expect(shell.getAttribute('data-curtain-active')).toBe('true')

    // Assert zero removed widgets & zero passive 01/06 slide-lock rail
    expect(container.querySelector('.as-passive-rail')).toBeNull()
    expect(container.querySelector('[data-exhibition-method="accordion_louver"]')).toBeNull()
    expect(container.querySelector('[data-exhibition-method="fanned_deck"]')).toBeNull()
    expect(container.querySelector('.as-craft-canvas')).toBeNull()
    expect(container.querySelector('.as-v4-geo-svg')).toBeNull()
    expect(container.querySelector('.as-climate-svg')).toBeNull()
    expect(container.querySelector('.as-chapter-nav')).not.toBeNull()
    expect(container.querySelector('.as-scroll-progress')).not.toBeNull()

    // Country page exposes volume popover slider at 0.55 default
    expect(container.querySelector('[data-topnav-audio="true"]')).not.toBeNull()
    const audioEl = container.querySelector('audio[data-sound-engine="true"]')
    expect(Number(audioEl?.getAttribute('data-default-volume'))).toBeCloseTo(0.55, 2)

    // Dismiss initial 100vh opening gate on first wheel down
    const ev = new Event('wheel', { bubbles: true, cancelable: true })
    Object.defineProperty(ev, 'deltaY', { value: 120 })
    window.dispatchEvent(ev)
    await waitFor(() => expect(shell.getAttribute('data-curtain-active')).toBe('false'), { timeout: 2000 })

    // Verify 16:9 LivingMotionFilmStage on IN uses optical-cinema-stage (no marina road traffic video) + pause toggle
    const film = container.querySelector('[data-living-motion-film="IN"]') as HTMLElement
    expect(film).not.toBeNull()
    expect(film.getAttribute('data-film-mode')).toBe('optical-cinema-stage')
    expect(film.querySelector('video')).toBeNull()
    const pauseBtn = film.querySelector('.lmf-toggle') as HTMLElement
    fireEvent.click(pauseBtn)
    expect(film.getAttribute('data-film-paused')).toBe('true')

    // Verify capital, destinations, heritage, 3-col festivals, and 2x2 cuisines all mounted on one continuous page
    expect(container.querySelector('[data-capital-photo="IN"] img')).not.toBeNull()
    expect(container.querySelector('[data-destinations-bento="IN"]')?.getAttribute('data-visual-method')).toBe('sticky_monograph')
    expect(container.querySelector('[data-heritage-gallery="IN"]')?.getAttribute('data-visual-method')).toBe('zigzag_broadsheet')
    expect(container.querySelectorAll('[data-festivals-grid="IN"] .ex-grid-card').length).toBe(3)
    expect(container.querySelectorAll('[data-cuisines-grid="IN"] .ex-grid-card').length).toBe(4)

    // Verify click-to-open MediaVaultLightbox works
    const firstDestBtn = container.querySelector('[data-destinations-bento="IN"] .ex-plate-btn') as HTMLElement
    fireEvent.click(firstDestBtn)
    await waitFor(() => expect(container.querySelector('[data-media-lightbox="true"]')).not.toBeNull())
    fireEvent.keyDown(window, { key: 'Escape' })
    await waitFor(() => expect(container.querySelector('[data-media-lightbox="true"]')).toBeNull())
  }, 20000)

  it('renders living optical motion stage (zero off-topic video) on scarce countries like AF', async () => {
    const { container } = renderAt('/country/AF')
    await waitFor(() => expect(container.querySelector('[data-living-motion-film="AF"]')).not.toBeNull(), { timeout: 5000 })
    const film = container.querySelector('[data-living-motion-film="AF"]') as HTMLElement
    expect(film.getAttribute('data-film-mode')).toBe('optical-cinema-stage')
    expect(film.querySelector('video')).toBeNull()
    expect(film.querySelector('.lmf-optical')).not.toBeNull()
  })

  it('toggles Cinema / Editorial reduced-motion mode cleanly from TopNav', async () => {
    const { container } = renderAt('/country/JP')
    await waitFor(() => expect(container.querySelector('[data-long-scroll-portal="true"]')).not.toBeNull(), { timeout: 5000 })

    const toggle = container.querySelector('[data-motion-toggle="true"]') as HTMLElement
    expect(toggle.getAttribute('aria-pressed')).toBe('false')
    expect(container.querySelector('.asiatica-particle-canvas')).not.toBeNull()

    fireEvent.click(toggle)
    await waitFor(() => expect(toggle.getAttribute('aria-pressed')).toBe('true'))
    expect(container.querySelector('.asiatica-particle-canvas')).toBeNull()

    fireEvent.click(toggle)
    await waitFor(() => expect(toggle.getAttribute('aria-pressed')).toBe('false'))
  })

  it('renders ASIATICA // 48 brand cleanly in TopNav & Footer on /', () => {
    const { container } = renderAt('/')
    expect(container.querySelector('.brand-title')?.textContent).toBe('ASIATICA')
    expect(container.querySelector('.brand-sub')?.textContent).toBe('// 48')
    expect(container.querySelector('.site-footer')?.textContent).toMatch(/ASIATICA \/\/ 48/)
    expect(screen.getByRole('heading', { level: 1, name: /The Living Atlas/i })).toBeInTheDocument()
  })
})
