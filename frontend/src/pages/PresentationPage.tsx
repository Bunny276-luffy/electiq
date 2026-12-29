import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  StickyNote,
} from 'lucide-react'
import {
  ALL_COUNTRIES,
  EMB_MODELS,
  formatPrimarySeats,
  formatVotingAge,
  getGovernanceCounts,
  getSubregionCounts,
} from '../data/electoralData'
import { MODEL_PALETTE } from '../data/asiaGeoData'
import { AsiaGlobe3D } from '../components/AsiaGlobe3D'
import { FlagMarqueeRibbon } from '../components/FlagMarqueeRibbon'
import { PryzmOpticalStage } from '../components/PryzmOpticalStage'

const TOTAL_SLIDES = 5
const SPOTLIGHT_ISOS = ['IN', 'JP', 'CN', 'ID', 'KZ', 'AE']

export function PresentationPage() {
  const [slide, setSlide] = useState(0)
  const [notesOpen, setNotesOpen] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [morphIso, setMorphIso] = useState('IN')

  const govCounts = useMemo(() => getGovernanceCounts(), [])
  const subCounts = useMemo(() => getSubregionCounts(), [])

  const systemDistribution = useMemo(() => {
    const map = new Map<string, number>()
    for (const c of ALL_COUNTRIES) {
      const k = c.legislature.electoral_system_type.split('(')[0].trim()
      map.set(k, (map.get(k) ?? 0) + 1)
    }
    return Array.from(map.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 7)
  }, [])

  const morphCountry = useMemo(
    () => ALL_COUNTRIES.find((c) => c.iso2 === morphIso) ?? ALL_COUNTRIES[0],
    [morphIso]
  )

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault()
        setSlide((s) => Math.min(TOTAL_SLIDES - 1, s + 1))
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        setSlide((s) => Math.max(0, s - 1))
      }
    }
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement))
    window.addEventListener('keydown', onKey)
    document.addEventListener('fullscreenchange', onFs)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.removeEventListener('fullscreenchange', onFs)
    }
  }, [])

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen()
      } else {
        await document.exitFullscreen()
      }
    } catch {
      // ignore fullscreen restrictions
    }
  }

  const speakerNotes = [
    'Opening plate introduces ElectIQ: The Living Atlas — 48 sovereign Asian states (47 UN Member States plus State of Palestine) anchored on a real Natural Earth 50m golden-boundary Three.js globe.',
    'Highlights Asia’s four constitutional governance models: independent election commissions (26), ministerial bodies (13), mixed supervisory models (3), and consultative/indirect frameworks (6).',
    'Shows the diversity of seat allocation systems across Asia, from FPTP and List PR to Parallel Mixed Dual-Ballot and Consultative councils.',
    'Live interactive country morph demo: click any of the six nations to preview how verified civic landmarks, statutory seat counts, and cultural motifs adapt seamlessly.',
    'Documents zero-hallucination provenance (IPU Parline, Wikidata, Wikimedia Commons, Natural Earth 50m) alongside the Three.js + Framer Motion + Lenis client-only architecture.',
  ]

  return (
    <div className="deck-shell" style={{ position: 'relative', overflow: 'hidden', background: '#05070c' }}>
      <PryzmOpticalStage colorA="#c9a45c" colorB="#312e81" colorC="#0f766e" preferCss />
      <div className="deck-stage" style={{ position: 'relative', zIndex: 2 }}>
        {/* Top Briefing Bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <span className="eyebrow">Keynote Deck</span>
            <span className="tabular-nums" style={{ fontSize: '0.82rem', color: 'var(--atlas-ivory-muted)' }}>
              Slide {slide + 1} / {TOTAL_SLIDES}
            </span>
          </div>

          <div style={{ flex: '1 1 180px', maxWidth: 320, height: 2, background: 'rgba(246,243,235,0.14)', borderRadius: 0, overflow: 'hidden' }}>
            <div
              style={{
                width: `${((slide + 1) / TOTAL_SLIDES) * 100}%`,
                height: '100%',
                background: 'var(--atlas-gold)',
                transition: 'width 0.35s ease',
              }}
            />
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="btn btn-ghost-ivory btn-sm" onClick={() => setNotesOpen((v) => !v)}>
              <StickyNote size={13} aria-hidden="true" /> Notes
            </button>
            <button type="button" className="btn btn-ghost-ivory btn-sm" onClick={toggleFullscreen}>
              {isFullscreen ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
              {isFullscreen ? 'Exit' : 'Fullscreen'}
            </button>
          </div>
        </div>

        {/* Slide Stage */}
        <div className="deck-card">
          <AnimatePresence mode="wait">
            <motion.div
              key={slide}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              style={{ width: '100%' }}
            >
              {slide === 0 && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 290px), 1fr))', gap: 36, alignItems: 'center' }}>
                  <div>
                    <div className="eyebrow">ElectIQ · Executive Briefing Sheet</div>
                    <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(2.4rem, 4.4vw, 3.8rem)', fontWeight: 500, margin: '14px 0 18px', lineHeight: 1.02 }}>
                      48 Sovereign Asian Electoral Systems in One <em style={{ color: 'var(--atlas-gold)' }}>Living Atlas</em>
                    </h1>
                    <p style={{ color: 'var(--atlas-ivory-muted)', lineHeight: 1.65, fontSize: '0.96rem', maxWidth: 500 }}>
                      47 UN Member States plus State of Palestine across 5 UN M49 sub-regions—with Natural Earth 50m
                      golden boundaries, IPU Parline chambers, Wikidata QIDs, and 192 HTTP-verified Wikimedia Commons assets.
                    </p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, margin: '22px 0' }}>
                      {Object.entries(subCounts).map(([sr, n]) => (
                        <span key={sr} className="micro-chip">
                          {sr}: <strong className="tabular-nums" style={{ color: 'var(--atlas-gold)' }}>{n}</strong>
                        </span>
                      ))}
                    </div>
                    <FlagMarqueeRibbon compact />
                  </div>
                  <AsiaGlobe3D compact />
                </div>
              )}

              {slide === 1 && (
                <div>
                  <div className="eyebrow">Slide 02 · Constitutional Architecture</div>
                  <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(2.1rem, 4vw, 3.2rem)', fontWeight: 500, margin: '12px 0 32px' }}>
                    Four Electoral Governance Models Across Asia
                  </h2>
                  <div style={{ display: 'grid', gap: 22 }}>
                    {EMB_MODELS.map((m) => {
                      const n = govCounts[m]
                      const pct = Math.round((n / 48) * 100)
                      const pal = MODEL_PALETTE[m]
                      return (
                        <div key={m}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 8 }}>
                            <span style={{ fontSize: '1.02rem', fontWeight: 500 }}>{m}</span>
                            <span className="tabular-nums" style={{ fontFamily: 'var(--font-serif)', fontSize: '1.75rem', color: pal.stroke }}>
                              {n} <span style={{ fontSize: '0.82rem', fontFamily: 'var(--font-sans)', opacity: 0.7 }}>({pct}%)</span>
                            </span>
                          </div>
                          <div style={{ height: 6, borderRadius: 0, background: 'rgba(246,243,235,0.1)', overflow: 'hidden' }}>
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${pct}%` }}
                              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                              style={{ height: '100%', background: pal.stroke }}
                            />
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}

              {slide === 2 && (
                <div>
                  <div className="eyebrow">Slide 03 · Seat Allocation Methods</div>
                  <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(2.1rem, 4vw, 3.2rem)', fontWeight: 500, margin: '12px 0 28px' }}>
                    Primary Electoral Systems Across 48 Assemblies
                  </h2>
                  <div style={{ display: 'grid', gap: 16 }}>
                    {systemDistribution.map(([label, n]) => (
                      <div key={label} className="deck-sys-row">
                        <span style={{ fontSize: '0.9rem', color: 'var(--atlas-ivory-muted)' }}>{label}</span>
                        <div style={{ height: 5, borderRadius: 0, background: 'rgba(246,243,235,0.1)', overflow: 'hidden' }}>
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${Math.round((n / 18) * 100)}%` }}
                            transition={{ duration: 0.7 }}
                            style={{ height: '100%', background: 'var(--atlas-gold)' }}
                          />
                        </div>
                        <span className="tabular-nums" style={{ textAlign: 'right', fontFamily: 'var(--font-serif)', fontSize: '1.35rem' }}>
                          {n}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {slide === 3 && (
                <div>
                  <div className="eyebrow">Slide 04 · Live Archetype Morphing</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14, margin: '12px 0 26px' }}>
                    <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(1.9rem, 3.5vw, 2.9rem)', fontWeight: 500 }}>
                      Country Spotlight Switcher
                    </h2>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                      {SPOTLIGHT_ISOS.map((iso) => {
                        const c = ALL_COUNTRIES.find((x) => x.iso2 === iso)
                        if (!c) return null
                        return (
                          <button
                            key={iso}
                            type="button"
                            className={`legend-pill ${morphIso === iso ? 'active' : ''}`}
                            onClick={() => setMorphIso(iso)}
                          >
                            <img src={c.images.flag.url} alt="" style={{ width: 18, height: 12, objectFit: 'cover', borderRadius: 2 }} />
                            {c.name}
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))', gap: 30, alignItems: 'center' }}>
                    <div style={{ borderRadius: 0, overflow: 'hidden', border: '1px solid rgba(201,164,92,0.32)' }}>
                      <img
                        src={morphCountry.images.landmark.url}
                        alt={morphCountry.images.landmark.label ?? morphCountry.name}
                        style={{ width: '100%', aspectRatio: '16/10', objectFit: 'cover' }}
                      />
                    </div>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                        <img src={morphCountry.images.flag.url} alt="" style={{ width: 34, height: 22, objectFit: 'cover', borderRadius: 3 }} />
                        <span style={{ color: 'var(--atlas-gold)', fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: '0.12em' }}>
                          {morphCountry.emb.emb_model}
                        </span>
                      </div>
                      <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '2.5rem', fontWeight: 500 }}>
                        {morphCountry.name} <em style={{ color: 'var(--atlas-gold)', fontSize: '1.5rem' }}>{morphCountry.native_name}</em>
                      </h3>
                      <p style={{ color: 'var(--atlas-ivory-muted)', marginTop: 10, lineHeight: 1.65 }}>
                        {morphCountry.emb.name} · {formatPrimarySeats(morphCountry)} · Voting age {formatVotingAge(morphCountry)} ·{' '}
                        {morphCountry.legislature.electoral_system_type}.
                      </p>
                      <p style={{ color: 'var(--atlas-ivory-subtle)', fontSize: '0.8rem', fontStyle: 'italic', marginTop: 14 }}>
                        {morphCountry.theme.motif_caption}
                      </p>
                      <Link to={`/country/${morphCountry.iso2}`} className="btn btn-gold btn-sm" style={{ marginTop: 18 }}>
                        Open Full Exhibition <ArrowRight size={13} />
                      </Link>
                    </div>
                  </div>
                </div>
              )}

              {slide === 4 && (
                <div>
                  <div className="eyebrow">Slide 05 · Provenance &amp; Engineering Architecture</div>
                  <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(2.1rem, 4vw, 3.2rem)', fontWeight: 500, margin: '12px 0 30px' }}>
                    Built for Zero-Hallucination Civic Accuracy
                  </h2>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 24, borderTop: '1px solid rgba(246,243,235,0.14)', paddingTop: 28 }}>
                    {[
                      ['Authoritative Open Data', 'IPU Parline v1 chambers, Wikidata SPARQL QIDs & P625 capital coordinates, Natural Earth 50m polygons, and 192 HTTP-verified Wikimedia Commons media slots (48×4).'],
                      ['Pure WebGL & 2D Cartography', 'Three.js golden-boundary Earth with GLSL Fresnel rim glow, paired with an interactive 48-country Natural Earth SVG map including clickable micro-state pins.'],
                      ['Editorial Motion System', 'Framer Motion layoutId shared-element transitions and 48-flag FLIP clustering, plus Lenis inertial scroll automatically disabled under reduced-motion preferences.'],
                      ['Standalone Static Deploy', '100% client-side TypeScript + Vite bundle with manual chunking (three, motion, react) and zero backend cold-start dependency.'],
                    ].map(([title, desc]) => (
                      <div key={title}>
                        <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.45rem', color: 'var(--atlas-gold)', marginBottom: 8 }}>
                          {title}
                        </div>
                        <p style={{ fontSize: '0.88rem', color: 'var(--atlas-ivory-muted)', lineHeight: 1.65 }}>
                          {desc}
                        </p>
                      </div>
                    ))}
                  </div>
                  <div style={{ marginTop: 32, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                    <Link to="/" className="btn btn-gold">
                      <ArrowLeft size={14} /> Return to Living Atlas
                    </Link>
                    <Link to="/knowledge" className="btn btn-ghost-ivory">
                      Open 48-Flag Cluster &amp; Quiz <ArrowRight size={14} />
                    </Link>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {notesOpen && (
          <div style={{ padding: '14px 0', borderTop: '1px solid rgba(201,164,92,0.28)', borderBottom: '1px solid rgba(201,164,92,0.28)', fontSize: '0.86rem', color: 'var(--atlas-ivory-muted)' }}>
            <strong style={{ color: 'var(--atlas-gold)' }}>Speaker Note:</strong> {speakerNotes[slide]}
          </div>
        )}

        {/* Controls */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <button
            type="button"
            className="btn btn-ghost-ivory btn-sm"
            disabled={slide === 0}
            onClick={() => setSlide((s) => Math.max(0, s - 1))}
          >
            <ChevronLeft size={15} /> Previous
          </button>

          <div style={{ display: 'flex', gap: 8 }}>
            {Array.from({ length: TOTAL_SLIDES }, (_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`Go to slide ${idx + 1}`}
                onClick={() => setSlide(idx)}
                style={{
                  width: slide === idx ? 26 : 9,
                  height: 3,
                  borderRadius: 0,
                  border: 'none',
                  background: slide === idx ? 'var(--atlas-gold)' : 'rgba(201,164,92,0.35)',
                  cursor: 'pointer',
                  transition: 'width 0.25s ease',
                }}
              />
            ))}
          </div>

          <button
            type="button"
            className="btn btn-gold btn-sm"
            disabled={slide === TOTAL_SLIDES - 1}
            onClick={() => setSlide((s) => Math.min(TOTAL_SLIDES - 1, s + 1))}
          >
            Next <ChevronRight size={15} />
          </button>
        </div>
      </div>
    </div>
  )
}
