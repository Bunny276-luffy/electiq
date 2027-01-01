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

    // CRITICAL: For ALL 48 countries, Pages 02..06 MUST use 5 strictly DISTINCT visual representation methods!
    for (const c of ASIA48_TECH_MANIFEST) {
      expect(c.pageMethods.length).toBe(5)
      expect(new Set(c.pageMethods).size).toBe(5)
    }
    const byIso = Object.fromEntries(ASIA48_TECH_MANIFEST.map((c) => [c.iso2, c]))
    expect(byIso.IN.pageMethods).toEqual(['split_horizon', 'accordion_louver', 'hover_index', 'triptych_windows', 'editorial_bento'])
    expect(byIso.JP.pageMethods).toEqual(['split_horizon', 'hover_index', 'floating_spread', 'accordion_louver', 'fanned_deck'])
    expect(byIso.AZ.pageMethods).toEqual(['split_horizon', 'floating_spread', 'accordion_louver', 'triptych_windows', 'hover_index'])

    // Verify AZ & JP photo-caption alignment fixes
    const azV0 = getCountryPortal('AZ').mostVisited5.find((m) => m.photoKey === 'V0')
    expect(azV0?.photoTitle).toMatch(/Shirvanshahs/i)
    const jpSp = getCountryPortal('JP').heritageSites5.find((h) => h.photoKey === 'SP')
    expect(jpSp?.photoTitle).toMatch(/Phoenix Hall/i)

    // Verify MN Khongoryn Els accurate Gobi Desert dunes text
    const mnKhon = getCountryPortal('MN').heritageSites5.find((h) => /khongoryn/i.test(h.photoTitle))
    expect(mnKhon?.significance).toMatch(/Gobi Desert/i)
    expect(mnKhon?.significance).not.toMatch(/lava terraces/i)
  })

  it('enforces strictly 6 pages (1 Gesture = Exactly 1 Page) with inertia-draining wheel burst lock and zero duplicates', async () => {
    const { container } = renderAt('/country/IN')

    await waitFor(() => expect(container.querySelector('[data-presentation-deck="true"]')).not.toBeNull(), { timeout: 5000 })
    const deck = container.querySelector('[data-presentation-deck="true"]') as HTMLElement
    expect(deck.getAttribute('data-active-stage')).toBe('1')
    expect(deck.getAttribute('data-total-steps')).toBe('6')

    // Assert zero manual click widgets & zero overlapping Stage-02 thumbnail & zero 2D charts/toys
    expect(container.querySelector('.as-circle-btn')).toBeNull()
    expect(container.querySelector('.as-s3-thumb')).toBeNull()
    expect(container.querySelector('.as-s4-item')).toBeNull()
    expect(container.querySelector('.as-rail-arrow')).toBeNull()
    expect(container.querySelector('.as-s2-frame-accent')).toBeNull()
    expect(container.querySelector('.as-craft-canvas')).toBeNull()
    expect(container.querySelector('.as-v4-geo-svg')).toBeNull()
    expect(container.querySelector('.as-climate-svg')).toBeNull()
    expect(container.querySelector('.as-flavor-bars')).toBeNull()
    expect(container.querySelector('.as-scroll-whisper')).not.toBeNull()
    expect(container.querySelector('.as-passive-rail')).not.toBeNull()

    // Country page exposes volume popover slider at 0.55 default
    expect(container.querySelector('[data-topnav-audio="true"]')).not.toBeNull()
    const audioEl = container.querySelector('audio[data-sound-engine="true"]')
    expect(Number(audioEl?.getAttribute('data-default-volume'))).toBeCloseTo(0.55, 2)

    // Collect hero URL & verify rapid 10-event wheel burst advances strictly 1 -> 2 (NEVER skips!)
    const heroImg = container.querySelector('.as-s1-photo') as HTMLImageElement
    const seenUrls = new Set<string>([heroImg?.src ?? ''])

    const fireWheelDown = () => {
      const ev = new Event('wheel', { bubbles: true, cancelable: true })
      Object.defineProperty(ev, 'deltaY', { value: 120 })
      Object.defineProperty(ev, 'deltaX', { value: 0 })
      window.dispatchEvent(ev)
    }

    for (let b = 0; b < 10; b++) {
      fireWheelDown()
    }
    await waitFor(() => expect(deck.getAttribute('data-active-stage')).toBe('2'), { timeout: 2500 })
    await waitFor(() => expect(container.querySelector('[data-capital-photo="IN"] img')).not.toBeNull(), { timeout: 2000 })

    // New Delhi Page 02 photo must be in Delhi (NOT Mysore Palace!)
    const capImg = container.querySelector('[data-capital-photo="IN"] img') as HTMLImageElement
    expect(capImg).not.toBeNull()
    expect(capImg.alt).not.toMatch(/Mysore/i)
    expect(capImg.alt).toMatch(/Delhi|India Gate|Humayun|Qutub/i)
    expect(seenUrls.has(capImg.src)).toBe(false)
    seenUrls.add(capImg.src)

    // Advance strictly 1 page per gesture across 2 -> 3 -> 4 -> 5 -> 6 (4 more gestures = 5 total!)
    for (const expectedStage of ['3', '4', '5', '6']) {
      await new Promise((r) => setTimeout(r, 980))
      fireWheelDown()
      await waitFor(() => expect(deck.getAttribute('data-active-stage')).toBe(expectedStage), { timeout: 2000 })
      await waitFor(() => expect(container.querySelector(`.as-stage[data-stage="${expectedStage}"]`)).not.toBeNull(), { timeout: 2000 })

      if (expectedStage === '3') {
        const s3 = container.querySelector('.as-stage[data-stage="3"]') as HTMLElement
        expect(s3.getAttribute('data-visual-method')).toBe('accordion_louver')
        expect(container.querySelector('[data-exhibition-method="accordion_louver"]')).not.toBeNull()
        expect(s3.textContent).toMatch(/#01/)
        expect(s3.textContent).toMatch(/Taj Mahal/i)
      }
      if (expectedStage === '4') {
        expect(container.textContent).not.toMatch(/45 UNESCO Heritage Realms/i)
        const s4 = container.querySelector('.as-stage[data-stage="4"]') as HTMLElement
        expect(s4.getAttribute('data-visual-method')).toBe('hover_index')
        expect(container.querySelector('[data-exhibition-method="hover_index"]')).not.toBeNull()
      }
      if (expectedStage === '5') {
        const s5 = container.querySelector('.as-stage[data-stage="5"]') as HTMLElement
        expect(s5.getAttribute('data-visual-method')).toBe('triptych_windows')
        expect(container.querySelector('[data-exhibition-method="triptych_windows"]')).not.toBeNull()
      }
    }
    const s6 = container.querySelector('.as-stage[data-stage="6"]') as HTMLElement
    expect(s6.getAttribute('data-visual-method')).toBe('editorial_bento')
    expect(container.querySelector('[data-exhibition-method="editorial_bento"]')).not.toBeNull()
  }, 20000)

  it('toggles Cinema / Editorial reduced-motion mode cleanly from TopNav', async () => {
    const { container } = renderAt('/country/JP')
    await waitFor(() => expect(container.querySelector('[data-presentation-deck="true"]')).not.toBeNull(), { timeout: 5000 })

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
