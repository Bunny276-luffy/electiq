export type FormationId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9

export type FormationComponentName =
  | 'AxialColonnadeLayout'
  | 'EastAsianScrollShojiLayout'
  | 'CeremonialArchDiwanLayout'
  | 'SteppeHorizonReformLayout'
  | 'SwissCivicCatalogueLayout'
  | 'TerracedSanctuaryCascadeLayout'
  | 'PersianIwanChronicleLayout'
  | 'ArtisanDiptychCourtyardLayout'
  | 'NabataeanColonnadeLayout'

export type HeroFrameVariant =
  | 'full_arch'
  | 'champagne_trim'
  | 'corner_notched'
  | 'double_rule'
  | 'soft_bevel'
  | 'monolith_flush'

export type AccentRuleStyle =
  | 'hairline_solid'
  | 'double_brass'
  | 'dashed_meridian'
  | 'stepped_bar'
  | 'tapered_glow'
  | 'dotted_weave'

export type GalleryArrangement =
  | 'horizontal_sheet'
  | 'asymmetric_pair'
  | 'arched_trio'
  | 'panoramic_strip'
  | 'numbered_index'
  | 'courtyard_mosaic'

export interface CountryPageBlueprint {
  iso2: string
  formationId: FormationId
  formationComponent: FormationComponentName
  formationLabel: string
  heroFrameVariant: HeroFrameVariant
  accentRuleStyle: AccentRuleStyle
  galleryArrangement: GalleryArrangement
  /** Unique composite key across all 48 sovereign Asian states */
  signature: string
}

const FORMATION_COMPONENTS: Record<FormationId, { name: FormationComponentName; label: string }> = {
  1: { name: 'AxialColonnadeLayout', label: 'Axial Colonnade Editorial' },
  2: { name: 'EastAsianScrollShojiLayout', label: 'Shoji Scroll & Vertical Spine' },
  3: { name: 'CeremonialArchDiwanLayout', label: 'Najdi Open-Horizon Limestone & Majlis' },
  4: { name: 'SteppeHorizonReformLayout', label: 'Steppe 21:9 Horizon & Inverted Scale' },
  5: { name: 'SwissCivicCatalogueLayout', label: 'Swiss Museum Catalogue & Law Ledger' },
  6: { name: 'TerracedSanctuaryCascadeLayout', label: 'Terraced 3-Photo Sanctuary Cascade' },
  7: { name: 'PersianIwanChronicleLayout', label: 'Octagonal Iwan & Sticky Chronicle' },
  8: { name: 'ArtisanDiptychCourtyardLayout', label: '60/40 Artisan Diptych Courtyard' },
  9: { name: 'NabataeanColonnadeLayout', label: 'Nabataean Rock-Cut Canyon & Classical Colonnade' },
}

const FORMATION_GROUPS: Record<FormationId, string[]> = {
  1: ['IN', 'ID', 'PH', 'BD', 'VN', 'TH'],
  2: ['JP', 'KR', 'CN', 'MN', 'KP'],
  3: ['SA', 'AE', 'QA', 'OM', 'KW', 'BH', 'BN'],
  4: ['KZ', 'UZ', 'KG', 'TJ', 'TM', 'AZ'],
  5: ['SG', 'IL', 'TR', 'CY', 'GE', 'AM', 'MY'],
  6: ['BT', 'NP', 'LK', 'KH', 'LA', 'MM', 'MV', 'TL'],
  7: ['IR', 'IQ', 'SY', 'YE', 'PS', 'AF', 'LB'],
  8: ['PK'],
  9: ['JO'],
}

const HERO_VARIANTS: HeroFrameVariant[] = [
  'full_arch',
  'champagne_trim',
  'corner_notched',
  'double_rule',
  'soft_bevel',
  'monolith_flush',
]

const ACCENT_RULES: AccentRuleStyle[] = [
  'hairline_solid',
  'double_brass',
  'dashed_meridian',
  'stepped_bar',
  'tapered_glow',
  'dotted_weave',
]

const GALLERY_ARRANGEMENTS: GalleryArrangement[] = [
  'horizontal_sheet',
  'asymmetric_pair',
  'arched_trio',
  'panoramic_strip',
  'numbered_index',
  'courtyard_mosaic',
]

/**
 * Generates 48 completely unique composite blueprints across all 48 sovereign Asian nations:
 * 8 fundamentally different React JSX architectures × distinct framing/rule/gallery modifiers.
 */
function buildBlueprints(): Record<string, CountryPageBlueprint> {
  const out: Record<string, CountryPageBlueprint> = {}
  const formationIds = Object.keys(FORMATION_GROUPS).map(Number) as FormationId[]

  for (const fid of formationIds) {
    const isos = FORMATION_GROUPS[fid]
    const meta = FORMATION_COMPONENTS[fid]
    isos.forEach((iso2, idx) => {
      const heroFrameVariant = HERO_VARIANTS[(idx + fid - 1) % HERO_VARIANTS.length]
      const accentRuleStyle = ACCENT_RULES[(Math.floor(idx / HERO_VARIANTS.length) + idx * 2 + fid) % ACCENT_RULES.length]
      const galleryArrangement = GALLERY_ARRANGEMENTS[(idx + Math.floor(idx / 2) + fid + 1) % GALLERY_ARRANGEMENTS.length]
      const signature = `F${fid}:${meta.name}|${heroFrameVariant}|${accentRuleStyle}|${galleryArrangement}`
      out[iso2] = {
        iso2,
        formationId: fid,
        formationComponent: meta.name,
        formationLabel: meta.label,
        heroFrameVariant,
        accentRuleStyle,
        galleryArrangement,
        signature,
      }
    })
  }
  return out
}

export const COUNTRY_PAGE_BLUEPRINTS: Record<string, CountryPageBlueprint> = buildBlueprints()

export const ALL_BLUEPRINT_ISO2 = Object.keys(COUNTRY_PAGE_BLUEPRINTS)

export function getCountryBlueprint(iso2: string | undefined): CountryPageBlueprint {
  const key = (iso2 ?? 'IN').toUpperCase()
  return COUNTRY_PAGE_BLUEPRINTS[key] ?? COUNTRY_PAGE_BLUEPRINTS.IN
}
