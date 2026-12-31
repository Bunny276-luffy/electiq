import { Link } from 'react-router-dom'
import { ArrowRight, ExternalLink, Compass, Calendar, Layers } from 'lucide-react'
import { CountryLanguageBar } from '../CountryLanguageBar'
import { CulturalTextureLayer } from '../CulturalTextureLayer'
import { StyledTerritoryMap } from '../instruments/CartographyStyles'
import { KineticText } from '../KineticText'
import { MediaSlotPlaceholder } from '../MediaSlotPlaceholder'
import { getCountryCulture } from '../../data/countryCulture48'
import { formatDurationLabel, getCountryAudioMeta } from '../../data/countryAudioMeta'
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
  if (section === 2) return f.t('field_elections_conducted')
  if (section === 3) return f.t('field_admin_territory')
  if (section === 4) return f.t('archival_plates_title')
  return f.t('continue_atlas')
}

export function getTrueChamberTitle(iso2: string): string {
  return getCountryCulture(iso2).wonderName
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
 * Deterministic Section 1 Country Audio Slot (`${ISO2}-AUDIO-01`).
 * Displays metadata label only — zero `<audio>` playback mounted in Stage 4C.
 */
export function CountryAudioSlot({
  country,
}: {
  country: SovereignCountryProps['country']
}) {
  const audioMeta = getCountryAudioMeta(country.iso2)
  const iso = country.iso2.toUpperCase()
  return (
    <MediaSlotPlaceholder
      slotId={`${iso}-AUDIO-01`}
      kind="audio"
      label={audioMeta.title}
      meta={`${audioMeta.instrument} · ${formatDurationLabel(audioMeta.durationSec)} ambient slot`}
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
  const cult = getCountryCulture(country.iso2)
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
          {realm.short} · {f.loc.capital} · {cult.bestSeason}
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
        {cult.tagline}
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
  const cult = getCountryCulture(country.iso2)
  return (
    <div className="sc-map-frame" data-country-outline-map="true" data-map-section="1">
      <div className="sc-map-label-row">
        <span className="sc-kicker">Sovereign Outline · Capital Pinpoint</span>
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
        {f.loc.capital} · {cult.languagesLabel}
      </p>
    </div>
  )
}

/**
 * Compact Capital City Spotlight & Overview structural text slots inside Section 1.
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
  const cult = getCountryCulture(country.iso2)
  const realm = REALM_BY_SUBREGION[country.subregion]
  const hasUnesco = cult.unescoCount > 0

  return (
    <div
      className={`ci-root ci-ed-root sc-capital-panel is-${spec.chamberVariant}`}
      data-heritage-highlights="true"
      data-zero-svg-charts="true"
      data-lining-nums="true"
    >
      <div className="sc-cap-head">
        <span className="sc-kicker">Capital Spotlight &amp; Overview</span>
        <div className="sc-cap-title-row">
          <strong className="sc-cap-city">{f.loc.capital}</strong>
          <span className="sc-cap-realm">{realm.title}</span>
        </div>
      </div>

      <KineticText as="p" className="ci-ed-prose sc-overview-prose" splitLines delay={0.05}>
        {cult.regionsSummary}
      </KineticText>

      <div className="ci-ed-ledger sc-cap-ledger">
        <div className="ci-ed-ledger-cell">
          <span className="ci-ed-ledger-kicker">Best Season</span>
          <strong className="ci-ed-ledger-val sc-cap-val">{cult.bestSeason}</strong>
          <span className="ci-ed-ledger-note">Ideal travel window</span>
        </div>
        <div className="ci-ed-ledger-cell">
          <span className="ci-ed-ledger-kicker">Writing System</span>
          <strong className="ci-ed-ledger-val sc-cap-val">{cult.scripts}</strong>
          <span className="ci-ed-ledger-note">{cult.languagesLabel}</span>
        </div>
        <div className="ci-ed-ledger-cell">
          <span className="ci-ed-ledger-kicker">
            {hasUnesco ? 'UNESCO World Heritage' : 'Heritage Focus'}
          </span>
          <strong className="ci-ed-ledger-val is-secondary sc-cap-val tabular-nums">
            {hasUnesco ? `${cult.unescoCount} Listed` : 'National Sites'}
          </strong>
          <span className="ci-ed-ledger-note">
            {hasUnesco ? 'Cultural & natural sites' : 'Signature landmarks'}
          </span>
        </div>
      </div>
    </div>
  )
}

/**
 * Hero Stage Media Pair: `${ISO2}-HERO-IMAGE-01` + `${ISO2}-HERO-VIDEO-01`
 * (Both locked at 16:10 or 3:2 aspect ratios inside Section 1!)
 */
export function HeroMediaSlots({
  country,
  f,
  imageAspect = '16/10',
  layout = 'pair',
}: {
  country: SovereignCountryProps['country']
  f: CountryViewData
  imageAspect?: '16/10' | '3/2'
  layout?: 'pair' | 'stacked' | 'wide-lead'
}) {
  const cult = getCountryCulture(country.iso2)
  const iso = country.iso2.toUpperCase()
  return (
    <div className={`sc-hero-slots is-${layout}`}>
      <MediaSlotPlaceholder
        slotId={`${iso}-HERO-IMAGE-01`}
        kind="image"
        label={cult.wonderName}
        meta={`Primary landmark plate · ${f.loc.capital}, ${f.loc.name}`}
        aspect={imageAspect}
        stamp="MAIN"
      />
      <MediaSlotPlaceholder
        slotId={`${iso}-HERO-VIDEO-01`}
        kind="video"
        label={`${f.loc.name} Ambient Horizon`}
        meta={`Architectural motion plate · ${cult.bestSeason}`}
        aspect="16/10"
        stamp="LOOP"
      />
    </div>
  )
}

/**
 * ── SECTION 2: Foundational Root Cultures, Diversity & 3 Major Festivals ──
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
  const cult = getCountryCulture(country.iso2)
  const formation = getCountrySkeletonFormation(spec)
  const content = buildCountrySkeletonContent(country, cult, f.loc.name, f.loc.capital)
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
            <span className="sc-kicker">Foundational Root Cultures · Living Crafts · Festivals</span>
          </div>
          <KineticText as="h2" className="sc-section-title">
            {heading}
          </KineticText>
        </div>

        {/* Origin & Mother Cultural Lineages */}
        <div className={`sc-lineages-wrap is-${formation.rootCultureLayout}`} data-origin-lineages="true">
          <div className="sc-subhead-row">
            <span className="sc-kicker">Origin &amp; Mother Cultural Lineages</span>
            <span className="sc-stage-pill">STAGE 4D PROSE SLOT</span>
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
            <span className="sc-kicker">Living Craft Tradition</span>
            <strong className="sc-lead-line">{cult.craftName}</strong>
            <KineticText as="p" className="sc-body-copy" splitLines>
              {cult.craftSummary}
            </KineticText>
          </div>
          <div className="sc-craft-col">
            <span className="sc-kicker">Scripts &amp; Literary Voice</span>
            <strong className="sc-lead-line">{cult.scripts}</strong>
            <p className="sc-body-copy sc-muted">{cult.languagesLabel}</p>
            <KineticText as="p" className="sc-body-copy" delay={0.08}>
              {cult.culturalSpirit}
            </KineticText>
          </div>
        </div>

        {/* 3 Major National Festival Structural Cards */}
        <div className="sc-festivals-wrap" data-festivals-grid="true">
          <div className="sc-subhead-row">
            <Calendar size={13} className="sc-sec-icon" aria-hidden="true" />
            <span className="sc-kicker">3 Major National Festivals &amp; Seasonal Gatherings</span>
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
 * Mounts `${ISO2}-VISITED-01` .. `${ISO2}-VISITED-05`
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
  const cult = getCountryCulture(country.iso2)
  const formation = getCountrySkeletonFormation(spec)
  const content = buildCountrySkeletonContent(country, cult, f.loc.name, f.loc.capital)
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
            <span className="sc-kicker">Top 5 Most-Visited Places · 2026 Ranked #01–#05</span>
          </div>
          <KineticText as="h2" className="sc-section-title">
            {heading}
          </KineticText>
          <p className="sc-sec-lead-note">
            Composition: <strong className="sc-mono-inline">{formation.visitedLayout.replace(/_/g, ' ')}</strong> · Ranked architectural gallery awaiting Stage 4D prose &amp; Stage 4E photography.
          </p>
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
                  label={place.placeTitle}
                  meta={place.regionBadge}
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
 * Mounts `${ISO2}-HERITAGE-01` .. `${ISO2}-HERITAGE-05`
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
  const cult = getCountryCulture(country.iso2)
  const formation = getCountrySkeletonFormation(spec)
  const content = buildCountrySkeletonContent(country, cult, f.loc.name, f.loc.capital)
  const heading = resolveSectionHeading(spec, 4, f)
  const hasUnesco = cult.unescoCount > 0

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
              <span className="sc-kicker">5 Main Heritage &amp; Historical Sites</span>
            </div>
            <KineticText as="h2" className="sc-section-title">
              {heading}
            </KineticText>
          </div>
          {hasUnesco ? (
            <div className="sc-unesco-summary-pill tabular-nums" data-unesco-pill="true">
              UNESCO Listed · {cult.unescoCount}
            </div>
          ) : (
            <div className="sc-unesco-summary-pill is-national" data-national-heritage-pill="true">
              National Heritage Monograph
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
                  label={site.siteTitle}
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
                    <span className="sc-unesco-inline-pill">UNESCO</span>
                  )}
                </div>
                <h3 className="sc-heritage-title" data-prose-slot={`heritage-title-${idx + 1}`}>
                  {site.siteTitle}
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
 * ── SECTION 5: Conclusion & Enduring Cultural Spirit ──────────────────────
 * Texture Shift: Serene twilight horizon colophon
 * Includes smooth "Explore Neighboring Asian Portals" strip (zero monument photos, zero SVG maps!)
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
  const cult = getCountryCulture(country.iso2)
  const formation = getCountrySkeletonFormation(spec)
  const content = buildCountrySkeletonContent(country, cult, f.loc.name, f.loc.capital)
  const triggerWipe = useAtlasStore((s) => s.triggerWipe)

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
              <span className="sc-kicker">Conclusion &amp; Enduring Cultural Spirit</span>
            </div>
            <KineticText as="h2" className="sc-conclusion-quote" splitLines>
              {cult.culturalSpirit}
            </KineticText>
            <KineticText as="p" className="sc-body-copy sc-muted" delay={0.1}>
              {`${f.loc.name} (${country.native_name}) — ${cult.tagline}. Structural skeleton verified for Stage 4D official prose and Stage 4E media mounting.`}
            </KineticText>
          </div>

          <div className="sc-colophon-card">
            <div className="sc-colophon-row">
              <span className="sc-kicker">Capital</span>
              <strong>{f.loc.capital}</strong>
            </div>
            <div className="sc-colophon-row">
              <span className="sc-kicker">Living Craft</span>
              <strong>{cult.craftName}</strong>
            </div>
            <div className="sc-colophon-row">
              <span className="sc-kicker">Skeleton Slots</span>
              <strong className="tabular-nums">13 Verified</strong>
            </div>
            <a
              href={`https://en.wikipedia.org/wiki/${encodeURIComponent(country.name.replace(/ /g, '_'))}`}
              target="_blank"
              rel="noopener noreferrer"
              className="fm-portal-btn sc-colophon-link"
            >
              {f.t('official_portal_btn')} <ExternalLink size={13} aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Neighboring Asian Portals Strip (pure typographic architectural cards — ZERO monument photos or SVG maps!) */}
        <div className="sc-neighbors-wrap" aria-label="Explore Neighboring Asian Portals">
          <div className="sc-neighbors-head">
            <div>
              <span className="sc-kicker">{f.t('across_5_subregions')}</span>
              <h3 className="sc-neighbors-title">Explore Neighboring Asian Portals</h3>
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
                    <span>{nRealm.short}</span>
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
