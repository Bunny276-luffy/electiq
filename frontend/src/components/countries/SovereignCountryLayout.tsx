import { useFormationData } from '../formations/formationShared'
import { getCountryCulture } from '../../data/countryCulture48'
import {
  ChamberAndThresholds,
  CharterBlock,
  FranchiseBlock,
  GalleryBlock,
  MapBlock,
  MetaHeaderRow,
  SourcesBlock,
  SubtleTexture,
  TerritoryBlock,
  type SovereignCountryProps,
} from './countryBlocks'
import type { SectionKey } from './countrySpecs48'

/**
 * Renders any of the 48 completely unique sovereign Asian country architectures
 * under their own bespoke shell, hero geometry, section sequence, column layout,
 * divider grammar, typography pairing, and WCAG AA tinted cultural palette.
 */
export function SovereignCountryLayout(props: SovereignCountryProps) {
  const { country, texture, surfaceMode, spec, ipuSnapshotDate, onReplayCurtain } = props
  const f = useFormationData(country, texture, surfaceMode)
  const cult = getCountryCulture(country.iso2)

  const renderSection = (key: SectionKey) => {
    switch (key) {
      case 'charter':
        return <CharterBlock key="charter" f={f} country={country} spec={spec} />
      case 'territory':
        return <TerritoryBlock key="territory" f={f} country={country} spec={spec} />
      case 'franchise':
        return <FranchiseBlock key="franchise" f={f} country={country} spec={spec} />
      case 'gallery':
        return <GalleryBlock key="gallery" f={f} country={country} spec={spec} />
    }
  }

  const rootAttrs = {
    className: `sc-root sc-shell-${spec.shellKind} sc-hero-${spec.heroVariant} sc-divider-${spec.dividerStyle} sc-iso-${country.iso2.toLowerCase()}`,
    'data-country-layout': spec.layoutId,
    'data-shell-kind': spec.shellKind,
    'data-hero-variant': spec.heroVariant,
    'data-divider-style': spec.dividerStyle,
    'data-layout-signature': spec.signature,
    'data-formation-id': String(spec.order),
    'data-formation-component': `Country_${country.iso2}`,
  }

  const landmarkUrl = f.landmark.url
  const landmarkAlt = f.landmark.label ?? f.loc.name
  const vault0 = f.vault[0]?.url ?? landmarkUrl
  const vault1 = f.vault[1]?.url ?? landmarkUrl

  // ── 1. STICKY LEFT SPLIT (AF, TJ) ─────────────────────────────────────────
  if (spec.shellKind === 'sticky_left_split') {
    return (
      <div {...rootAttrs}>
        <section id="overview" data-chapter="overview" className="sc-sticky-split is-left">
          <aside className="sc-sticky-col">
            <MetaHeaderRow f={f} country={country} spec={spec} onReplayCurtain={onReplayCurtain} variant="dossier" />
            <div className="sc-sticky-map-box">
              <MapBlock f={f} country={country} spec={spec} />
            </div>
            <div className="sc-sticky-seat-box">
              <ChamberAndThresholds f={f} country={country} spec={spec} showTitle />
            </div>
          </aside>
          <main className="sc-scroll-col">
            <div className="sc-lead-photo-wrap is-3-2">
              <img src={landmarkUrl} alt={landmarkAlt} className="sc-cover-img" loading="eager" />
              <span className="sc-photo-cap">{landmarkAlt}</span>
            </div>
            {spec.sectionOrder.map(renderSection)}
            <SourcesBlock f={f} country={country} ipuSnapshotDate={ipuSnapshotDate} />
          </main>
        </section>
      </div>
    )
  }

  // ── 2. STICKY LEFT PILLAR (QA) ────────────────────────────────────────────
  if (spec.shellKind === 'sticky_left_pillar') {
    return (
      <div {...rootAttrs}>
        <section id="overview" data-chapter="overview" className="sc-sticky-split is-pillar-38">
          <aside className="sc-sticky-col sc-pillar-col">
            <MetaHeaderRow f={f} country={country} spec={spec} onReplayCurtain={onReplayCurtain} variant="dossier" />
            <MapBlock f={f} country={country} spec={spec} />
            <ChamberAndThresholds f={f} country={country} spec={spec} showTitle />
          </aside>
          <main className="sc-scroll-col">
            <div className="sc-lead-photo-wrap is-16-10">
              <img src={landmarkUrl} alt={landmarkAlt} className="sc-cover-img" loading="eager" />
              <span className="sc-photo-cap">{landmarkAlt}</span>
            </div>
            {spec.sectionOrder.map(renderSection)}
            <SourcesBlock f={f} country={country} ipuSnapshotDate={ipuSnapshotDate} />
          </main>
        </section>
      </div>
    )
  }

  // ── 3. STICKY RIGHT SPLIT (MY) ────────────────────────────────────────────
  if (spec.shellKind === 'sticky_right_split') {
    return (
      <div {...rootAttrs}>
        <section id="overview" data-chapter="overview" className="sc-sticky-split is-right">
          <main className="sc-scroll-col">
            <MetaHeaderRow f={f} country={country} spec={spec} onReplayCurtain={onReplayCurtain} variant="dossier" />
            <div className="sc-inline-chamber-band">
              <ChamberAndThresholds f={f} country={country} spec={spec} showTitle />
            </div>
            {spec.sectionOrder.map(renderSection)}
            <SourcesBlock f={f} country={country} ipuSnapshotDate={ipuSnapshotDate} />
          </main>
          <aside className="sc-sticky-col">
            <div className="sc-lead-photo-wrap is-3-2">
              <img src={landmarkUrl} alt={landmarkAlt} className="sc-cover-img" loading="eager" />
              <span className="sc-photo-cap">{landmarkAlt}</span>
            </div>
            <div className="sc-sticky-map-box">
              <MapBlock f={f} country={country} spec={spec} />
            </div>
          </aside>
        </section>
      </div>
    )
  }

  // ── 4. ESSAY WITH FLOATING OUTER-MARGIN NUMERALS (AM) ─────────────────────
  if (spec.shellKind === 'essay_margin_numerals') {
    return (
      <div {...rootAttrs}>
        <section id="overview" data-chapter="overview" className="sc-hero-band is-panorama-16-9">
          <img src={landmarkUrl} alt={landmarkAlt} className="sc-cover-img sc-panorama-bg" loading="eager" />
          <div className="sc-hero-scrim" aria-hidden="true" />
          <div className="sc-inner sc-hero-foreground">
            <MetaHeaderRow f={f} country={country} spec={spec} onReplayCurtain={onReplayCurtain} />
          </div>
        </section>
        <div className="sc-inner sc-essay-outer">
          <aside className="sc-margin-float-rail" aria-hidden="false">
            <span className="sc-margin-big-num tabular-nums">
              {cult.unescoCount > 0 ? cult.unescoCount : cult.highlights.length}
            </span>
            <span className="sc-kicker">
              {cult.unescoCount > 0 ? 'UNESCO Sites' : 'Heritage Highlights'}
            </span>
            <span className="sc-margin-sub">{cult.bestSeason}</span>
          </aside>
          <div className="sc-essay-body-stream">
            {spec.sectionOrder.map(renderSection)}
          </div>
        </div>
        <div className="sc-inner">
          <SourcesBlock f={f} country={country} ipuSnapshotDate={ipuSnapshotDate} />
        </div>
      </div>
    )
  }

  // ── 5. CONCENTRIC MEDALLION (BH) ──────────────────────────────────────────
  if (spec.shellKind === 'concentric_medallion') {
    return (
      <div {...rootAttrs}>
        <section id="overview" data-chapter="overview" className="sc-hero-band is-medallion-center">
          <SubtleTexture texture={texture} surfaceMode={surfaceMode} id={`tex-${country.iso2}`} />
          <div className="sc-inner sc-medallion-stack">
            <div className="sc-medallion-ring">
              <img src={landmarkUrl} alt={landmarkAlt} className="sc-cover-img" loading="eager" />
            </div>
            <MetaHeaderRow f={f} country={country} spec={spec} onReplayCurtain={onReplayCurtain} variant="dossier" />
          </div>
        </section>
        <div className="sc-inner">
          {spec.sectionOrder.map(renderSection)}
          <SourcesBlock f={f} country={country} ipuSnapshotDate={ipuSnapshotDate} />
        </div>
      </div>
    )
  }

  // ── 6. SPLIT 50/50 CATALOGUE (CY, SG) ─────────────────────────────────────
  if (spec.shellKind === 'split_catalogue_50_50') {
    return (
      <div {...rootAttrs}>
        <section id="overview" data-chapter="overview" className="sc-split-50-50" data-sticky-split="true">
          <aside className="sc-split-50-left">
            <MetaHeaderRow f={f} country={country} spec={spec} onReplayCurtain={onReplayCurtain} variant="dossier" />
            <div className="sc-lead-photo-wrap is-3-2">
              <img src={landmarkUrl} alt={landmarkAlt} className="sc-cover-img" loading="eager" />
            </div>
            <MapBlock f={f} country={country} spec={spec} />
          </aside>
          <main className="sc-split-50-right">
            {country.iso2 === 'CY' && (
              <div className="sc-inline-chamber-band">
                <ChamberAndThresholds f={f} country={country} spec={spec} showTitle />
              </div>
            )}
            {spec.sectionOrder.map(renderSection)}
            <SourcesBlock f={f} country={country} ipuSnapshotDate={ipuSnapshotDate} />
          </main>
        </section>
      </div>
    )
  }

  // ── 7. BENTO 5-TILE ABOVE THE FOLD (ID) ───────────────────────────────────
  if (spec.shellKind === 'bento_5_tile') {
    return (
      <div {...rootAttrs}>
        <section id="overview" data-chapter="overview" className="sc-inner sc-bento-5-hero">
          <div className="sc-bento-tile is-title">
            <MetaHeaderRow f={f} country={country} spec={spec} onReplayCurtain={onReplayCurtain} variant="dossier" />
          </div>
          <div className="sc-bento-tile is-photo-a">
            <img src={landmarkUrl} alt={landmarkAlt} className="sc-cover-img" loading="eager" />
            <span className="sc-photo-cap">{landmarkAlt}</span>
          </div>
          <div className="sc-bento-tile is-photo-b">
            <img src={vault0} alt={f.vault[0]?.title ?? landmarkAlt} className="sc-cover-img" loading="eager" />
          </div>
          <div className="sc-bento-tile is-map">
            <MapBlock f={f} country={country} spec={spec} />
          </div>
          <div className="sc-bento-tile is-seats">
            <ChamberAndThresholds f={f} country={country} spec={spec} showTitle />
          </div>
        </section>
        <div className="sc-inner">
          {spec.sectionOrder.map(renderSection)}
          <SourcesBlock f={f} country={country} ipuSnapshotDate={ipuSnapshotDate} />
        </div>
      </div>
    )
  }

  // ── 8. VERTICAL TATEGAKI MARGIN RAIL (CN, VN) ─────────────────────────────
  if (spec.shellKind === 'vertical_tategaki' || spec.shellKind === 'dong_son_rail_ledger') {
    return (
      <div {...rootAttrs}>
        <div className="sc-rail-shell">
          <aside className="sc-vertical-spine" aria-label={country.native_name}>
            <span className="sc-spine-native notranslate" translate="no">{country.native_name}</span>
            <span className="sc-spine-iso tabular-nums">{country.iso2}</span>
          </aside>
          <div className="sc-rail-content">
            <section id="overview" data-chapter="overview" className="sc-rail-hero">
              <MetaHeaderRow f={f} country={country} spec={spec} onReplayCurtain={onReplayCurtain} variant="dossier" />
              <div className="sc-lead-photo-wrap is-16-10">
                <img src={landmarkUrl} alt={landmarkAlt} className="sc-cover-img" loading="eager" />
                <span className="sc-photo-cap">{landmarkAlt}</span>
              </div>
            </section>
            {spec.sectionOrder.map(renderSection)}
            <SourcesBlock f={f} country={country} ipuSnapshotDate={ipuSnapshotDate} />
          </div>
        </div>
      </div>
    )
  }

  // ── 9. BYOBU FOLDING SCREEN (JP) ──────────────────────────────────────────
  if (spec.shellKind === 'byobu_folding_screen') {
    return (
      <div {...rootAttrs}>
        <div className="sc-byobu-shell">
          <div className="sc-byobu-main">
            <section id="overview" data-chapter="overview" className="sc-byobu-hero sc-inner" style={{ position: 'relative', overflow: 'hidden' }}>
              <SubtleTexture texture={texture} surfaceMode={surfaceMode} id={`tex-${country.iso2}`} />
              <MetaHeaderRow f={f} country={country} spec={spec} onReplayCurtain={onReplayCurtain} variant="dossier" />
              <div className="sc-lead-photo-wrap is-16-10">
                <img src={landmarkUrl} alt={landmarkAlt} className="sc-cover-img" loading="eager" />
                <span className="sc-photo-cap">{landmarkAlt}</span>
              </div>
            </section>
            <div className="sc-inner">
              {spec.sectionOrder.map(renderSection)}
              <SourcesBlock f={f} country={country} ipuSnapshotDate={ipuSnapshotDate} />
            </div>
          </div>
          <aside className="sc-byobu-right-spine" aria-label={country.native_name}>
            <span className="sc-spine-native notranslate" translate="no">{country.native_name}</span>
          </aside>
        </div>
      </div>
    )
  }

  // ── 10. THREE-COLUMN TEMPLE COLONNADE (LA) ────────────────────────────────
  if (spec.shellKind === 'temple_colonnade_3col') {
    return (
      <div {...rootAttrs}>
        <section id="overview" data-chapter="overview" className="sc-inner sc-colonnade-top">
          <MetaHeaderRow f={f} country={country} spec={spec} onReplayCurtain={onReplayCurtain} variant="dossier" />
          <div className="sc-lead-photo-wrap is-16-10">
            <img src={landmarkUrl} alt={landmarkAlt} className="sc-cover-img" loading="eager" />
          </div>
        </section>
        <div className="sc-inner sc-three-pillars">
          <div className="sc-pillar"><CharterBlock f={f} country={country} spec={spec} /></div>
          <div className="sc-pillar"><TerritoryBlock f={f} country={country} spec={spec} /></div>
          <div className="sc-pillar"><FranchiseBlock f={f} country={country} spec={spec} /></div>
        </div>
        <div className="sc-inner">
          <GalleryBlock f={f} country={country} spec={spec} />
          <SourcesBlock f={f} country={country} ipuSnapshotDate={ipuSnapshotDate} />
        </div>
      </div>
    )
  }

  // ── 11. 4-QUADRANT MATRIX (PH) ────────────────────────────────────────────
  if (spec.shellKind === 'quadrant_matrix_4up') {
    return (
      <div {...rootAttrs}>
        <section id="overview" data-chapter="overview" className="sc-inner sc-quadrant-top">
          <MetaHeaderRow f={f} country={country} spec={spec} onReplayCurtain={onReplayCurtain} variant="dossier" />
        </section>
        <div className="sc-inner sc-quadrant-grid">
          <div className="sc-quad-cell">
            <div className="sc-lead-photo-wrap is-3-2">
              <img src={landmarkUrl} alt={landmarkAlt} className="sc-cover-img" loading="eager" />
            </div>
          </div>
          <div className="sc-quad-cell">
            <MapBlock f={f} country={country} spec={spec} />
          </div>
          <div className="sc-quad-cell">
            <ChamberAndThresholds f={f} country={country} spec={spec} showTitle />
          </div>
          <div className="sc-quad-cell">
            <CharterBlock f={f} country={country} spec={spec} />
          </div>
        </div>
        <div className="sc-inner">
          <FranchiseBlock f={f} country={country} spec={spec} />
          <GalleryBlock f={f} country={country} spec={spec} />
          <SourcesBlock f={f} country={country} ipuSnapshotDate={ipuSnapshotDate} />
        </div>
      </div>
    )
  }

  // ── 12. ABLAQ STRIPED BANDS (SY) ──────────────────────────────────────────
  if (spec.shellKind === 'ablaq_striped_bands') {
    return (
      <div {...rootAttrs}>
        <section id="overview" data-chapter="overview" className="sc-ablaq-band is-dark-band">
          <div className="sc-inner sc-split-hero-pair">
            <MetaHeaderRow f={f} country={country} spec={spec} onReplayCurtain={onReplayCurtain} variant="dossier" />
            <div className="sc-lead-photo-wrap is-3-2">
              <img src={landmarkUrl} alt={landmarkAlt} className="sc-cover-img" loading="eager" />
            </div>
          </div>
        </section>
        <div className="sc-ablaq-band is-light-band"><div className="sc-inner"><CharterBlock f={f} country={country} spec={spec} /></div></div>
        <div className="sc-ablaq-band is-dark-band"><div className="sc-inner"><TerritoryBlock f={f} country={country} spec={spec} /></div></div>
        <div className="sc-ablaq-band is-light-band"><div className="sc-inner"><FranchiseBlock f={f} country={country} spec={spec} /></div></div>
        <div className="sc-ablaq-band is-dark-band">
          <div className="sc-inner">
            <GalleryBlock f={f} country={country} spec={spec} />
            <SourcesBlock f={f} country={country} ipuSnapshotDate={ipuSnapshotDate} />
          </div>
        </div>
      </div>
    )
  }

  // ── 13. TOWER FOLIO (YE) ──────────────────────────────────────────────────
  if (spec.shellKind === 'tower_folio_stack') {
    return (
      <div {...rootAttrs}>
        <section id="overview" data-chapter="overview" className="sc-inner sc-tower-grid">
          <div className="sc-tower-left">
            <img src={landmarkUrl} alt={landmarkAlt} className="sc-cover-img" loading="eager" />
            <span className="sc-photo-cap">{landmarkAlt}</span>
          </div>
          <div className="sc-tower-right">
            <MetaHeaderRow f={f} country={country} spec={spec} onReplayCurtain={onReplayCurtain} variant="dossier" />
            <ChamberAndThresholds f={f} country={country} spec={spec} showTitle />
            <MapBlock f={f} country={country} spec={spec} />
          </div>
        </section>
        <div className="sc-inner">
          {spec.sectionOrder.filter((k) => k !== 'territory').map(renderSection)}
          <SourcesBlock f={f} country={country} ipuSnapshotDate={ipuSnapshotDate} />
        </div>
      </div>
    )
  }

  // ── 14. TRIPTYCH HERO GRID (UZ) ───────────────────────────────────────────
  if (spec.shellKind === 'triptych_hero_grid') {
    return (
      <div {...rootAttrs}>
        <section id="overview" data-chapter="overview" className="sc-inner sc-triptych-hero">
          <MetaHeaderRow f={f} country={country} spec={spec} onReplayCurtain={onReplayCurtain} variant="dossier" />
          <div className="sc-triptych-row">
            <figure className="sc-trip-cell"><img src={landmarkUrl} alt={landmarkAlt} className="sc-cover-img" loading="eager" /></figure>
            <figure className="sc-trip-cell"><img src={vault0} alt={f.vault[0]?.title ?? landmarkAlt} className="sc-cover-img" loading="eager" /></figure>
            <figure className="sc-trip-cell"><img src={vault1} alt={f.vault[1]?.title ?? landmarkAlt} className="sc-cover-img" loading="eager" /></figure>
          </div>
        </section>
        <div className="sc-inner">
          {spec.sectionOrder.map(renderSection)}
          <SourcesBlock f={f} country={country} ipuSnapshotDate={ipuSnapshotDate} />
        </div>
      </div>
    )
  }

  // ── 15. STEPPED TERRACES / BENJARONG 3-CASCADE (BT, NP, TH) ───────────────
  if (spec.shellKind === 'stepped_terraces' || spec.shellKind === 'benjarong_temple_gallery') {
    return (
      <div {...rootAttrs}>
        <section id="overview" data-chapter="overview" className="sc-inner sc-terrace-hero">
          <MetaHeaderRow f={f} country={country} spec={spec} onReplayCurtain={onReplayCurtain} variant="dossier" />
          <div className="sc-terrace-3">
            <figure className="sc-terrace-card step-a"><img src={landmarkUrl} alt={landmarkAlt} className="sc-cover-img" loading="eager" /></figure>
            <figure className="sc-terrace-card step-b"><img src={vault0} alt={f.vault[0]?.title ?? landmarkAlt} className="sc-cover-img" loading="eager" /></figure>
            <figure className="sc-terrace-card step-c"><img src={vault1} alt={f.vault[1]?.title ?? landmarkAlt} className="sc-cover-img" loading="eager" /></figure>
          </div>
        </section>
        <div className="sc-inner">
          {spec.sectionOrder.map(renderSection)}
          <SourcesBlock f={f} country={country} ipuSnapshotDate={ipuSnapshotDate} />
        </div>
      </div>
    )
  }

  // ── 16. ARTISAN COURTYARD 60/40 (PK) & CANYON 40/60 (JO) ──────────────────
  if (spec.shellKind === 'artisan_courtyard_60_40' || spec.shellKind === 'canyon_split_40_60') {
    const is6040 = spec.shellKind === 'artisan_courtyard_60_40'
    return (
      <div {...rootAttrs}>
        <section id="overview" data-chapter="overview" className={`sc-inner sc-asym-hero ${is6040 ? 'is-60-40' : 'is-40-60'}`}>
          {is6040 ? (
            <>
              <div className="sc-lead-photo-wrap is-3-2">
                <img src={landmarkUrl} alt={landmarkAlt} className="sc-cover-img" loading="eager" />
                <span className="sc-photo-cap">{landmarkAlt}</span>
              </div>
              <div className="sc-asym-stack">
                <MetaHeaderRow f={f} country={country} spec={spec} onReplayCurtain={onReplayCurtain} variant="dossier" />
                <div className="sc-secondary-plate"><img src={vault0} alt={f.vault[0]?.title ?? landmarkAlt} className="sc-cover-img" loading="eager" /></div>
              </div>
            </>
          ) : (
            <>
              <div className="sc-asym-stack">
                <MetaHeaderRow f={f} country={country} spec={spec} onReplayCurtain={onReplayCurtain} variant="dossier" />
              </div>
              <div className="sc-lead-photo-wrap is-3-2">
                <img src={landmarkUrl} alt={landmarkAlt} className="sc-cover-img" loading="eager" />
                <span className="sc-photo-cap">{landmarkAlt}</span>
              </div>
            </>
          )}
        </section>
        <div className="sc-inner">
          {spec.sectionOrder.map(renderSection)}
          <SourcesBlock f={f} country={country} ipuSnapshotDate={ipuSnapshotDate} />
        </div>
      </div>
    )
  }

  // ── 17. DIAGONAL CASCADE (AZ) & BROADSHEET GAZETTE (BD, TR) ───────────────
  if (spec.shellKind === 'diagonal_cascade' || spec.shellKind === 'broadsheet_gazette') {
    const isGazette = spec.shellKind === 'broadsheet_gazette'
    return (
      <div {...rootAttrs}>
        <section id="overview" data-chapter="overview" className={`sc-inner ${isGazette ? 'sc-gazette-top' : 'sc-diag-hero'}`}>
          {isGazette ? (
            <>
              <div className="sc-gazette-head">
                <MetaHeaderRow f={f} country={country} spec={spec} onReplayCurtain={onReplayCurtain} variant="dossier" />
                <div className="sc-gazette-pull">
                  <span className="sc-pull-num tabular-nums">
                    {cult.unescoCount > 0 ? cult.unescoCount : cult.highlights.length}
                  </span>
                  <span className="sc-kicker">
                    {cult.unescoCount > 0 ? 'UNESCO World Heritage' : 'Heritage Highlights'}
                  </span>
                </div>
              </div>
              <div className="sc-lead-photo-wrap is-16-10">
                <img src={landmarkUrl} alt={landmarkAlt} className="sc-cover-img" loading="eager" />
                <span className="sc-photo-cap">{landmarkAlt}</span>
              </div>
            </>
          ) : (
            <>
              <div className="sc-lead-photo-wrap is-3-2 sc-diag-clip">
                <img src={landmarkUrl} alt={landmarkAlt} className="sc-cover-img" loading="eager" />
              </div>
              <div className="sc-diag-meta">
                <MetaHeaderRow f={f} country={country} spec={spec} onReplayCurtain={onReplayCurtain} variant="dossier" />
              </div>
            </>
          )}
        </section>
        <div className="sc-inner">
          {spec.sectionOrder.map(renderSection)}
          <SourcesBlock f={f} country={country} ipuSnapshotDate={ipuSnapshotDate} />
        </div>
      </div>
    )
  }

  // ── 18. PANORAMIC HORIZON (KZ, KW, MN, AE) — masthead ABOVE uncropped photo
  if (spec.shellKind === 'panoramic_horizon') {
    return (
      <div {...rootAttrs}>
        <section id="overview" data-chapter="overview" className="sc-inner sc-horizon-hero">
          <MetaHeaderRow f={f} country={country} spec={spec} onReplayCurtain={onReplayCurtain} variant="dossier" />
          <div className="sc-horizon-photo-wrap">
            <img src={landmarkUrl} alt={landmarkAlt} className="sc-contain-img" loading="eager" />
            <span className="sc-photo-cap">{landmarkAlt}</span>
          </div>
          <div className="sc-telemetry-4">
            {cult.unescoCount > 0 ? (
              <div><span className="sc-kicker">UNESCO Sites</span><strong className="tabular-nums">{cult.unescoCount}</strong></div>
            ) : (
              <div><span className="sc-kicker">Heritage Highlights</span><strong className="tabular-nums">{cult.highlights.length}</strong></div>
            )}
            <div><span className="sc-kicker">Best Season</span><strong>{cult.bestSeason}</strong></div>
            <div><span className="sc-kicker">Craft Tradition</span><strong style={{ fontSize: '1.1rem' }}>{cult.craftName}</strong></div>
            <div><span className="sc-kicker">Capital</span><strong>{f.loc.capital}</strong></div>
          </div>
        </section>
        <div className="sc-inner">
          {spec.sectionOrder.map(renderSection)}
          <SourcesBlock f={f} country={country} ipuSnapshotDate={ipuSnapshotDate} />
        </div>
      </div>
    )
  }

  // ── 19. ALL OTHER DISTINCT ARCHITECTURAL HEROES (IN, SA, IR, IQ, IL, KP, KH, BN, GE, KG, LB, MV, MM, OM, PS, LK, TM)
  const isCenteredHero =
    spec.shellKind === 'imperial_folio' ||
    spec.shellKind === 'alpine_mountain_ledger' ||
    spec.shellKind === 'tier_pagoda_stack' ||
    spec.shellKind === 'monumental_monolith' ||
    spec.shellKind === 'moonstone_alternating' ||
    spec.shellKind === 'axial_white_marble'
  const isFullBleedHero =
    spec.shellKind === 'monograph_basalt' ||
    spec.shellKind === 'open_desert_horizon' ||
    spec.shellKind === 'bas_relief_bands' ||
    spec.shellKind === 'dual_track_ledger' ||
    spec.shellKind === 'atoll_horizon' ||
    spec.shellKind === 'olive_heritage_banner'

  if (isFullBleedHero) {
    return (
      <div {...rootAttrs}>
        <section id="overview" data-chapter="overview" className={`sc-fullbleed-hero is-${spec.shellKind}`}>
          <img src={landmarkUrl} alt={landmarkAlt} className="sc-cover-img sc-fullbleed-img" loading="eager" />
          <div className="sc-hero-scrim" aria-hidden="true" />
          <div className={`sc-inner sc-fullbleed-fg ${spec.heroVariant === 'dark_bottom_right' ? 'is-end' : ''}`}>
            <MetaHeaderRow f={f} country={country} spec={spec} onReplayCurtain={onReplayCurtain} />
          </div>
        </section>
        <div className="sc-inner">
          {spec.sectionOrder.map(renderSection)}
          <SourcesBlock f={f} country={country} ipuSnapshotDate={ipuSnapshotDate} />
        </div>
      </div>
    )
  }

  if (isCenteredHero) {
    return (
      <div {...rootAttrs}>
        <section id="overview" data-chapter="overview" className="sc-inner sc-centered-hero">
          <MetaHeaderRow f={f} country={country} spec={spec} onReplayCurtain={onReplayCurtain} variant="dossier" />
          <div className="sc-lead-photo-wrap is-16-10">
            <img src={landmarkUrl} alt={landmarkAlt} className="sc-cover-img" loading="eager" />
            <span className="sc-photo-cap">{landmarkAlt}</span>
          </div>
        </section>
        <div className="sc-inner">
          {spec.sectionOrder.map(renderSection)}
          <SourcesBlock f={f} country={country} ipuSnapshotDate={ipuSnapshotDate} />
        </div>
      </div>
    )
  }

  // Remaining split / editorial heroes (GE, IR, IL, LB, OM, TL, KR)
  return (
    <div {...rootAttrs}>
      <section id="overview" data-chapter="overview" className={`sc-inner sc-editorial-hero is-${spec.shellKind}`}>
        <div className="sc-editorial-copy">
          <MetaHeaderRow f={f} country={country} spec={spec} onReplayCurtain={onReplayCurtain} variant="dossier" />
        </div>
        <div className="sc-lead-photo-wrap is-3-2">
          <img src={landmarkUrl} alt={landmarkAlt} className="sc-cover-img" loading="eager" />
          <span className="sc-photo-cap">{landmarkAlt}</span>
        </div>
      </section>
      <div className="sc-inner">
        {spec.sectionOrder.map(renderSection)}
        <SourcesBlock f={f} country={country} ipuSnapshotDate={ipuSnapshotDate} />
      </div>
    </div>
  )
}
