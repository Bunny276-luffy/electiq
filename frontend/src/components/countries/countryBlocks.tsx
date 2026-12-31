import { Link } from 'react-router-dom'
import { ArrowRight, ExternalLink, Compass, Calendar, Layers, ShieldCheck } from 'lucide-react'
import { CountryLanguageBar } from '../CountryLanguageBar'
import { CulturalTextureLayer } from '../CulturalTextureLayer'
import { StyledTerritoryMap } from '../instruments/CartographyStyles'
import { KineticText } from '../KineticText'
import { MediaSlotPlaceholder } from '../MediaSlotPlaceholder'
import { getCountryPortal, type OfficialSource } from '../../data/countryCulturalPortals48'
import { formatDurationLabel } from '../../data/countryAudioMeta'
import { REALM_BY_SUBREGION } from '../../data/heritageRealms'
import { getCountryArt } from '../../data/countryArtManifest'
import { useAtlasStore } from '../../store/useAtlasStore'
import { playCurtainWhoosh } from '../../utils/webAudio'
import {
  ReplayPortalButton,
  useFormationData,
  type FormationProps,
} from '../formations/formationShared'
import {
  buildCountrySkeletonContent,
  getCountrySkeletonFormation,
} from './countrySkeletonProfile'
import type { CountryLayoutSpec } from './countrySpecs48'

export interface SovereignCountryProps extends FormationProps {
  spec: CountryLayoutSpec
}

export type CountryViewData = ReturnType<typeof useFormationData>

/**
 * Resolve bespoke heading text for the 5-stage cultural architecture.
 */
export function resolveSectionHeading(
  spec: CountryLayoutSpec,
  section: 2 | 3 | 4 | 5,
  f: CountryViewData
): string {
  if (f.locale === 'en') {
    if (section === 2) return spec.headings.charter
    if (section === 3) return spec.headings.territory
    if (section === 4) return spec.headings.gallery
    return `${f.loc.name} — Enduring Cultural Spirit`
  }
  if (section === 2) return f.t('s2_origin_lineages')
  if (section === 3) return f.t('s3_kicker')
  if (section === 4) return f.t('s4_kicker')
  return f.t('s5_kicker')
}

export function getTrueChamberTitle(iso2: string): string {
  return getCountryPortal(iso2).heroMedia.imageTitle.split(',')[0].trim()
}

export function SubtleTexture({
  texture,
  surfaceMode,
  id,
  intensity = 0.42,
}: {
  texture: SovereignCountryProps['texture']
  surfaceMode: SovereignCountryProps['surfaceMode']
  id: string
  intensity?: number
}) {
  return (
    <CulturalTextureLayer
      texture={texture}
      mode={surfaceMode}
      instanceId={id}
      intensity={intensity}
    />
  )
}

/**
 * Clickable Official Authority Citation Badges (strictly National Tourism Boards,
 * Ministries, Gov Portals & UNESCO WHC — ZERO Wikipedia/Wikimedia/Wikidata!).
 */
export function OfficialSourceBadges({
  sources,
  label,
  compact = false,
}: {
  sources: OfficialSource[]
  label: string
  compact?: boolean
}) {
  return (
    <div
      className={`sc-official-sources ${compact ? 'is-compact' : ''}`}
      data-official-sources="true"
      aria-label={label}
    >
      <span className="sc-sources-label">
        <ShieldCheck size={12} aria-hidden="true" />
        <span>{label}</span>
      </span>
      <div className="sc-sources-list">
        {sources.map((src) => (
          <a
            key={src.url}
            href={src.url}
            target="_blank"
            rel="noopener noreferrer"
            className="sc-source-badge"
            data-official-source-url={src.url}
          >
            <span>{src.authority}</span>
            <ExternalLink size={11} aria-hidden="true" />
          </a>
        ))}
      </div>
    </div>
  )
}

/**
 * Deterministic Section 1 Country Audio Slot (`${ISO2}-AUDIO-01`).
 * Bound 1-to-1 to `culturalAudio48.json` track title in `Instrument — Tradition, Country` format.
 * Zero `<audio>` playback mounted in Stage 4D (Stage 4E mounts playback).
 */
export function CountryAudioSlot({
  country,
}: {
  country: SovereignCountryProps['country']
}) {
  const portal = getCountryPortal(country.iso2)
  const hm = portal.heroMedia
  return (
    <MediaSlotPlaceholder
      slotId={hm.audioSlotId}
      kind="audio"
      label={hm.audioTitle}
      meta={`${hm.audioInstrument} · ${formatDurationLabel(hm.audioDurationSec)} ambient slot`}
      aspect="audio-bar"
      className="sc-audio-slot"
    />
  )
}

export function MetaHeaderRow({
  f,
  country,
  spec,
  onReplayCurtain,
  variant = 'hero',
}: {
  f: CountryViewData
  country: SovereignCountryProps['country']
  spec: CountryLayoutSpec
  onReplayCurtain?: () => void
  variant?: 'hero' | 'dossier'
}) {
  const portal = getCountryPortal(country.iso2)
  const realm = REALM_BY_SUBREGION[country.subregion]
  return (
    <div className="sc-meta-stack">
      <div className="sc-eyebrow-row">
        <span className="sc-section-num tabular-nums">01</span>
        <img
          src={f.flagUrl}
          alt={`Flag of ${f.loc.name}`}
          className="sc-flag-img"
        />
        <span
          className="legend-dot"
          style={{ width: 7, height: 7, background: realm.color, borderRadius: '50%', flexShrink: 0 }}
        />
        <span className="sc-kicker">
          {f.formatSubregion(country.subregion)} · {f.loc.capital} · {portal.bestSeason}
        </span>
      </div>
      <div className="sc-title-row">
        <KineticText as="h1" className="sc-display-title">
          {f.loc.name}
        </KineticText>
        <span className="sc-native-name notranslate" translate="no">
          {country.native_name}
        </span>
      </div>
      <KineticText as="p" className="sc-emb-sub" delay={0.08}>
        {portal.tagline}
      </KineticText>
      <div className="sc-controls-row" data-layout-id={spec.layoutId}>
        <CountryLanguageBar iso2={country.iso2} countryName={f.loc.name} variant={variant} />
        <ReplayPortalButton onClick={onReplayCurtain} />
      </div>
      <CountryAudioSlot country={country} />
    </div>
  )
}

/**
 * STRICTLY SECTION 1 ONLY: Country Border Outline (`asia_geo.json`) + Capital Pinpoint.
 * Never rendered inside Sections 2, 3, 4, or 5!
 */
export function MapBlock({
  f,
  country,
  spec,
}: {
  f: CountryViewData
  country: SovereignCountryProps['country']
  spec: CountryLayoutSpec
}) {
  const portal = getCountryPortal(country.iso2)
  return (
    <div className="sc-map-frame" data-country-outline-map="true" data-map-section="1">
      <div className="sc-map-label-row">
        <span className="sc-kicker">{f.t('s1_map_kicker')}</span>
        <span className="sc-map-iso tabular-nums">{country.iso2}</span>
      </div>
      <StyledTerritoryMap
        styleVariant={spec.mapStyle}
        iso2={country.iso2}
        countryName={f.loc.name}
        capitalLabel={f.loc.capital}
        coords={country.capital_coords}
        proj={f.proj}
      />
      <p className="sc-admin-caption tabular-nums">
        {f.loc.capital} · {portal.languagesLabel}
      </p>
    </div>
  )
}

/**
 * Capital City Deep Spotlight, National Overview & Official Citation Badges inside Section 1.
 * Zero `"0 UNESCO"` counters! Zero SVG charts!
 */
export function CapitalAndOverviewPanel({
  f,
  country,
  spec,
}: {
  f: CountryViewData
  country: SovereignCountryProps['country']
  spec: CountryLayoutSpec
}) {
  const portal = getCountryPortal(country.iso2)
  const realm = REALM_BY_SUBREGION[country.subregion]
  const hasUnesco = portal.unescoCount > 0

  return (
    <div className="sc-capital-wrap">
      <div
        className={`ci-root ci-ed-root sc-capital-panel is-${spec.chamberVariant}`}
        data-heritage-highlights="true"
        data-zero-svg-charts="true"
        data-lining-nums="true"
      >
        <div className="sc-cap-head">
          <span className="sc-kicker">{f.t('s1_capital_kicker')}</span>
          <div className="sc-cap-title-row">
            <strong className="sc-cap-city">{f.loc.capital}</strong>
            <span className="sc-cap-realm">{realm.title}</span>
          </div>
        </div>

        <KineticText as="p" className="ci-ed-prose sc-overview-prose" splitLines delay={0.04}>
          {portal.overview}
        </KineticText>

        <KineticText as="p" className="ci-ed-prose sc-capital-story" delay={0.08}>
          {portal.capitalStory}
        </KineticText>

        <div className="ci-ed-ledger sc-cap-ledger">
          <div className="ci-ed-ledger-cell">
            <span className="ci-ed-ledger-kicker">{f.t('s1_best_season')}</span>
            <strong className="ci-ed-ledger-val sc-cap-val">{portal.bestSeason}</strong>
            <span className="ci-ed-ledger-note">{f.t('s1_ideal_window')}</span>
          </div>
          <div className="ci-ed-ledger-cell">
            <span className="ci-ed-ledger-kicker">{f.t('s1_writing_system')}</span>
            <strong className="ci-ed-ledger-val sc-cap-val">{portal.scripts}</strong>
            <span className="ci-ed-ledger-note">{portal.languagesLabel}</span>
          </div>
          <div className="ci-ed-ledger-cell">
            <span className="ci-ed-ledger-kicker">
              {hasUnesco ? f.t('s1_unesco_label') : f.t('s1_heritage_focus')}
            </span>
            <strong className="ci-ed-ledger-val is-secondary sc-cap-val tabular-nums">
              {hasUnesco ? `${portal.unescoCount}` : f.t('s1_national_sites')}
            </strong>
            <span className="ci-ed-ledger-note">
              {hasUnesco ? f.t('s1_cultural_natural') : f.t('s1_signature_landmarks')}
            </span>
          </div>
        </div>
      </div>

      <OfficialSourceBadges
        sources={portal.officialSources}
        label={f.t('s1_official_sources')}
        compact
      />
    </div>
  )
}

/**
 * Hero Stage Media Pair: `${ISO2}-HERO-IMAGE-01` + `${ISO2}-HERO-VIDEO-01`
 * Exact 4-part Stage 4B target names bound 1-to-1 (Stage 4E mounts real media).
 */
export function HeroMediaSlots({
  country,
  imageAspect = '16/10',
  layout = 'pair',
}: {
  country: SovereignCountryProps['country']
  f?: CountryViewData
  imageAspect?: '16/10' | '3/2'
  layout?: 'pair' | 'stacked' | 'wide-lead'
}) {
  const portal = getCountryPortal(country.iso2)
  const hm = portal.heroMedia
  return (
    <div className={`sc-hero-slots is-${layout}`}>
      <MediaSlotPlaceholder
        slotId={hm.imageSlotId}
        kind="image"
        label={hm.imageTitle}
        meta={`Flagship 1080p plate · ${portal.capital}, ${portal.name}`}
        aspect={imageAspect}
        stamp="MAIN"
      />
      <MediaSlotPlaceholder
        slotId={hm.videoSlotId}
        kind="video"
        label={hm.videoTitle}
        meta={hm.videoMeta}
        aspect="16/10"
        stamp="LOOP"
      />
    </div>
  )
}

/**
 * ── SECTION 2: Foundational Root Cultures, Living Crafts & 3 Major Festivals ──
 * Texture Shift: Subtle woven artisan textile / handmade paper / craft grain
 */
export function Section2RootCultures({
  f,
  country,
  spec,
  texture,
  surfaceMode,
}: {
  f: CountryViewData
  country: SovereignCountryProps['country']
  spec: CountryLayoutSpec
  texture: SovereignCountryProps['texture']
  surfaceMode: SovereignCountryProps['surfaceMode']
}) {
  const portal = getCountryPortal(country.iso2)
  const formation = getCountrySkeletonFormation(spec)
  const content = buildCountrySkeletonContent(country)
  const heading = resolveSectionHeading(spec, 2, f)

  return (
    <section
      id="formation"
      data-section="2"
      data-chapter="formation"
      data-section-texture="artisan_weave"
      data-root-layout={formation.rootCultureLayout}
      className={`sc-section sc-sec-2 sc-tex-artisan-weave is-${formation.rootCultureLayout}`}
      aria-labelledby={`sec2-title-${country.iso2}`}
    >
      <SubtleTexture
        texture={texture}
        surfaceMode={surfaceMode}
        id={`sec2-tex-${country.iso2}`}
        intensity={0.55}
      />
      <div className="sc-inner sc-sec-inner">
        <div className="sc-sec-head">
          <div className="sc-sec-kicker-row">
            <span className="sc-section-num tabular-nums">02</span>
            <Layers size={13} className="sc-sec-icon" aria-hidden="true" />
            <span className="sc-kicker">{f.t('s2_kicker')}</span>
          </div>
          <KineticText as="h2" id={`sec2-title-${country.iso2}`} className="sc-section-title">
            {heading}
          </KineticText>
        </div>

        {/* 3 Foundational / Mother Cultural Lineages */}
        <div className={`sc-lineages-wrap is-${formation.rootCultureLayout}`} data-origin-lineages="true">
          <div className="sc-subhead-row">
            <span className="sc-kicker">{f.t('s2_origin_lineages')}</span>
          </div>

          <div className={`sc-lineages-grid is-${formation.rootCultureLayout}`}>
            {content.lineages.map((lin, idx) => (
              <article key={lin.index} className={`sc-lineage-card step-${idx + 1}`} data-prose-slot={`lineage-${idx + 1}`}>
                <span className="sc-lineage-idx tabular-nums">{lin.index}</span>
                <div className="sc-lineage-body">
                  <span className="sc-kicker">{lin.kicker}</span>
                  <h3 className="sc-lineage-title">{lin.title}</h3>
                  <KineticText as="p" className="sc-body-copy sc-muted" delay={idx * 0.05}>
                    {lin.detail}
                  </KineticText>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Living Craft & Script Showcase Panel */}
        <div className="sc-craft-panel" data-craft-panel="true">
          <div className="sc-craft-col">
            <span className="sc-kicker">{f.t('s2_living_craft')}</span>
            <strong className="sc-lead-line">{portal.livingCrafts.name}</strong>
            <KineticText as="p" className="sc-body-copy" splitLines>
              {portal.livingCrafts.summary}
            </KineticText>
          </div>
          <div className="sc-craft-col">
            <span className="sc-kicker">{f.t('s2_scripts_voice')}</span>
            <strong className="sc-lead-line">{portal.scripts}</strong>
            <p className="sc-body-copy sc-muted">{portal.languagesLabel}</p>
            <KineticText as="p" className="sc-body-copy" delay={0.08}>
              {portal.literaryVoice}
            </KineticText>
          </div>
        </div>

        {/* 3 Major National Festival Cards */}
        <div className="sc-festivals-wrap" data-festivals-grid="true">
          <div className="sc-subhead-row">
            <Calendar size={13} className="sc-sec-icon" aria-hidden="true" />
            <span className="sc-kicker">{f.t('s2_festivals_kicker')}</span>
          </div>
          <div className="sc-festivals-grid">
            {content.festivals.map((fest, idx) => (
              <article key={fest.index} className="sc-festival-card" data-festival-index={idx + 1}>
                <div className="sc-fest-top">
                  <span className="sc-fest-num tabular-nums">{fest.index}</span>
                  <span className="sc-fest-season">{fest.seasonTag}</span>
                </div>
                <h3 className="sc-fest-title">{fest.title}</h3>
                <KineticText as="p" className="sc-body-copy sc-muted" delay={idx * 0.04}>
                  {fest.detail}
                </KineticText>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

/**
 * ── SECTION 3: Top 5 Most-Visited Places (2026 Ranked #01 to #05) ──────────
 * Texture Shift: Airy scenic horizon gallery surface
 * Mounts `${ISO2}-VISITED-01` .. `${ISO2}-VISITED-05` with exact 4-part Stage 4B target labels
 */
export function Section3MostVisited({
  f,
  country,
  spec,
}: {
  f: CountryViewData
  country: SovereignCountryProps['country']
  spec: CountryLayoutSpec
}) {
  const formation = getCountrySkeletonFormation(spec)
  const content = buildCountrySkeletonContent(country)
  const heading = resolveSectionHeading(spec, 3, f)

  return (
    <section
      id="divisions"
      data-section="3"
      data-chapter="divisions"
      data-section-texture="horizon_gallery"
      data-visited-layout={formation.visitedLayout}
      className={`sc-section sc-sec-3 sc-tex-horizon-gallery is-${formation.visitedLayout}`}
      aria-labelledby={`sec3-title-${country.iso2}`}
    >
      <div className="sc-inner sc-sec-inner">
        <div className="sc-sec-head">
          <div className="sc-sec-kicker-row">
            <span className="sc-section-num tabular-nums">03</span>
            <Compass size={13} className="sc-sec-icon" aria-hidden="true" />
            <span className="sc-kicker">{f.t('s3_kicker')}</span>
          </div>
          <KineticText as="h2" id={`sec3-title-${country.iso2}`} className="sc-section-title">
            {heading}
          </KineticText>
          <p className="sc-sec-lead-note">{f.t('s3_subhead')}</p>
        </div>

        <div className={`sc-visited-grid is-${formation.visitedLayout}`} role="list">
          {content.visitedPlaces.map((place, idx) => (
            <article
              key={place.slotId}
              role="listitem"
              className={`sc-visited-card is-rank-${idx + 1}`}
              data-visited-rank={idx + 1}
            >
              <div className="sc-visited-media">
                <MediaSlotPlaceholder
                  slotId={place.slotId}
                  kind="image"
                  label={place.structuredLocation}
                  meta={`${place.regionBadge} · ${place.bestSeason}`}
                  aspect={idx === 0 && formation.visitedLayout === 'hero_plus_2x2' ? '16/10' : '3/2'}
                  stamp={place.rank}
                />
              </div>
              <div className="sc-visited-meta">
                <div className="sc-visited-badges">
                  <span className="sc-rank-badge tabular-nums">{place.rank}</span>
                  <span className="sc-region-badge">{place.regionBadge}</span>
                  <span className="sc-season-badge">{place.bestSeason}</span>
                </div>
                <h3 className="sc-visited-title" data-prose-slot={`visited-title-${idx + 1}`}>
                  {place.structuredLocation}
                </h3>
                <KineticText as="p" className="sc-body-copy sc-muted" delay={idx * 0.04}>
                  {place.insight}
                </KineticText>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

/**
 * ── SECTION 4: 5 Main Heritage & Historical Sites ─────────────────────────
 * Texture Shift: Carved stone / archival museum monograph surface
 * Mounts `${ISO2}-HERITAGE-01` .. `${ISO2}-HERITAGE-05` with exact 4-part Stage 4B target labels
 * Zero `"0 UNESCO"` counters!
 */
export function Section4HeritageSites({
  f,
  country,
  spec,
}: {
  f: CountryViewData
  country: SovereignCountryProps['country']
  spec: CountryLayoutSpec
}) {
  const portal = getCountryPortal(country.iso2)
  const formation = getCountrySkeletonFormation(spec)
  const content = buildCountrySkeletonContent(country)
  const heading = resolveSectionHeading(spec, 4, f)
  const hasUnesco = portal.unescoCount > 0

  return (
    <section
      id="rules"
      data-section="4"
      data-chapter="rules"
      data-section-texture="carved_stone"
      data-heritage-layout={formation.heritageLayout}
      className={`sc-section sc-sec-4 sc-tex-carved-stone is-${formation.heritageLayout}`}
      aria-labelledby={`sec4-title-${country.iso2}`}
    >
      <div className="sc-inner sc-sec-inner">
        <div className="sc-sec-head sc-sec-head-split">
          <div>
            <div className="sc-sec-kicker-row">
              <span className="sc-section-num tabular-nums">04</span>
              <span className="sc-kicker">{f.t('s4_kicker')}</span>
            </div>
            <KineticText as="h2" id={`sec4-title-${country.iso2}`} className="sc-section-title">
              {heading}
            </KineticText>
          </div>
          {hasUnesco ? (
            <div className="sc-unesco-summary-pill tabular-nums" data-unesco-pill="true">
              {f.t('s4_unesco_pill')} · {portal.unescoCount}
            </div>
          ) : (
            <div className="sc-unesco-summary-pill is-national" data-national-heritage-pill="true">
              {f.t('s4_national_monograph')}
            </div>
          )}
        </div>

        <div className={`sc-heritage-grid is-${formation.heritageLayout}`} role="list">
          {content.heritageSites.map((site, idx) => (
            <article
              key={site.slotId}
              role="listitem"
              className={`sc-heritage-card is-plate-${idx + 1}`}
              data-heritage-index={idx + 1}
            >
              <div className="sc-heritage-media">
                <MediaSlotPlaceholder
                  slotId={site.slotId}
                  kind="image"
                  label={site.structuredLocation}
                  meta={site.eraLabel}
                  aspect="16/10"
                  stamp={site.roman}
                />
              </div>
              <div className="sc-heritage-meta">
                <div className="sc-heritage-top">
                  <span className="sc-roman-num tabular-nums">{site.roman}</span>
                  <span className="sc-era-tag" data-prose-slot={`heritage-era-${idx + 1}`}>
                    {site.eraLabel}
                  </span>
                  {site.showUnescoPill && (
                    <span className="sc-unesco-inline-pill">{f.t('s4_unesco_pill')}</span>
                  )}
                </div>
                <h3 className="sc-heritage-title" data-prose-slot={`heritage-title-${idx + 1}`}>
                  {site.structuredLocation}
                </h3>
                <KineticText as="p" className="sc-body-copy sc-muted" delay={idx * 0.04}>
                  {site.significance}
                </KineticText>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

/**
 * ── SECTION 5: Conclusion, Official Portals & Enduring Cultural Spirit ────
 * Texture Shift: Serene twilight horizon colophon
 * Renders clickable official authority links (ZERO Wikipedia!) + Neighboring Asian Portals strip
 */
export function Section5Conclusion({
  f,
  country,
  spec,
}: {
  f: CountryViewData
  country: SovereignCountryProps['country']
  spec: CountryLayoutSpec
}) {
  const portal = getCountryPortal(country.iso2)
  const formation = getCountrySkeletonFormation(spec)
  const content = buildCountrySkeletonContent(country)
  const triggerWipe = useAtlasStore((s) => s.triggerWipe)
  const primaryOfficial = portal.officialSources[0]

  return (
    <section
      id="conclusion"
      data-section="5"
      data-chapter="conclusion"
      data-section-texture="twilight_colophon"
      data-conclusion-layout={formation.conclusionLayout}
      className={`sc-section sc-sec-5 sc-tex-twilight-colophon is-${formation.conclusionLayout}`}
      aria-label={`${f.loc.name} conclusion and neighboring Asian portals`}
    >
      <div className="sc-inner sc-sec-inner">
        <div className={`sc-conclusion-band is-${formation.conclusionLayout}`}>
          <div className="sc-conclusion-copy">
            <div className="sc-sec-kicker-row">
              <span className="sc-section-num tabular-nums">05</span>
              <span className="sc-kicker">{f.t('s5_kicker')}</span>
            </div>
            <KineticText as="h2" className="sc-conclusion-quote" splitLines>
              {portal.conclusion.quote}
            </KineticText>
            <KineticText as="p" className="sc-body-copy sc-muted" delay={0.08}>
              {portal.conclusion.reflection}
            </KineticText>
            <OfficialSourceBadges
              sources={portal.officialSources}
              label={f.t('s5_official_portals')}
            />
          </div>

          <div className="sc-colophon-card">
            <div className="sc-colophon-row">
              <span className="sc-kicker">{f.t('s5_capital_label')}</span>
              <strong>{f.loc.capital}</strong>
            </div>
            <div className="sc-colophon-row">
              <span className="sc-kicker">{f.t('s5_craft_label')}</span>
              <strong>{portal.livingCrafts.name}</strong>
            </div>
            <div className="sc-colophon-row">
              <span className="sc-kicker">{f.t('s5_slots_label')}</span>
              <strong className="tabular-nums">13 / 13</strong>
            </div>
            {primaryOfficial && (
              <a
                href={primaryOfficial.url}
                target="_blank"
                rel="noopener noreferrer"
                className="fm-portal-btn sc-colophon-link"
                data-primary-official-link="true"
              >
                {f.t('official_portal_btn')} <ExternalLink size={13} aria-hidden="true" />
              </a>
            )}
          </div>
        </div>

        {/* Neighboring Asian Portals Strip (pure typographic architectural cards — ZERO monument photos or SVG maps!) */}
        <div className="sc-neighbors-wrap" aria-label={f.t('s5_neighbors_title')}>
          <div className="sc-neighbors-head">
            <div>
              <span className="sc-kicker">{f.t('across_5_subregions')}</span>
              <h3 className="sc-neighbors-title">{f.t('s5_neighbors_title')}</h3>
            </div>
            <Link to="/#directory" className="sc-inline-link">
              {f.t('all_48_states')} <ArrowRight size={13} aria-hidden="true" />
            </Link>
          </div>

          <div className="sc-neighbors-grid">
            {content.neighborPortals.map((nc, idx) => {
              const nArt = getCountryArt(nc)
              const nRealm = REALM_BY_SUBREGION[nc.subregion]
              const nLoc = f.tCountry ? f.tCountry(nc) : { name: nc.name, capital: nc.capital }
              return (
                <Link
                  key={nc.iso2}
                  to={`/country/${nc.iso2}`}
                  className="sc-neighbor-card"
                  style={{ '--nb-accent': nRealm.color } as React.CSSProperties}
                  onClick={() => {
                    triggerWipe(nArt.wipeStyle, nArt.accentLight, nArt.secondaryHex, nLoc.name)
                    playCurtainWhoosh()
                  }}
                >
                  <div className="sc-nb-accent-bar" aria-hidden="true" />
                  <div className="sc-nb-top">
                    <span className="sc-nb-idx tabular-nums">0{idx + 1}</span>
                    <span className="sc-nb-iso tabular-nums">{nc.iso2}</span>
                  </div>
                  <div className="sc-nb-name">{nLoc.name}</div>
                  <div className="sc-nb-native notranslate" translate="no">
                    {nc.native_name}
                  </div>
                  <div className="sc-nb-foot">
                    <span>{f.formatSubregion(nc.subregion)}</span>
                    <ArrowRight size={12} aria-hidden="true" />
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
