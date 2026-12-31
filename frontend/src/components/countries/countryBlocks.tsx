import { ExternalLink } from 'lucide-react'
import { CountryLanguageBar } from '../CountryLanguageBar'
import { CulturalTextureLayer } from '../CulturalTextureLayer'
import { StyledTerritoryMap } from '../instruments/CartographyStyles'
import { KineticText } from '../KineticText'
import { getCountryCulture } from '../../data/countryCulture48'
import { REALM_BY_SUBREGION } from '../../data/heritageRealms'
import {
  FormationLightboxModal,
  ReplayPortalButton,
  useFormationData,
  type FormationProps,
} from '../formations/formationShared'
import type { CountryLayoutSpec } from './countrySpecs48'
import type { MediaVaultAsset } from '../../types/electiq'

export interface SovereignCountryProps extends FormationProps {
  spec: CountryLayoutSpec
}

export type CountryViewData = ReturnType<typeof useFormationData>

/**
 * Resolve bespoke heading text: use each country's unique authored cultural heading in English,
 * and clean localized section labels in the 69 non-English locales.
 */
export function resolveHeading(
  spec: CountryLayoutSpec,
  key: 'charter' | 'territory' | 'franchise' | 'gallery',
  f: CountryViewData
): string {
  if (f.locale === 'en') return spec.headings[key]
  if (key === 'charter') return f.t('field_elections_conducted')
  if (key === 'territory') return f.t('field_admin_territory')
  if (key === 'franchise') return f.t('act04_title')
  return f.t('archival_plates_title')
}

export function getTrueChamberTitle(iso2: string): string {
  return getCountryCulture(iso2).wonderName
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
        <img src={f.flagUrl} alt={`Flag of ${f.loc.name}`} className="sc-flag-img" />
        <span className="legend-dot" style={{ width: 7, height: 7, background: realm.color, borderRadius: '50%', flexShrink: 0 }} />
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
    </div>
  )
}

/**
 * Replaces legislative seat diagrams with concise, kinetic Cultural & Tourism Highlights!
 * Zero parliamentary seat counts, zero SVGs, lining tabular numerals enforced!
 */
export function ChamberAndThresholds({
  country,
  spec,
}: {
  f: CountryViewData
  country: SovereignCountryProps['country']
  spec: CountryLayoutSpec
  showTitle?: boolean
}) {
  const cult = getCountryCulture(country.iso2)
  const realm = REALM_BY_SUBREGION[country.subregion]
  return (
    <div
      className={`ci-root ci-ed-root is-${spec.chamberVariant}`}
      data-heritage-highlights="true"
      data-zero-svg-charts="true"
      data-lining-nums="true"
    >
      <div className="ci-ed-headline">
        <span
          className="ci-ed-num ci-ed-hero-num is-accent tabular-nums"
          aria-label={cult.unescoCount > 0 ? `${cult.unescoCount} UNESCO Sites` : `${cult.highlights.length} Signature Heritage Highlights`}
        >
          {cult.unescoCount > 0 ? cult.unescoCount : cult.highlights.length}
        </span>
        <div className="ci-ed-title-stack">
          <h3 className="ci-ed-chamber-name">
            {cult.unescoCount > 0 ? 'UNESCO World Heritage Sites' : 'Signature Heritage Highlights'}
          </h3>
          <span className="ci-ed-chamber-sub">{realm.title}</span>
        </div>
      </div>

      <KineticText as="p" className="ci-ed-prose" splitLines delay={0.06}>
        {cult.regionsSummary}
      </KineticText>

      <div className="ci-ed-ledger">
        <div className="ci-ed-ledger-cell">
          <span className="ci-ed-ledger-kicker">Best Season</span>
          <strong className="ci-ed-ledger-val" style={{ fontSize: '1.15rem' }}>{cult.bestSeason}</strong>
          <span className="ci-ed-ledger-note">Ideal travel window</span>
        </div>
        <div className="ci-ed-ledger-cell">
          <span className="ci-ed-ledger-kicker">Signature Festival</span>
          <strong className="ci-ed-ledger-val is-secondary" style={{ fontSize: '1.15rem' }}>{cult.festival}</strong>
          <span className="ci-ed-ledger-note">Annual tradition</span>
        </div>
        <div className="ci-ed-ledger-cell">
          <span className="ci-ed-ledger-kicker">Writing System</span>
          <strong className="ci-ed-ledger-val" style={{ fontSize: '1.15rem' }}>{cult.scripts}</strong>
          <span className="ci-ed-ledger-note">{cult.languagesLabel}</span>
        </div>
      </div>
    </div>
  )
}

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
    <div className="sc-map-frame">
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

export function CharterBlock({
  f,
  country,
  spec,
}: {
  f: CountryViewData
  country: SovereignCountryProps['country']
  spec: CountryLayoutSpec
}) {
  const cult = getCountryCulture(country.iso2)
  const heading = resolveHeading(spec, 'charter', f)
  const v = spec.charterVariant

  // Concise Swiss / numbered heritage table
  if (v === 'swiss_table_01_04' || v === 'swiss_table_01_03' || v === 'numbered_statutory_idx') {
    const rows = [
      { num: '01', kicker: 'Iconic Wonder', title: cult.wonderName, body: cult.wonderSummary },
      { num: '02', kicker: 'Traditional Craft', title: cult.craftName, body: cult.craftSummary },
      { num: '03', kicker: 'Scripts & Languages', title: cult.scripts, body: `${cult.languagesLabel} — ${cult.culturalSpirit}` },
      { num: '04', kicker: 'Festival & Season', title: cult.festival, body: `Recommended visiting season: ${cult.bestSeason}.` },
    ]
    const activeRows = v === 'swiss_table_01_03' ? rows.slice(0, 3) : rows
    return (
      <section id="formation" data-chapter="formation" className={`sc-section sc-charter is-${v}`}>
        <KineticText as="h2" className="sc-section-title">{heading}</KineticText>
        <div className="sc-table-rows">
          {activeRows.map((r) => (
            <div key={r.num} className="sc-table-row">
              <span className="sc-row-num tabular-nums">{r.num}</span>
              <span className="sc-row-kicker">{r.kicker}</span>
              <div className="sc-row-content">
                <strong className="sc-lead-line">{r.title}</strong>
                <KineticText as="p" className="sc-body-copy">{r.body}</KineticText>
              </div>
            </div>
          ))}
        </div>
      </section>
    )
  }

  // Concise 3-column cultural strip / broadsheet
  if (
    v === 'gazette_vertical_rules' ||
    v === 'iznik_3col_paper' ||
    v === 'coastal_3col' ||
    v === 'nomad_3col_strip' ||
    v === 'tais_3col_strip' ||
    v === 'frankincense_3card' ||
    v === 'ribbon_3_tile' ||
    v === 'xuan_tabular_ledger'
  ) {
    return (
      <section id="formation" data-chapter="formation" className={`sc-section sc-charter is-${v}`}>
        <KineticText as="h2" className="sc-section-title">{heading}</KineticText>
        <div className="sc-charter-3col">
          <article className="sc-charter-col">
            <span className="sc-kicker">Iconic Wonder · {cult.wonderEra}</span>
            <strong className="sc-lead-line">{cult.wonderName}</strong>
            <KineticText as="p" className="sc-body-copy">{cult.wonderSummary}</KineticText>
          </article>
          <article className="sc-charter-col">
            <span className="sc-kicker">Living Craft Tradition</span>
            <strong className="sc-lead-line">{cult.craftName}</strong>
            <KineticText as="p" className="sc-body-copy" delay={0.06}>{cult.craftSummary}</KineticText>
          </article>
          <article className="sc-charter-col">
            <span className="sc-kicker">Script &amp; Cultural Spirit</span>
            <strong className="sc-lead-line">{cult.scripts}</strong>
            <KineticText as="p" className="sc-body-copy" delay={0.12}>{cult.culturalSpirit}</KineticText>
          </article>
        </div>
      </section>
    )
  }

  // Single-column essay / carved decree / centered monument
  if (
    v === 'essay_64ch' ||
    v === 'carved_decree_single' ||
    v === 'centered_essay' ||
    v === 'monolith_single_col' ||
    v === 'golden_rule_center' ||
    v === 'marble_axial_center' ||
    v === 'royal_decree_banner'
  ) {
    const centered = v !== 'essay_64ch' && v !== 'carved_decree_single'
    return (
      <section id="formation" data-chapter="formation" className={`sc-section sc-charter is-${v} ${centered ? 'is-centered' : ''}`}>
        <div className="sc-essay-col">
          <KineticText as="h2" className="sc-section-title">{heading}</KineticText>
          <span className="sc-kicker">{cult.wonderEra} · {cult.wonderName}</span>
          <KineticText as="p" className="sc-body-copy" splitLines>{cult.wonderSummary}</KineticText>
          <span className="sc-kicker sc-mt">Signature Craft — {cult.craftName}</span>
          <KineticText as="p" className="sc-body-copy" delay={0.08}>{cult.craftSummary}</KineticText>
          <p className="sc-body-copy sc-muted">
            <strong>{cult.scripts}</strong> ({cult.languagesLabel}) · {cult.culturalSpirit}
          </p>
        </div>
      </section>
    )
  }

  // Concise 2-column split (Wonder & Craft)
  return (
    <section id="formation" data-chapter="formation" className={`sc-section sc-charter is-${v}`}>
      <KineticText as="h2" className="sc-section-title">{heading}</KineticText>
      <div className="sc-charter-split">
        <div className="sc-charter-primary">
          <span className="sc-kicker">Chapter I · Iconic Wonder ({cult.wonderEra})</span>
          <strong className="sc-lead-line">{cult.wonderName}</strong>
          <KineticText as="p" className="sc-body-copy" splitLines>{cult.wonderSummary}</KineticText>
        </div>
        <div className="sc-charter-secondary">
          <span className="sc-kicker">Chapter II · Living Craft &amp; Script</span>
          <strong className="sc-lead-line">{cult.craftName}</strong>
          <KineticText as="p" className="sc-body-copy" delay={0.06}>{cult.craftSummary}</KineticText>
          <p className="sc-body-copy sc-muted">
            <strong>{cult.scripts}</strong> · {cult.languagesLabel}
          </p>
        </div>
      </div>
    </section>
  )
}

export function TerritoryBlock({
  f,
  country,
  spec,
}: {
  f: CountryViewData
  country: SovereignCountryProps['country']
  spec: CountryLayoutSpec
}) {
  const heading = resolveHeading(spec, 'territory', f)
  const v = spec.territoryVariant
  const mapFirst =
    v === 'sticky_left_map' ||
    v === 'map_left_500_right' ||
    v === 'left_fixed_plate_map' ||
    v === 'glacier_sticky_left' ||
    v === 'panorama_top_map' ||
    v === 'top_wide_peninsula_map'
  const stackedCenter =
    v === 'centered_circular_atoll' ||
    v === 'marble_axial_seats' ||
    v === 'monolith_center_seats' ||
    v === 'pagoda_fade_center' ||
    v === 'panorama_top_map' ||
    v === 'top_wide_peninsula_map' ||
    v === 'coastal_concentric_map'

  return (
    <section id="divisions" data-chapter="divisions" className={`sc-section sc-territory is-${v} ${stackedCenter ? 'is-stacked-center' : ''}`}>
      <KineticText as="h2" className="sc-section-title">{heading}</KineticText>
      <div className={`sc-territory-grid ${stackedCenter ? 'is-stacked' : mapFirst ? 'is-map-first' : 'is-prose-first'}`}>
        {mapFirst || stackedCenter ? (
          <>
            <MapBlock f={f} country={country} spec={spec} />
            <div className="sc-territory-prose">
              <ChamberAndThresholds f={f} country={country} spec={spec} />
            </div>
          </>
        ) : (
          <>
            <div className="sc-territory-prose">
              <ChamberAndThresholds f={f} country={country} spec={spec} />
            </div>
            <MapBlock f={f} country={country} spec={spec} />
          </>
        )}
      </div>
    </section>
  )
}

export function FranchiseBlock({
  f,
  country,
  spec,
}: {
  f: CountryViewData
  country: SovereignCountryProps['country']
  spec: CountryLayoutSpec
}) {
  const cult = getCountryCulture(country.iso2)
  const heading = resolveHeading(spec, 'franchise', f)
  const v = spec.franchiseVariant

  return (
    <section id="rules" data-chapter="rules" className={`sc-section sc-franchise is-${v}`}>
      <KineticText as="h2" className="sc-section-title">{heading}</KineticText>
      <div className={`sc-franchise-layout is-${v}`} role="list">
        {cult.highlights.map((hl, idx) => (
          <article key={hl.title} role="listitem" className={`sc-fr-item step-${idx + 1}`}>
            <span className="sc-fr-index tabular-nums">{String(idx + 1).padStart(2, '0')}</span>
            <div className="sc-fr-body">
              <span className="sc-kicker">{hl.kicker}</span>
              <h3 className="sc-fr-title">{hl.title}</h3>
              <KineticText as="p" className="sc-body-copy sc-muted" delay={idx * 0.04}>
                {hl.detail}
              </KineticText>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

export function GalleryBlock({
  f,
  country,
  spec,
}: {
  f: CountryViewData
  country: SovereignCountryProps['country']
  spec: CountryLayoutSpec
}) {
  const heading = resolveHeading(spec, 'gallery', f)
  const v = spec.galleryVariant

  // Present ALL 5 verified 1080p cultural & tourism photographs cleanly with Lightbox!
  const allPlates: MediaVaultAsset[] = [
    ...(country.specialty?.photo_url
      ? [{
          id: `${country.iso2.toLowerCase()}-hero-wonder`,
          role: 'cultural_monument' as const,
          title: country.specialty.title,
          url: country.specialty.photo_url,
          width: country.specialty.width ?? 1920,
          height: country.specialty.height ?? 1280,
          author: country.specialty.author,
          license: country.specialty.license,
          commons_page: country.specialty.commons_page_url || '',
        }]
      : []),
    {
      id: `${country.iso2.toLowerCase()}-heritage-landmark`,
      role: 'civic_seat' as const,
      title: country.images.landmark.label ?? country.capital,
      url: country.images.landmark.url,
      width: country.images.landmark.width ?? 1920,
      height: country.images.landmark.height ?? 1280,
      author: country.images.landmark.photographer_or_author || 'Wikimedia Commons',
      license: country.images.landmark.license,
      commons_page: country.images.landmark.commons_page_url || '',
    },
    ...f.vault,
  ]

  const roleLabel = (idx: number) => {
    if (idx === 0) return 'Iconic Wonder'
    if (idx === 1) return 'Heritage Landmark'
    return 'Cultural Plate'
  }

  return (
    <section className={`sc-section sc-gallery is-${v}`} aria-label={heading}>
      <KineticText as="h2" className="sc-section-title">{heading}</KineticText>
      <div className={`sc-vault-grid is-${v}`} role="list">
        {allPlates.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            role="listitem"
            className={`sc-vault-card mv-card plate-${idx + 1}`}
            onClick={() => f.setLightboxIdx(idx)}
            aria-label={`Inspect ${item.title} (${roleLabel(idx)})`}
          >
            <div className="sc-vault-media mv-thumb-wrap">
              <img src={item.url} alt={item.title} className="sc-vault-img" loading="lazy" decoding="async" />
              <span className="mv-role-tag">{roleLabel(idx)}</span>
            </div>
            <div className="sc-vault-meta">
              <span className="sc-vault-num tabular-nums">{String(idx + 1).padStart(2, '0')}</span>
              <div className="sc-vault-title">{item.title}</div>
              <div className="sc-vault-credit">{item.author} · {item.license}</div>
            </div>
          </button>
        ))}
      </div>
      <FormationLightboxModal vault={allPlates} activeIdx={f.lightboxIdx} setActiveIdx={f.setLightboxIdx} />
    </section>
  )
}

export function SourcesBlock({
  f,
  country,
}: {
  f: CountryViewData
  country: SovereignCountryProps['country']
  ipuSnapshotDate?: string | null
}) {
  const cult = getCountryCulture(country.iso2)
  return (
    <div className="sc-sources-wrap">
      <div className="fm-portal-strip">
        <div>
          <div className="fm-kicker">{f.t('official_authority')}</div>
          <div className="fm-portal-name">{f.loc.name} — {cult.wonderName}</div>
        </div>
        <a
          href={`https://en.wikipedia.org/wiki/${encodeURIComponent(country.name.replace(/ /g, '_'))}`}
          target="_blank"
          rel="noopener noreferrer"
          className="fm-portal-btn"
        >
          {f.t('official_portal_btn')} <ExternalLink size={13} aria-hidden="true" />
        </a>
      </div>
      <p className="fm-verified-note">
        All photography sourced fresh from Wikimedia Commons under open Creative Commons licenses (CREDITS.md).
      </p>
    </div>
  )
}

export function SubtleTexture({
  texture,
  surfaceMode,
  id,
}: {
  texture: SovereignCountryProps['texture']
  surfaceMode: SovereignCountryProps['surfaceMode']
  id: string
}) {
  return <CulturalTextureLayer texture={texture} mode={surfaceMode} instanceId={id} intensity={0.42} />
}
