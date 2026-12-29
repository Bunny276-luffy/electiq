import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowDown, ArrowRight, Presentation, Search } from 'lucide-react'
import {
  ALL_COUNTRIES,
  EMB_MODELS,
  SUBREGIONS,
  getGovernanceCounts,
  getSubregionCounts,
} from '../data/electoralData'
import { MODEL_PALETTE } from '../data/asiaGeoData'
import {
  AsiaFlatMapSection,
  HeroGlobeTop,
  MobileTapPreviewSheet,
  useSharedAsiaAtlas,
} from '../components/UnifiedGlobeAtlas'
import { ArchitecturalGalleryStrip } from '../components/ArchitecturalGalleryStrip'
import { FlagMarqueeRibbon } from '../components/FlagMarqueeRibbon'
import { CountryCard } from '../components/CountryCard'
import { SpotlightSearchModal } from '../components/SpotlightSearchModal'
import type { EmbModel, Subregion } from '../types/electiq'

export function AsiaHubPage() {
  const atlas = useSharedAsiaAtlas()
  const [subregion, setSubregion] = useState<Subregion | 'ALL'>('ALL')
  const [modelFilter, setModelFilter] = useState<EmbModel | 'ALL'>('ALL')
  const [query, setQuery] = useState('')
  const [spotlightOpen, setSpotlightOpen] = useState(false)

  const govCounts = useMemo(() => getGovernanceCounts(), [])
  const subCounts = useMemo(() => getSubregionCounts(), [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return ALL_COUNTRIES.filter((c) => {
      if (subregion !== 'ALL' && c.subregion !== subregion) return false
      if (modelFilter !== 'ALL' && c.emb.emb_model !== modelFilter) return false
      if (!q) return true
      return (
        c.name.toLowerCase().includes(q) ||
        c.native_name.toLowerCase().includes(q) ||
        c.capital.toLowerCase().includes(q) ||
        c.emb.name.toLowerCase().includes(q) ||
        c.legislature.electoral_system_type.toLowerCase().includes(q) ||
        c.iso2.toLowerCase().includes(q)
      )
    })
  }, [subregion, modelFilter, query])

  return (
    <div>
      {/* UNIFIED CINEMATIC MIDNIGHT NAVY HERO: 3D GLOBE UNROLLING INTO 2D ATLAS */}
      <section className="atlas-cinema-hero" aria-labelledby="atlas-hero-title">
        <div className="atlas-cinema-grid">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="eyebrow">Plate I · ElectIQ Digital Museum · 48 Sovereign States</div>
            <h1 id="atlas-hero-title" className="atlas-hero-title">
              The <em>Living Atlas</em> of Asian Governance
            </h1>
            <p className="atlas-hero-lede">
              An editorial museum and cited constitutional reference exploring how forty-eight Asian nations—from
              independent election commissions to dual-ballot diets and consultative councils—choose or appoint those
              who govern.
            </p>

            <button
              type="button"
              className="atlas-hero-search"
              onClick={() => setSpotlightOpen(true)}
              aria-label="Open Spotlight country search"
            >
              <Search size={15} style={{ color: 'var(--atlas-gold)' }} aria-hidden="true" />
              <span style={{ flex: 1, textAlign: 'left' }}>Search any country, commission, or system…</span>
              <kbd className="kbd-hint">Ctrl K</kbd>
            </button>

            <div className="atlas-hero-actions">
              <Link to="/country/IN" className="btn btn-gold">
                Enter Exhibition <ArrowRight size={15} aria-hidden="true" />
              </Link>
              <Link to="/presentation" className="btn btn-ghost-ivory">
                <Presentation size={15} aria-hidden="true" /> Briefing Deck
              </Link>
            </div>

            <div className="atlas-hero-metrics">
              <div>
                <div className="atlas-hero-metric-num tabular-nums">48</div>
                <div className="atlas-hero-metric-label">Sovereign States</div>
              </div>
              <div>
                <div className="atlas-hero-metric-num tabular-nums">{govCounts['Independent Commission']}</div>
                <div className="atlas-hero-metric-label">Independent EMBs</div>
              </div>
              <div>
                <div className="atlas-hero-metric-num tabular-nums">144</div>
                <div className="atlas-hero-metric-label">Verified Media</div>
              </div>
              <div>
                <div className="atlas-hero-metric-num tabular-nums">5</div>
                <div className="atlas-hero-metric-label">UN Sub-Regions</div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 0.05 }}
          >
            <HeroGlobeTop {...atlas} />
          </motion.div>
        </div>

        <a href="#asia-map" className="atlas-scroll-cue" aria-label="Scroll to interactive 2D map of Asia">
          <span>Scroll to 2D Map of Asia</span>
          <ArrowDown size={13} aria-hidden="true" />
        </a>
      </section>

      {/* INTERACTIVE 2D ASIA VECTOR MAP (Always visible right below the 3D Globe!) */}
      <AsiaFlatMapSection {...atlas} />

      <MobileTapPreviewSheet
        tapPreview={atlas.tapPreview}
        onClose={() => atlas.onTapPreview(null)}
        onEnter={atlas.onEnterCountry}
      />

      {/* SLEEK 48-FLAG INFINITE RIBBON */}
      <FlagMarqueeRibbon />

      {/* PLATE II: ASYMMETRIC ARCHITECTURAL GALLERY STRIP */}
      <ArchitecturalGalleryStrip />

      {/* PLATE III: CALM WARM MUSEUM IVORY 48-COUNTRY DIRECTORY */}
      <section className="atlas-directory-section" id="directory" aria-labelledby="directory-heading">
        <div className="container">
          <div style={{ marginBottom: 32, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 18 }}>
            <div>
              <div className="eyebrow-ink">Plate III · Complete Collection</div>
              <h2
                id="directory-heading"
                style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(2.1rem, 3.6vw, 3.1rem)', fontWeight: 500, marginTop: 8 }}
              >
                All 48 Sovereign Asian States
              </h2>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <button
                type="button"
                className={`tab-btn ${modelFilter === 'ALL' ? 'active' : ''}`}
                onClick={() => setModelFilter('ALL')}
              >
                All Models
              </button>
              {EMB_MODELS.map((m) => (
                <button
                  key={m}
                  type="button"
                  className={`tab-btn ${modelFilter === m ? 'active' : ''}`}
                  onClick={() => setModelFilter(modelFilter === m ? 'ALL' : m)}
                >
                  <span className="legend-dot" style={{ width: 6, height: 6, background: MODEL_PALETTE[m].badge, display: 'inline-block', marginRight: 6 }} />
                  {MODEL_PALETTE[m].short} ({govCounts[m]})
                </button>
              ))}
            </div>
          </div>

          <div className="directory-controls">
            <div className="subregion-tabs" role="tablist" aria-label="Filter by UN sub-region">
              <button
                type="button"
                role="tab"
                aria-selected={subregion === 'ALL'}
                className={`tab-btn ${subregion === 'ALL' ? 'active' : ''}`}
                onClick={() => setSubregion('ALL')}
              >
                All 48
              </button>
              {SUBREGIONS.map((sr) => (
                <button
                  key={sr}
                  type="button"
                  role="tab"
                  aria-selected={subregion === sr}
                  className={`tab-btn ${subregion === sr ? 'active' : ''}`}
                  onClick={() => setSubregion(sr)}
                >
                  {sr} ({subCounts[sr]})
                </button>
              ))}
            </div>

            <div className="search-input-wrap">
              <Search size={14} aria-hidden="true" style={{ opacity: 0.6 }} />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search country, EMB, capital..."
                aria-label="Filter Asian countries"
              />
            </div>
          </div>

          <div className="hairline-directory">
            {filtered.map((c) => (
              <CountryCard key={c.iso2} country={c} />
            ))}
          </div>

          {filtered.length === 0 && (
            <div style={{ padding: '48px 20px', textAlign: 'center', color: 'var(--text-muted)' }}>
              No sovereign Asian state matches your current filters.{' '}
              <button
                type="button"
                onClick={() => {
                  setSubregion('ALL')
                  setModelFilter('ALL')
                  setQuery('')
                }}
                style={{ border: 'none', background: 'none', color: 'var(--country-primary)', textDecoration: 'underline', cursor: 'pointer' }}
              >
                Reset filters
              </button>
            </div>
          )}
        </div>
      </section>

      <SpotlightSearchModal open={spotlightOpen} onClose={() => setSpotlightOpen(false)} />
    </div>
  )
}
