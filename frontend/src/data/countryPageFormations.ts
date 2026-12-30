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

export type DividerStyle =
  | 'whitespace_gap'
  | 'dotted_manuscript'
  | 'double_editorial'
  | 'chamfered_bracket'
  | 'soft_gradient_fade'

export type EntranceMotionCurve =
  | 'blur_dissolve'
  | 'mask_rise'
  | 'shoji_glide'
  | 'scale_settle'

export interface CountryPageBlueprint {
  iso2: string
  formationId: FormationId
  formationComponent: FormationComponentName
  formationLabel: string
  heroFrameVariant: HeroFrameVariant
  accentRuleStyle: AccentRuleStyle
  galleryArrangement: GalleryArrangement
  displayFontName: string
  displayFontStack: string
  bodyFontName: string
  bodyFontStack: string
  dividerStyle: DividerStyle
  entranceMotion: EntranceMotionCurve
  /** Unique composite key across all 48 sovereign Asian states */
  signature: string
  /** Unique full styling signature including fonts, divider & motion */
  styleSignature: string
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

const DISPLAY_FONT_STACKS: Record<string, string> = {
  'Cormorant Garamond': "'Cormorant Garamond', Georgia, serif",
  'Playfair Display': "'Playfair Display', Georgia, serif",
  'Cinzel': "'Cinzel', 'Cormorant Garamond', Georgia, serif",
  'Shippori Mincho': "'Shippori Mincho', 'Cormorant Garamond', Georgia, serif",
  'Noto Serif': "'Noto Serif', Georgia, serif",
  'Space Grotesk': "'Space Grotesk', 'Plus Jakarta Sans', sans-serif",
  'Plus Jakarta Sans': "'Plus Jakarta Sans', 'Inter', sans-serif",
  'Libre Baskerville': "'Libre Baskerville', Georgia, serif",
  'Fraunces': "'Fraunces', 'Cormorant Garamond', Georgia, serif",
  'Instrument Serif': "'Instrument Serif', 'Cormorant Garamond', Georgia, serif",
}

const BODY_FONT_STACKS: Record<string, string> = {
  'Inter': "'Inter', system-ui, sans-serif",
  'Plus Jakarta Sans': "'Plus Jakarta Sans', 'Inter', sans-serif",
  'Noto Serif': "'Noto Serif', Georgia, serif",
  'Libre Baskerville': "'Libre Baskerville', Georgia, serif",
  'Cormorant Garamond': "'Cormorant Garamond', Georgia, serif",
  'Space Grotesk': "'Space Grotesk', 'Inter', sans-serif",
}

interface CountryEditorialVoice {
  display: keyof typeof DISPLAY_FONT_STACKS
  body: keyof typeof BODY_FONT_STACKS
  divider: DividerStyle
  motion: EntranceMotionCurve
}

/**
 * Curated per-nation editorial typography, divider treatment, and entrance motion
 * across all 48 sovereign Asian states, matching cultural & constitutional tone.
 */
const COUNTRY_VOICES: Record<string, CountryEditorialVoice> = {
  // South Asia (8)
  IN: { display: 'Playfair Display', body: 'Inter', divider: 'double_editorial', motion: 'mask_rise' },
  PK: { display: 'Cinzel', body: 'Noto Serif', divider: 'chamfered_bracket', motion: 'blur_dissolve' },
  BD: { display: 'Libre Baskerville', body: 'Inter', divider: 'dotted_manuscript', motion: 'mask_rise' },
  LK: { display: 'Fraunces', body: 'Plus Jakarta Sans', divider: 'soft_gradient_fade', motion: 'scale_settle' },
  NP: { display: 'Cormorant Garamond', body: 'Plus Jakarta Sans', divider: 'double_editorial', motion: 'mask_rise' },
  BT: { display: 'Instrument Serif', body: 'Noto Serif', divider: 'whitespace_gap', motion: 'blur_dissolve' },
  MV: { display: 'Plus Jakarta Sans', body: 'Inter', divider: 'soft_gradient_fade', motion: 'shoji_glide' },
  AF: { display: 'Noto Serif', body: 'Libre Baskerville', divider: 'dotted_manuscript', motion: 'blur_dissolve' },

  // East Asia (5)
  JP: { display: 'Shippori Mincho', body: 'Inter', divider: 'whitespace_gap', motion: 'shoji_glide' },
  KR: { display: 'Instrument Serif', body: 'Plus Jakarta Sans', divider: 'whitespace_gap', motion: 'shoji_glide' },
  CN: { display: 'Noto Serif', body: 'Plus Jakarta Sans', divider: 'double_editorial', motion: 'mask_rise' },
  MN: { display: 'Space Grotesk', body: 'Inter', divider: 'chamfered_bracket', motion: 'scale_settle' },
  KP: { display: 'Cinzel', body: 'Space Grotesk', divider: 'double_editorial', motion: 'scale_settle' },

  // Southeast Asia (11)
  ID: { display: 'Fraunces', body: 'Inter', divider: 'soft_gradient_fade', motion: 'mask_rise' },
  MY: { display: 'Plus Jakarta Sans', body: 'Noto Serif', divider: 'chamfered_bracket', motion: 'scale_settle' },
  SG: { display: 'Space Grotesk', body: 'Plus Jakarta Sans', divider: 'whitespace_gap', motion: 'scale_settle' },
  TH: { display: 'Cormorant Garamond', body: 'Plus Jakarta Sans', divider: 'double_editorial', motion: 'blur_dissolve' },
  VN: { display: 'Instrument Serif', body: 'Inter', divider: 'dotted_manuscript', motion: 'shoji_glide' },
  PH: { display: 'Libre Baskerville', body: 'Plus Jakarta Sans', divider: 'soft_gradient_fade', motion: 'mask_rise' },
  KH: { display: 'Cinzel', body: 'Cormorant Garamond', divider: 'chamfered_bracket', motion: 'blur_dissolve' },
  LA: { display: 'Fraunces', body: 'Noto Serif', divider: 'whitespace_gap', motion: 'shoji_glide' },
  MM: { display: 'Playfair Display', body: 'Noto Serif', divider: 'dotted_manuscript', motion: 'blur_dissolve' },
  BN: { display: 'Cinzel', body: 'Inter', divider: 'double_editorial', motion: 'scale_settle' },
  TL: { display: 'Noto Serif', body: 'Plus Jakarta Sans', divider: 'soft_gradient_fade', motion: 'mask_rise' },

  // Central Asia (5)
  KZ: { display: 'Space Grotesk', body: 'Plus Jakarta Sans', divider: 'soft_gradient_fade', motion: 'scale_settle' },
  UZ: { display: 'Cormorant Garamond', body: 'Libre Baskerville', divider: 'chamfered_bracket', motion: 'blur_dissolve' },
  KG: { display: 'Fraunces', body: 'Space Grotesk', divider: 'dotted_manuscript', motion: 'mask_rise' },
  TJ: { display: 'Instrument Serif', body: 'Noto Serif', divider: 'soft_gradient_fade', motion: 'blur_dissolve' },
  TM: { display: 'Cinzel', body: 'Plus Jakarta Sans', divider: 'whitespace_gap', motion: 'scale_settle' },

  // West Asia (19)
  SA: { display: 'Cinzel', body: 'Inter', divider: 'soft_gradient_fade', motion: 'scale_settle' },
  AE: { display: 'Plus Jakarta Sans', body: 'Space Grotesk', divider: 'whitespace_gap', motion: 'scale_settle' },
  QA: { display: 'Playfair Display', body: 'Plus Jakarta Sans', divider: 'double_editorial', motion: 'blur_dissolve' },
  OM: { display: 'Libre Baskerville', body: 'Cormorant Garamond', divider: 'whitespace_gap', motion: 'shoji_glide' },
  KW: { display: 'Space Grotesk', body: 'Noto Serif', divider: 'chamfered_bracket', motion: 'mask_rise' },
  BH: { display: 'Instrument Serif', body: 'Inter', divider: 'dotted_manuscript', motion: 'shoji_glide' },
  JO: { display: 'Cormorant Garamond', body: 'Inter', divider: 'double_editorial', motion: 'blur_dissolve' },
  LB: { display: 'Playfair Display', body: 'Libre Baskerville', divider: 'whitespace_gap', motion: 'mask_rise' },
  SY: { display: 'Libre Baskerville', body: 'Noto Serif', divider: 'dotted_manuscript', motion: 'blur_dissolve' },
  IQ: { display: 'Noto Serif', body: 'Inter', divider: 'chamfered_bracket', motion: 'mask_rise' },
  IR: { display: 'Cormorant Garamond', body: 'Noto Serif', divider: 'double_editorial', motion: 'blur_dissolve' },
  TR: { display: 'Playfair Display', body: 'Space Grotesk', divider: 'chamfered_bracket', motion: 'scale_settle' },
  IL: { display: 'Plus Jakarta Sans', body: 'Libre Baskerville', divider: 'whitespace_gap', motion: 'shoji_glide' },
  PS: { display: 'Instrument Serif', body: 'Plus Jakarta Sans', divider: 'dotted_manuscript', motion: 'mask_rise' },
  YE: { display: 'Fraunces', body: 'Libre Baskerville', divider: 'dotted_manuscript', motion: 'blur_dissolve' },
  AM: { display: 'Noto Serif', body: 'Cormorant Garamond', divider: 'double_editorial', motion: 'scale_settle' },
  AZ: { display: 'Space Grotesk', body: 'Inter', divider: 'chamfered_bracket', motion: 'shoji_glide' },
  GE: { display: 'Instrument Serif', body: 'Inter', divider: 'soft_gradient_fade', motion: 'mask_rise' },
  CY: { display: 'Libre Baskerville', body: 'Plus Jakarta Sans', divider: 'whitespace_gap', motion: 'shoji_glide' },
}

/**
 * Generates 48 completely unique composite blueprints across all 48 sovereign Asian nations:
 * 9 distinct React JSX architectures × distinct framing/rule/gallery + 48 curated font/divider/motion voices.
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
      const voice = COUNTRY_VOICES[iso2] ?? {
        display: 'Cormorant Garamond',
        body: 'Inter',
        divider: 'whitespace_gap',
        motion: 'mask_rise',
      }
      const signature = `F${fid}:${meta.name}|${heroFrameVariant}|${accentRuleStyle}|${galleryArrangement}`
      const styleSignature = `${signature}|${voice.display}+${voice.body}|${voice.divider}|${voice.motion}`
      out[iso2] = {
        iso2,
        formationId: fid,
        formationComponent: meta.name,
        formationLabel: meta.label,
        heroFrameVariant,
        accentRuleStyle,
        galleryArrangement,
        displayFontName: voice.display,
        displayFontStack: DISPLAY_FONT_STACKS[voice.display],
        bodyFontName: voice.body,
        bodyFontStack: BODY_FONT_STACKS[voice.body],
        dividerStyle: voice.divider,
        entranceMotion: voice.motion,
        signature,
        styleSignature,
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
