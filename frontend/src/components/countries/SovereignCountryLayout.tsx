import { useFormationData } from '../formations/formationShared'
import {
  CapitalAndOverviewPanel,
  HeroMediaSlots,
  MapBlock,
  MetaHeaderRow,
  Section2RootCultures,
  Section3MostVisited,
  Section4HeritageSites,
  Section5Conclusion,
  SubtleTexture,
  type SovereignCountryProps,
} from './countryBlocks'
import { getCountrySkeletonFormation } from './countrySkeletonProfile'

/**
 * Stage 4C Bespoke 5-Section Sovereign Country Skeleton (`AF` -> `YE`).
 * Every single one of the 48 nations preserves its own shell architecture,
 * hero silhouette, font pairing, divider grammar, WCAG AA tinted palette,
 * section-adaptive textures, and 13 deterministic placeholder slots:
 *   Section 1: Identity + Capital + SVG Country Outline (ONLY HERE!) + AUDIO-01 + HERO-IMAGE-01 + HERO-VIDEO-01
 *   Section 2: Foundational Root Cultures, Diversity & 3 Major Festivals (artisan_weave texture)
 *   Section 3: Top 5 Most-Visited Places #01..#05 (horizon_gallery texture, VISITED-01..05)
 *   Section 4: 5 Main Heritage & Historical Sites (carved_stone texture, HERITAGE-01..05)
 *   Section 5: Conclusion & Enduring Cultural Spirit (twilight_colophon texture + Neighboring Portals)
 */
export function SovereignCountryLayout(props: SovereignCountryProps) {
  const { country, texture, surfaceMode, spec, onReplayCurtain } = props
  const f = useFormationData(country, texture, surfaceMode)
  const formation = getCountrySkeletonFormation(spec)

  const rootAttrs = {
    className: `sc-root sc-shell-${spec.shellKind} sc-hero-${spec.heroVariant} sc-divider-${spec.dividerStyle} sc-iso-${country.iso2.toLowerCase()}`,
    'data-country-layout': spec.layoutId,
    'data-shell-kind': spec.shellKind,
    'data-hero-variant': spec.heroVariant,
    'data-divider-style': spec.dividerStyle,
    'data-visited-layout': formation.visitedLayout,
    'data-heritage-layout': formation.heritageLayout,
    'data-layout-signature': spec.signature,
    'data-formation-id': String(spec.order),
    'data-formation-component': `Country_${country.iso2}`,
    style: {
      '--sc-display-scale': formation.displayScaleRem,
      '--sc-prose-measure': `${formation.proseMeasureCh}ch`,
    } as React.CSSProperties,
  }

  // Distinct Section 1 opening compositions honoring all 48 country shell kinds
  const renderSection1 = () => {
    // 1. Sticky / Split Left or Pillar (AF, TJ, QA)
    if (spec.shellKind === 'sticky_left_split' || spec.shellKind === 'sticky_left_pillar') {
      return (
        <section id="overview" data-section="1" data-chapter="overview" className="sc-sec-1 sc-s1-split-left">
          <div className={`sc-inner sc-s1-grid ${spec.shellKind === 'sticky_left_pillar' ? 'is-pillar-38' : 'is-left-35'}`}>
            <div className="sc-s1-identity-col">
              <MetaHeaderRow f={f} country={country} spec={spec} onReplayCurtain={onReplayCurtain} variant="dossier" />
              <MapBlock f={f} country={country} spec={spec} />
            </div>
            <div className="sc-s1-stage-col">
              <HeroMediaSlots country={country} f={f} imageAspect="16/10" layout="stacked" />
              <CapitalAndOverviewPanel f={f} country={country} spec={spec} />
            </div>
          </div>
        </section>
      )
    }

    // 2. Split Right (MY)
    if (spec.shellKind === 'sticky_right_split') {
      return (
        <section id="overview" data-section="1" data-chapter="overview" className="sc-sec-1 sc-s1-split-right">
          <div className="sc-inner sc-s1-grid is-right-38">
            <div className="sc-s1-stage-col">
              <MetaHeaderRow f={f} country={country} spec={spec} onReplayCurtain={onReplayCurtain} variant="dossier" />
              <CapitalAndOverviewPanel f={f} country={country} spec={spec} />
            </div>
            <div className="sc-s1-identity-col">
              <HeroMediaSlots country={country} f={f} imageAspect="3/2" layout="stacked" />
              <MapBlock f={f} country={country} spec={spec} />
            </div>
          </div>
        </section>
      )
    }

    // 3. Split 50/50 Catalogue (CY, SG)
    if (spec.shellKind === 'split_catalogue_50_50') {
      return (
        <section id="overview" data-section="1" data-chapter="overview" className="sc-sec-1 sc-s1-5050" data-sticky-split="true">
          <div className="sc-inner sc-s1-grid is-50-50">
            <div className="sc-s1-identity-col">
              <MetaHeaderRow f={f} country={country} spec={spec} onReplayCurtain={onReplayCurtain} variant="dossier" />
              <MapBlock f={f} country={country} spec={spec} />
            </div>
            <div className="sc-s1-stage-col">
              <HeroMediaSlots country={country} f={f} imageAspect="3/2" layout="stacked" />
              <CapitalAndOverviewPanel f={f} country={country} spec={spec} />
            </div>
          </div>
        </section>
      )
    }

    // 4. Bento 5-Tile Opening (ID)
    if (spec.shellKind === 'bento_5_tile') {
      return (
        <section id="overview" data-section="1" data-chapter="overview" className="sc-sec-1 sc-s1-bento">
          <div className="sc-inner sc-s1-bento-grid">
            <div className="sc-bento-tile is-title">
              <MetaHeaderRow f={f} country={country} spec={spec} onReplayCurtain={onReplayCurtain} variant="dossier" />
            </div>
            <div className="sc-bento-tile is-map">
              <MapBlock f={f} country={country} spec={spec} />
            </div>
            <div className="sc-bento-tile is-media">
              <HeroMediaSlots country={country} f={f} imageAspect="16/10" layout="pair" />
            </div>
            <div className="sc-bento-tile is-seats">
              <CapitalAndOverviewPanel f={f} country={country} spec={spec} />
            </div>
          </div>
        </section>
      )
    }

    // 5. Concentric Medallion (BH)
    if (spec.shellKind === 'concentric_medallion') {
      return (
        <section id="overview" data-section="1" data-chapter="overview" className="sc-sec-1 sc-s1-medallion">
          <SubtleTexture texture={texture} surfaceMode={surfaceMode} id={`tex-${country.iso2}`} intensity={0.45} />
          <div className="sc-inner sc-s1-stack">
            <div className="sc-s1-medallion-top">
              <MetaHeaderRow f={f} country={country} spec={spec} onReplayCurtain={onReplayCurtain} variant="dossier" />
              <div className="sc-s1-medallion-map">
                <MapBlock f={f} country={country} spec={spec} />
              </div>
            </div>
            <HeroMediaSlots country={country} f={f} imageAspect="16/10" layout="pair" />
            <CapitalAndOverviewPanel f={f} country={country} spec={spec} />
          </div>
        </section>
      )
    }

    // 6. Panoramic Horizon / Broadsheet Gazette / Triptych / Terraces (KZ, KW, MN, AE, BD, TR, UZ, BT, NP, TH)
    if (
      spec.shellKind === 'panoramic_horizon' ||
      spec.shellKind === 'broadsheet_gazette' ||
      spec.shellKind === 'triptych_hero_grid' ||
      spec.shellKind === 'stepped_terraces' ||
      spec.shellKind === 'benjarong_temple_gallery'
    ) {
      return (
        <section id="overview" data-section="1" data-chapter="overview" className={`sc-sec-1 sc-s1-panoramic is-${spec.shellKind}`}>
          <div className="sc-inner sc-s1-stack">
            <div className="sc-s1-pan-top">
              <MetaHeaderRow f={f} country={country} spec={spec} onReplayCurtain={onReplayCurtain} variant="dossier" />
              <MapBlock f={f} country={country} spec={spec} />
            </div>
            <HeroMediaSlots country={country} f={f} imageAspect="16/10" layout="wide-lead" />
            <CapitalAndOverviewPanel f={f} country={country} spec={spec} />
          </div>
        </section>
      )
    }

    // 7. Monograph / Full-Bleed Architectural Frame (IN, SA, IQ, KH, MV, PS, AM, TM, KP, BN, KG, MM, LK)
    if (
      spec.shellKind === 'monograph_basalt' ||
      spec.shellKind === 'open_desert_horizon' ||
      spec.shellKind === 'bas_relief_bands' ||
      spec.shellKind === 'dual_track_ledger' ||
      spec.shellKind === 'atoll_horizon' ||
      spec.shellKind === 'olive_heritage_banner' ||
      spec.shellKind === 'essay_margin_numerals' ||
      spec.shellKind === 'axial_white_marble' ||
      spec.shellKind === 'monumental_monolith' ||
      spec.shellKind === 'imperial_folio' ||
      spec.shellKind === 'alpine_mountain_ledger' ||
      spec.shellKind === 'tier_pagoda_stack' ||
      spec.shellKind === 'moonstone_alternating'
    ) {
      return (
        <section id="overview" data-section="1" data-chapter="overview" className={`sc-sec-1 sc-s1-monograph is-${spec.shellKind}`}>
          <SubtleTexture texture={texture} surfaceMode={surfaceMode} id={`tex-${country.iso2}`} intensity={0.38} />
          <div className="sc-inner sc-s1-stack">
            <MetaHeaderRow f={f} country={country} spec={spec} onReplayCurtain={onReplayCurtain} variant="hero" />
            <div className="sc-s1-mono-pair">
              <HeroMediaSlots country={country} f={f} imageAspect="16/10" layout="pair" />
              <MapBlock f={f} country={country} spec={spec} />
            </div>
            <CapitalAndOverviewPanel f={f} country={country} spec={spec} />
          </div>
        </section>
      )
    }

    // 8. Asymmetric / Courtyard / Canyon / Diagonal / Tower / Quadrant / Ablaq / Editorial (PK, JO, AZ, YE, PH, SY, GE, IR, IL, LB, OM, TL, KR, LA, CN, VN, JP)
    return (
      <section id="overview" data-section="1" data-chapter="overview" className={`sc-sec-1 sc-s1-editorial is-${spec.shellKind}`}>
        <SubtleTexture texture={texture} surfaceMode={surfaceMode} id={`tex-${country.iso2}`} intensity={0.32} />
        <div className="sc-inner sc-s1-stack">
          <div className="sc-s1-grid is-60-40">
            <div className="sc-s1-identity-col">
              <MetaHeaderRow f={f} country={country} spec={spec} onReplayCurtain={onReplayCurtain} variant="dossier" />
              <CapitalAndOverviewPanel f={f} country={country} spec={spec} />
            </div>
            <div className="sc-s1-stage-col">
              <MapBlock f={f} country={country} spec={spec} />
            </div>
          </div>
          <HeroMediaSlots country={country} f={f} imageAspect="3/2" layout="pair" />
        </div>
      </section>
    )
  }

  // Spine-framed East/Southeast Asian architectures (CN, VN, JP)
  const hasLeftSpine = spec.shellKind === 'vertical_tategaki' || spec.shellKind === 'dong_son_rail_ledger'
  const hasRightSpine = spec.shellKind === 'byobu_folding_screen'
  const isAblaq = spec.shellKind === 'ablaq_striped_bands'

  const fiveSections = (
    <>
      {renderSection1()}
      <div className={isAblaq ? 'sc-ablaq-wrap is-alt' : undefined}>
        <Section2RootCultures f={f} country={country} spec={spec} texture={texture} surfaceMode={surfaceMode} />
      </div>
      <div className={isAblaq ? 'sc-ablaq-wrap is-base' : undefined}>
        <Section3MostVisited f={f} country={country} spec={spec} />
      </div>
      <div className={isAblaq ? 'sc-ablaq-wrap is-alt' : undefined}>
        <Section4HeritageSites f={f} country={country} spec={spec} />
      </div>
      <Section5Conclusion f={f} country={country} spec={spec} />
    </>
  )

  if (hasLeftSpine) {
    return (
      <div {...rootAttrs}>
        <div className="sc-rail-shell">
          <aside className="sc-vertical-spine" aria-label={country.native_name}>
            <span className="sc-spine-native notranslate" translate="no">{country.native_name}</span>
            <span className="sc-spine-iso tabular-nums">{country.iso2}</span>
          </aside>
          <div className="sc-rail-content">{fiveSections}</div>
        </div>
      </div>
    )
  }

  if (hasRightSpine) {
    return (
      <div {...rootAttrs}>
        <div className="sc-byobu-shell">
          <div className="sc-byobu-main">{fiveSections}</div>
          <aside className="sc-byobu-right-spine" aria-label={country.native_name}>
            <span className="sc-spine-native notranslate" translate="no">{country.native_name}</span>
          </aside>
        </div>
      </div>
    )
  }

  return <div {...rootAttrs}>{fiveSections}</div>
}
