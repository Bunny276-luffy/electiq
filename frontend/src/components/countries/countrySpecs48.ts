import type { CartographyStyleVariant } from '../instruments/CartographyStyles'
import type { ChamberInstrumentVariant } from '../instruments/ChamberInstruments'

export type CountrySurfaceMode = 'light' | 'dark'

export type CountryShellKind =
  | 'sticky_left_split'         // AF, TJ
  | 'sticky_left_pillar'        // QA
  | 'sticky_right_split'        // MY
  | 'essay_margin_numerals'     // AM
  | 'diagonal_cascade'          // AZ
  | 'concentric_medallion'      // BH
  | 'broadsheet_gazette'        // BD, TR
  | 'stepped_terraces'          // BT, NP
  | 'imperial_folio'            // BN
  | 'bas_relief_bands'          // KH
  | 'vertical_tategaki'         // CN
  | 'split_catalogue_50_50'     // CY, SG
  | 'zigzag_chronicle'          // GE
  | 'monograph_basalt'          // IN
  | 'bento_5_tile'              // ID
  | 'vaulted_parchment_sticky'  // IR
  | 'dual_track_ledger'         // IQ
  | 'swiss_brutalist_index'     // IL
  | 'byobu_folding_screen'      // JP
  | 'canyon_split_40_60'        // JO
  | 'panoramic_horizon'         // KZ, KW, MN, AE
  | 'alpine_mountain_ledger'    // KG
  | 'temple_colonnade_3col'     // LA
  | 'editorial_diptych'         // LB, OM, TL
  | 'atoll_horizon'             // MV
  | 'tier_pagoda_stack'         // MM
  | 'monumental_monolith'       // KP
  | 'artisan_courtyard_60_40'   // PK
  | 'olive_heritage_banner'     // PS
  | 'quadrant_matrix_4up'       // PH
  | 'open_desert_horizon'       // SA
  | 'celadon_hanji_grid'        // KR
  | 'moonstone_alternating'     // LK
  | 'ablaq_striped_bands'       // SY
  | 'benjarong_temple_gallery'  // TH
  | 'axial_white_marble'        // TM
  | 'triptych_hero_grid'        // UZ
  | 'dong_son_rail_ledger'      // VN
  | 'tower_folio_stack'         // YE

export type HeroVariant =
  | 'sticky_vertical'
  | 'full_panorama_16_9'
  | 'diagonal_split'
  | 'circular_medallion'
  | 'broadsheet_masthead'
  | 'cascading_3_terrace'
  | 'centered_dual_script'
  | 'dark_bottom_right'
  | 'vertical_margin_triptych'
  | 'split_fixed_50_50'
  | 'zigzag_opener'
  | 'borderless_monograph'
  | 'bento_5_above_fold'
  | 'sticky_monument_rail'
  | 'ziggurat_wide_banner'
  | 'brutalist_top_grid'
  | 'byobu_map_banner'
  | 'canyon_40_60'
  | 'letterbox_telemetry'
  | 'skyline_masthead_above'
  | 'mountain_crest_center'
  | 'three_pillar_opener'
  | 'diptych_60_40'
  | 'pinned_right_essay'
  | 'floating_coral_full'
  | 'nomad_wide_scroll'
  | 'pagoda_silhouette_center'
  | 'stupa_diptych_split'
  | 'monolith_center'
  | 'coastal_45_55'
  | 'artisan_60_40_stack'
  | 'heritage_full_banner'
  | 'quadrant_opener'
  | 'gypsum_pinned_opener'
  | 'tuwaiq_edge_horizon'
  | 'swiss_bento_50_50'
  | 'celadon_2_photo'
  | 'moonstone_center'
  | 'ablaq_band_hero'
  | 'glacier_sticky_42'
  | 'benjarong_3_cascade'
  | 'tais_55_45'
  | 'marble_axial_center'
  | 'bosphorus_masthead'
  | 'liwa_floating_bl'
  | 'registan_3_triptych'
  | 'lacquer_rail_wide'
  | 'sanaa_tall_left_tower'

export type SectionKey = 'charter' | 'territory' | 'franchise' | 'gallery'

export type CharterVariant =
  | 'staggered_2row'
  | 'essay_64ch'
  | 'amber_offset_band'
  | 'coastal_3col'
  | 'gazette_vertical_rules'
  | 'stepped_plinth'
  | 'decree_scroll_left'
  | 'bas_relief_open'
  | 'xuan_tabular_ledger'
  | 'numbered_statutory_idx'
  | 'zigzag_right'
  | 'horizontal_monograph'
  | 'archipelago_split'
  | 'persian_timeline_scroll'
  | 'cuneiform_dual_track'
  | 'swiss_table_01_04'
  | 'washi_prose_pairs'
  | 'carved_decree_single'
  | 'ribbon_3_tile'
  | 'dhow_2col_asym'
  | 'alpine_balanced_2col'
  | 'colonnade_pillar'
  | 'centered_essay'
  | 'scrolling_left_essay'
  | 'atoll_prose_band'
  | 'nomad_3col_strip'
  | 'pagoda_fade_band'
  | 'diagonal_stepped'
  | 'monolith_single_col'
  | 'frankincense_3card'
  | 'offset_courtyard'
  | 'olive_narrative_left'
  | 'quadrant_tile'
  | 'gypsum_scroll_right'
  | 'royal_decree_banner'
  | 'swiss_table_01_03'
  | 'hanji_clean_2col'
  | 'moonstone_alternating'
  | 'ablaq_ivory_band'
  | 'glacier_scroll_right'
  | 'golden_rule_center'
  | 'tais_3col_strip'
  | 'marble_axial_center'
  | 'iznik_3col_paper'
  | 'liwa_split_left'
  | 'registan_top_timeline'
  | 'dong_son_2col'
  | 'tower_stacked_right'

export type TerritoryVariant =
  | 'sticky_left_map'
  | 'floating_margin_numerals'
  | 'amber_band_split'
  | 'coastal_concentric_map'
  | 'broadsheet_pullquote_right'
  | 'stepped_plinth_split'
  | 'right_map_stack'
  | 'open_bas_relief_split'
  | 'tategaki_seat_ledger'
  | 'left_fixed_plate_map'
  | 'zigzag_seats_left'
  | 'left_prose_right_map'
  | 'bento_map_integrated'
  | 'timeline_inline_seats'
  | 'dual_track_stepped'
  | 'swiss_right_120_block'
  | 'panorama_top_map'
  | 'canyon_single_ledger'
  | 'kz_morph_left_map_right'
  | 'marine_2col_split'
  | 'alpine_2col_right_map'
  | 'colonnade_pillar_center'
  | 'diptych_centered_split'
  | 'pinned_right_map'
  | 'centered_circular_atoll'
  | 'steppe_open_split'
  | 'pagoda_fade_center'
  | 'diagonal_territory'
  | 'monolith_center_seats'
  | 'map_right_council_left'
  | 'multan_offset_split'
  | 'olive_right_map'
  | 'quadrant_congress_tile'
  | 'sticky_left_shura_49'
  | 'open_saudi_map_151'
  | 'swiss_right_block'
  | 'top_wide_peninsula_map'
  | 'moonstone_split_right'
  | 'ablaq_basalt_band'
  | 'glacier_sticky_left'
  | 'map_left_500_right'
  | 'tais_inline_65_strip'
  | 'marble_axial_seats'
  | 'left_600_right_map'
  | 'liwa_right_map_40'
  | 'uz_left_150_right_map'
  | 'vn_2col_34_div'
  | 'tower_right_stack'

export type FranchiseVariant =
  | 'staggered_2col'
  | 'essay_numbered_list'
  | 'amber_glow_track'
  | 'coastal_4gate_strip'
  | 'broadsheet_columns'
  | 'stepped_terrace_row'
  | 'decree_vertical_list'
  | 'open_whitespace_bands'
  | 'xuan_ruled_rows'
  | 'horizontal_ballot_track'
  | 'zigzag_left_list'
  | 'monograph_hairline_4'
  | 'island_chain_cards'
  | 'persian_stepped_rows'
  | 'cuneiform_alternating'
  | 'swiss_row_table'
  | 'staggered_vertical_rhythm'
  | 'carved_stone_rows'
  | 'horizon_step_strip'
  | 'dhow_4step_ribbon'
  | 'alpine_grid_2x2'
  | 'colonnade_pillar_right'
  | 'editorial_2x2_open'
  | 'scrolling_chapter_rows'
  | 'wave_spaced_4bands'
  | 'wide_3plus1_strip'
  | 'pagoda_fade_stack'
  | 'terraced_horizontal'
  | 'monolith_stacked_rows'
  | 'frankincense_rows'
  | 'courtyard_offset_2x2'
  | 'tatreez_ruled_4'
  | 'quadrant_ballot_tile'
  | 'gypsum_scroll_steps'
  | 'desert_4col_strip'
  | 'swiss_clean_4row'
  | 'hanji_2x2_cards'
  | 'kandyan_2col_rows'
  | 'ablaq_contrast_band'
  | 'glacier_chapter_rows'
  | 'silk_horizontal_4'
  | 'tais_stepped_4'
  | 'marble_axial_rows'
  | 'bosphorus_horizontal_reel'
  | 'gulf_4_inline'
  | 'mosaic_4_row'
  | 'dong_son_staggered_4'
  | 'sanaa_compact_stack'

export type GalleryVariant =
  | 'offset_2col'
  | 'tuff_3col'
  | 'amber_strip_3'
  | 'coastal_3_framed'
  | 'broadsheet_2plus1'
  | 'cascade_3_right'
  | 'right_vertical_3stack'
  | 'bas_relief_3_borderless'
  | 'shoji_triptych_3'
  | 'catalogue_strip_3'
  | 'zigzag_right_3'
  | 'staggered_museum_3'
  | 'bento_inline_strip'
  | 'sticky_companion_3'
  | 'wide_ziggurat_3'
  | 'swiss_sharp_3'
  | 'washi_spaced_3'
  | 'canyon_horizontal_3'
  | 'steppe_panorama_3'
  | 'navy_wide_3'
  | 'alpine_stepped_3'
  | 'river_tall_3'
  | 'roman_arcade_3'
  | 'pinned_companion_3'
  | 'atoll_floating_3'
  | 'contact_sheet_3'
  | 'pagoda_fade_3'
  | 'ridge_horizontal_3'
  | 'monolith_full_3'
  | 'ivory_row_3'
  | 'cobalt_courtyard_3'
  | 'olive_plates_3'
  | 'pearl_strip_3'
  | 'gypsum_wide_3'
  | 'obsidian_horizon_3'
  | 'swiss_bento_3'
  | 'celadon_3_clean'
  | 'moonstone_3_frame'
  | 'ablaq_3_band'
  | 'glacier_3_stack'
  | 'temple_3_gold'
  | 'coastal_wide_3'
  | 'marble_axial_3'
  | 'bosphorus_3_wide'
  | 'liwa_strip_3'
  | 'registan_3_mosaic'
  | 'lacquer_3_strip'
  | 'tower_stack_3'

export type DividerStyle =
  | 'none_whitespace'
  | 'single_hairline'
  | 'double_editorial'
  | 'dotted_manuscript'
  | 'chamfered_step'
  | 'gradient_fade'
  | 'vertical_column_rule'
  | 'thick_brutalist'

export interface CountryPalette {
  surfaceBg: string
  surfaceElevated: string
  inkPrimary: string
  inkMuted: string
  accentPrimary: string
  accentSecondary: string
  borderColor: string
}

export interface CountryHeadings {
  charter: string
  territory: string
  franchise: string
  gallery: string
}

export interface CountryLayoutSpec {
  iso2: string
  order: number
  layoutId: string
  archetypeLabel: string
  surfaceMode: CountrySurfaceMode
  shellKind: CountryShellKind
  heroVariant: HeroVariant
  charterVariant: CharterVariant
  territoryVariant: TerritoryVariant
  franchiseVariant: FranchiseVariant
  galleryVariant: GalleryVariant
  sectionOrder: SectionKey[]
  dividerStyle: DividerStyle
  mapStyle: CartographyStyleVariant
  chamberVariant: ChamberInstrumentVariant
  displayFontName: string
  displayFontStack: string
  bodyFontName: string
  bodyFontStack: string
  palette: CountryPalette
  /** Optional alternate mode palette when user manually toggles light/dark */
  altPalette: CountryPalette
  headings: CountryHeadings
  signature: string
}

const DISPLAY_FONTS = {
  Cormorant: { name: 'Cormorant Garamond', stack: "'Cormorant Garamond', Georgia, serif" },
  Playfair: { name: 'Playfair Display', stack: "'Playfair Display', Georgia, serif" },
  Cinzel: { name: 'Cinzel', stack: "'Cinzel', 'Cormorant Garamond', serif" },
  Shippori: { name: 'Shippori Mincho', stack: "'Shippori Mincho', 'Cormorant Garamond', serif" },
  NotoSerif: { name: 'Noto Serif', stack: "'Noto Serif', Georgia, serif" },
  SpaceGrotesk: { name: 'Space Grotesk', stack: "'Space Grotesk', 'Inter', sans-serif" },
  PlusJakarta: { name: 'Plus Jakarta Sans', stack: "'Plus Jakarta Sans', 'Inter', sans-serif" },
  LibreBaskerville: { name: 'Libre Baskerville', stack: "'Libre Baskerville', Georgia, serif" },
  Fraunces: { name: 'Fraunces', stack: "'Fraunces', Georgia, serif" },
  InstrumentSerif: { name: 'Instrument Serif', stack: "'Instrument Serif', Georgia, serif" },
} as const

const BODY_FONTS = {
  Inter: { name: 'Inter', stack: "'Inter', system-ui, sans-serif" },
  NotoSerif: { name: 'Noto Serif', stack: "'Noto Serif', Georgia, serif" },
  LibreBaskerville: { name: 'Libre Baskerville', stack: "'Libre Baskerville', Georgia, serif" },
  PlusJakarta: { name: 'Plus Jakarta Sans', stack: "'Plus Jakarta Sans', 'Inter', sans-serif" },
  SpaceGrotesk: { name: 'Space Grotesk', stack: "'Space Grotesk', 'Inter', sans-serif" },
  Cormorant: { name: 'Cormorant Garamond', stack: "'Cormorant Garamond', Georgia, serif" },
} as const

type DisplayKey = keyof typeof DISPLAY_FONTS
type BodyKey = keyof typeof BODY_FONTS

function hexToRgb(hex: string): [number, number, number] {
  const c = hex.replace('#', '')
  const n = parseInt(c, 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

function lum(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const s = v / 255
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function specContrastRatio(a: string, b: string): number {
  const la = lum(a)
  const lb = lum(b)
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)
}

function mixHex(a: string, b: string, t: number): string {
  const [r1, g1, b1] = hexToRgb(a)
  const [r2, g2, b2] = hexToRgb(b)
  const r = Math.round(r1 + (r2 - r1) * t)
  const g = Math.round(g1 + (g2 - g1) * t)
  const bl = Math.round(b1 + (b2 - b1) * t)
  return `#${((1 << 24) | (r << 16) | (g << 8) | bl).toString(16).slice(1)}`
}

/** Auto-nudge a foreground color toward white (dark bg) or near-black (light bg) until WCAG AA >= 4.55:1 holds on BOTH bg and elevated. */
function ensureAA(fg: string, bg: string, elevated: string, isDark: boolean, min = 4.6): string {
  const target = isDark ? '#F8FAFC' : '#0F172A'
  let curr = fg
  for (let i = 0; i < 20; i++) {
    if (specContrastRatio(curr, bg) >= min && specContrastRatio(curr, elevated) >= min) {
      return curr
    }
    curr = mixHex(curr, target, 0.14)
  }
  return target
}

function buildPalette(
  bg: string,
  elevated: string,
  ink: string,
  muted: string,
  accent: string,
  secondary: string,
  isDark: boolean
): CountryPalette {
  const safeInk = ensureAA(ink, bg, elevated, isDark, 7.0)
  const safeMuted = ensureAA(muted, bg, elevated, isDark, 4.7)
  const safeAccent = ensureAA(accent, bg, elevated, isDark, 4.65)
  const safeSecondary = ensureAA(secondary, bg, elevated, isDark, 4.65)
  const borderColor = isDark ? mixHex(bg, '#FFFFFF', 0.14) : mixHex(bg, '#0F172A', 0.16)
  return {
    surfaceBg: bg,
    surfaceElevated: elevated,
    inkPrimary: safeInk,
    inkMuted: safeMuted,
    accentPrimary: safeAccent,
    accentSecondary: safeSecondary,
    borderColor,
  }
}

interface RawCountryDef {
  iso2: string
  order: number
  layoutId: string
  archetypeLabel: string
  mode: CountrySurfaceMode
  shell: CountryShellKind
  hero: HeroVariant
  charter: CharterVariant
  territory: TerritoryVariant
  franchise: FranchiseVariant
  gallery: GalleryVariant
  sectionOrder: SectionKey[]
  divider: DividerStyle
  map: CartographyStyleVariant
  chamber: ChamberInstrumentVariant
  display: DisplayKey
  body: BodyKey
  bg: string
  elev: string
  ink: string
  muted: string
  accent: string
  secondary: string
  headings: CountryHeadings
}

const RAW_SPECS: RawCountryDef[] = [
  // 01. AF — Afghanistan
  {
    iso2: 'AF', order: 1, layoutId: '01-af-lapis-sticky-split',
    archetypeLabel: 'Asymmetric Lapis-Blue & Raw Travertine Split',
    mode: 'dark', shell: 'sticky_left_split', hero: 'sticky_vertical',
    charter: 'staggered_2row', territory: 'sticky_left_map', franchise: 'staggered_2col', gallery: 'offset_2col',
    sectionOrder: ['charter', 'franchise', 'gallery'],
    divider: 'dotted_manuscript', map: 'steppe_meridian', chamber: 'iwan_dome_plan',
    display: 'Cormorant', body: 'Inter',
    bg: '#0E1726', elev: '#162338', ink: '#EDE4D3', muted: '#B7B0A1', accent: '#6FA3E8', secondary: '#D9BC8C',
    headings: { charter: 'Lapis Tilework & Silk Road Craft', territory: 'Sacred Geography & Highland Valleys', franchise: 'Four Pillars of Afghan Heritage', gallery: 'Herat, Bamiyan & Ghor Archive' },
  },
  // 02. AM — Armenia
  {
    iso2: 'AM', order: 2, layoutId: '02-am-tuff-editorial-monograph',
    archetypeLabel: 'Volcanic Pink-Tuff & Obsidian Editorial Monograph',
    mode: 'dark', shell: 'essay_margin_numerals', hero: 'full_panorama_16_9',
    charter: 'essay_64ch', territory: 'floating_margin_numerals', franchise: 'essay_numbered_list', gallery: 'tuff_3col',
    sectionOrder: ['charter', 'territory', 'franchise', 'gallery'],
    divider: 'single_hairline', map: 'blueprint_cadastre', chamber: 'rotunda_ring',
    display: 'LibreBaskerville', body: 'Inter',
    bg: '#1B1114', elev: '#281A1E', ink: '#F4EAE6', muted: '#C3B2AC', accent: '#E09B8C', secondary: '#D9B675',
    headings: { charter: 'Tuff Stonework & Duduk Tradition', territory: 'Ararat Basins & Monastic Regions', franchise: 'Cultural Journey Across Armenia', gallery: 'Garni, Geghard & Sevan Gallery' },
  },
  // 03. AZ — Azerbaijan
  {
    iso2: 'AZ', order: 3, layoutId: '03-az-caspian-diagonal-cascade',
    archetypeLabel: 'Caspian Flame-Amber & Midnight Glass Diagonal Cascade',
    mode: 'dark', shell: 'diagonal_cascade', hero: 'diagonal_split',
    charter: 'amber_offset_band', territory: 'amber_band_split', franchise: 'amber_glow_track', gallery: 'amber_strip_3',
    sectionOrder: ['charter', 'territory', 'franchise', 'gallery'],
    divider: 'gradient_fade', map: 'steppe_meridian', chamber: 'kurultai_morph',
    display: 'SpaceGrotesk', body: 'Inter',
    bg: '#0D1526', elev: '#162238', ink: '#F2EFE9', muted: '#AAB6C8', accent: '#F2A65A', secondary: '#5BC0DE',
    headings: { charter: 'Shebeke Glass & Mugham Spirit', territory: 'Caspian Coast & Caucasus Foothills', franchise: 'Silk Road Heritage Trail', gallery: 'Baku & Shaki Architectural Views' },
  },
  // 04. BH — Bahrain
  {
    iso2: 'BH', order: 4, layoutId: '04-bh-pearl-concentric-diwan',
    archetypeLabel: 'Pearl-Alabaster & Deep Gulf-Teal Concentric Diwan',
    mode: 'light', shell: 'concentric_medallion', hero: 'circular_medallion',
    charter: 'coastal_3col', territory: 'coastal_concentric_map', franchise: 'coastal_4gate_strip', gallery: 'coastal_3_framed',
    sectionOrder: ['charter', 'territory', 'franchise', 'gallery'],
    divider: 'double_editorial', map: 'compass_medallion', chamber: 'majlis_rosette',
    display: 'Cinzel', body: 'NotoSerif',
    bg: '#F1ECE2', elev: '#E5DDD0', ink: '#142B30', muted: '#435D63', accent: '#0F626E', secondary: '#9E3A4A',
    headings: { charter: 'Pearling Craft & Gypsum Art', territory: 'Gulf Coast & Dilmun Heartland', franchise: 'Island Heritage Experience', gallery: 'Qal’at al-Bahrain & Coastal Plates' },
  },
  // 05. BD — Bangladesh
  {
    iso2: 'BD', order: 5, layoutId: '05-bd-terracotta-broadsheet',
    archetypeLabel: 'Bengal Terracotta-Brick & River-Slate Newspaper Broadsheet',
    mode: 'dark', shell: 'broadsheet_gazette', hero: 'broadsheet_masthead',
    charter: 'gazette_vertical_rules', territory: 'broadsheet_pullquote_right', franchise: 'broadsheet_columns', gallery: 'broadsheet_2plus1',
    sectionOrder: ['territory', 'charter', 'franchise', 'gallery'],
    divider: 'vertical_column_rule', map: 'dotted_matrix', chamber: 'bicameral_amphitheater',
    display: 'Playfair', body: 'LibreBaskerville',
    bg: '#141E22', elev: '#1D2B31', ink: '#F3ECE2', muted: '#B8C1C6', accent: '#DF7A57', secondary: '#6AB8A3',
    headings: { charter: 'Jamdani Weave & Terracotta Craft', territory: 'Emerald Deltas & Brick Plains', franchise: 'Living Riverine Traditions', gallery: 'Paharpur & Dhaka Heritage Gallery' },
  },
  // 06. BT — Bhutan
  {
    iso2: 'BT', order: 6, layoutId: '06-bt-cypress-stepped-dzong',
    archetypeLabel: 'Himalayan Cypress-Timber & Saffron-Cream Stepped Dzong',
    mode: 'light', shell: 'stepped_terraces', hero: 'cascading_3_terrace',
    charter: 'stepped_plinth', territory: 'stepped_plinth_split', franchise: 'stepped_terrace_row', gallery: 'cascade_3_right',
    sectionOrder: ['charter', 'territory', 'franchise', 'gallery'],
    divider: 'chamfered_step', map: 'contour_rings', chamber: 'stepped_amphitheater',
    display: 'Fraunces', body: 'Inter',
    bg: '#F5ECE0', elev: '#E9DBC7', ink: '#2B1F16', muted: '#5D4838', accent: '#A84A18', secondary: '#7A5915',
    headings: { charter: 'Thirteen Traditional Arts & Timber', territory: 'Himalayan Valleys & Dzong Passes', franchise: 'Sacred Mountain Passage', gallery: 'Punakha & Paro Sanctuary Views' },
  },
  // 07. BN — Brunei
  {
    iso2: 'BN', order: 7, layoutId: '07-bn-songket-imperial-folio',
    archetypeLabel: 'Royal Songket-Gold & Deep Emerald-Forest Imperial Folio',
    mode: 'dark', shell: 'imperial_folio', hero: 'centered_dual_script',
    charter: 'decree_scroll_left', territory: 'right_map_stack', franchise: 'decree_vertical_list', gallery: 'right_vertical_3stack',
    sectionOrder: ['charter', 'territory', 'franchise', 'gallery'],
    divider: 'double_editorial', map: 'compass_medallion', chamber: 'majlis_rosette',
    display: 'Cinzel', body: 'Cormorant',
    bg: '#0B1A15', elev: '#122921', ink: '#F6F0E0', muted: '#B5C4BC', accent: '#E5BE67', secondary: '#67C3A8',
    headings: { charter: 'Songket Silk & Brass Artistry', territory: 'Lagoon Villages & Canopy Reserves', franchise: 'Serene Borneo Heritage', gallery: 'Bandar Seri Begawan Water Plates' },
  },
  // 08. KH — Cambodia
  {
    iso2: 'KH', order: 8, layoutId: '08-kh-angkor-bas-relief',
    archetypeLabel: 'Angkor Laterite-Stone & Dawn-Gold Bas-Relief Friese',
    mode: 'dark', shell: 'bas_relief_bands', hero: 'dark_bottom_right',
    charter: 'bas_relief_open', territory: 'open_bas_relief_split', franchise: 'open_whitespace_bands', gallery: 'bas_relief_3_borderless',
    sectionOrder: ['charter', 'territory', 'franchise', 'gallery'],
    divider: 'none_whitespace', map: 'contour_rings', chamber: 'stepped_amphitheater',
    display: 'InstrumentSerif', body: 'Inter',
    bg: '#191410', elev: '#251E18', ink: '#F2E7D5', muted: '#C4B5A0', accent: '#E3B261', secondary: '#C97B5D',
    headings: { charter: 'Apsara Relief & Golden Silk', territory: 'Angkor Basins & Mekong Plains', franchise: 'Khmer Temple Journey', gallery: 'Siem Reap & Forest Ruins Gallery' },
  },
  // 09. CN — China
  {
    iso2: 'CN', order: 9, layoutId: '09-cn-xuan-tategaki-grid',
    archetypeLabel: 'Xuan Ink-Paper & Vermilion-Seal Vertical Tategaki Grid',
    mode: 'light', shell: 'vertical_tategaki', hero: 'vertical_margin_triptych',
    charter: 'xuan_tabular_ledger', territory: 'tategaki_seat_ledger', franchise: 'xuan_ruled_rows', gallery: 'shoji_triptych_3',
    sectionOrder: ['charter', 'territory', 'franchise', 'gallery'],
    divider: 'single_hairline', map: 'hanko_ink', chamber: 'shoji_chamber',
    display: 'Shippori', body: 'NotoSerif',
    bg: '#F3EBDC', elev: '#E8DCC8', ink: '#1D1916', muted: '#544B43', accent: '#A62828', secondary: '#2E4C5E',
    headings: { charter: 'Xuan Paper, Porcelain & Joinery', territory: 'Imperial Axes & Karst Regions', franchise: 'Seasons of Classic Architecture', gallery: 'Forbidden City & Landscape Triptych' },
  },
  // 10. CY — Cyprus
  {
    iso2: 'CY', order: 10, layoutId: '10-cy-limestone-catalogue',
    archetypeLabel: 'Mediterranean Limestone & Olive-Bronze Split Catalogue',
    mode: 'light', shell: 'split_catalogue_50_50', hero: 'split_fixed_50_50',
    charter: 'numbered_statutory_idx', territory: 'left_fixed_plate_map', franchise: 'horizontal_ballot_track', gallery: 'catalogue_strip_3',
    sectionOrder: ['charter', 'franchise', 'gallery'],
    divider: 'single_hairline', map: 'blueprint_cadastre', chamber: 'rotunda_ring',
    display: 'LibreBaskerville', body: 'Inter',
    bg: '#EFECE2', elev: '#E3DEC9', ink: '#1D241C', muted: '#4E584C', accent: '#5D6E2E', secondary: '#8E5A28',
    headings: { charter: 'Lefkara Lace & Coastal Mosaics', territory: 'Mediterranean Ridges & Salt Lakes', franchise: 'Sunlit Island Heritage', gallery: 'Kourion & Paphos Stone Archive' },
  },
  // 11. GE — Georgia
  {
    iso2: 'GE', order: 11, layoutId: '11-ge-caucasus-zigzag-chronicle',
    archetypeLabel: 'Caucasus Wine-Burgundy & Carved-Stone Zig-Zag Chronicle',
    mode: 'dark', shell: 'zigzag_chronicle', hero: 'zigzag_opener',
    charter: 'zigzag_right', territory: 'zigzag_seats_left', franchise: 'zigzag_left_list', gallery: 'zigzag_right_3',
    sectionOrder: ['charter', 'territory', 'franchise', 'gallery'],
    divider: 'none_whitespace', map: 'contour_rings', chamber: 'bicameral_amphitheater',
    display: 'Cormorant', body: 'Inter',
    bg: '#1C1016', elev: '#291820', ink: '#F5EBE8', muted: '#C8B2B0', accent: '#E07A8A', secondary: '#DFB66E',
    headings: { charter: 'Qvevri Wine & Cloisonné Silver', territory: 'Kazbegi Peaks & Svaneti Towers', franchise: 'High Caucasus Journey', gallery: 'Gergeti & Vardzia Carved Stone' },
  },
  // 12. IN — India (Contemporary Sovereign Architectural Monograph)
  {
    iso2: 'IN', order: 12, layoutId: '12-in-dholpur-basalt-monograph',
    archetypeLabel: 'Contemporary Dholpur Sandstone & Basalt Architectural Monograph',
    mode: 'dark', shell: 'monograph_basalt', hero: 'borderless_monograph',
    charter: 'horizontal_monograph', territory: 'left_prose_right_map', franchise: 'monograph_hairline_4', gallery: 'staggered_museum_3',
    sectionOrder: ['charter', 'territory', 'franchise', 'gallery'],
    divider: 'single_hairline', map: 'dotted_matrix', chamber: 'bicameral_amphitheater',
    display: 'Cormorant', body: 'Inter',
    bg: '#101520', elev: '#182030', ink: '#F3ECE1', muted: '#B5ACA0', accent: '#C87D55', secondary: '#9BB0C9',
    headings: { charter: 'Marble Inlay, Jaali & Living Crafts', territory: 'Sacred Rivers & Regional Wonders', franchise: 'Architectural Heritage of India', gallery: 'Agra, Hampi & Jaipur Gallery' },
  },
  // 13. ID — Indonesia
  {
    iso2: 'ID', order: 13, layoutId: '13-id-andesite-bento',
    archetypeLabel: 'Volcanic Andesite & Warm Batik-Ochre Archipelago Bento',
    mode: 'dark', shell: 'bento_5_tile', hero: 'bento_5_above_fold',
    charter: 'archipelago_split', territory: 'bento_map_integrated', franchise: 'island_chain_cards', gallery: 'bento_inline_strip',
    sectionOrder: ['charter', 'franchise', 'gallery'],
    divider: 'chamfered_step', map: 'dotted_matrix', chamber: 'stepped_amphitheater',
    display: 'Playfair', body: 'PlusJakarta',
    bg: '#171410', elev: '#231E18', ink: '#F4EDE1', muted: '#C2B7A6', accent: '#E0A14A', secondary: '#67B8A8',
    headings: { charter: 'Batik Tulis & Gamelan Bronze', territory: 'Volcanic Peaks & Spice Islands', franchise: 'Across the Emerald Archipelago', gallery: 'Borobudur, Prambanan & Bali Views' },
  },
  // 14. IR — Iran
  {
    iso2: 'IR', order: 14, layoutId: '14-ir-isfahan-vaulted-chronicle',
    archetypeLabel: 'Isfahan Turquoise-Tile & Saffron-Parchment Vaulted Chronicle',
    mode: 'light', shell: 'vaulted_parchment_sticky', hero: 'sticky_monument_rail',
    charter: 'persian_timeline_scroll', territory: 'timeline_inline_seats', franchise: 'persian_stepped_rows', gallery: 'sticky_companion_3',
    sectionOrder: ['charter', 'territory', 'franchise', 'gallery'],
    divider: 'dotted_manuscript', map: 'dotted_matrix', chamber: 'iwan_dome_plan',
    display: 'InstrumentSerif', body: 'NotoSerif',
    bg: '#F4EBDB', elev: '#E8DCC6', ink: '#17292C', muted: '#4A5E61', accent: '#0E6B76', secondary: '#9E541B',
    headings: { charter: 'Haft-Rang Tile & Garden Symmetry', territory: 'Isfahan Bridges & Desert Oases', franchise: 'Persian Poetic Heritage', gallery: 'Persepolis & Turquoise Dome Plates' },
  },
  // 15. IQ — Iraq
  {
    iso2: 'IQ', order: 15, layoutId: '15-iq-mesopotamian-dual-track',
    archetypeLabel: 'Mesopotamian Lapis-Brick & Euphrates-Sand Dual-Track Ledger',
    mode: 'dark', shell: 'dual_track_ledger', hero: 'ziggurat_wide_banner',
    charter: 'cuneiform_dual_track', territory: 'dual_track_stepped', franchise: 'cuneiform_alternating', gallery: 'wide_ziggurat_3',
    sectionOrder: ['charter', 'territory', 'franchise', 'gallery'],
    divider: 'chamfered_step', map: 'blueprint_cadastre', chamber: 'iwan_dome_plan',
    display: 'Cinzel', body: 'Inter',
    bg: '#0C1628', elev: '#15243D', ink: '#F2E7D3', muted: '#B2B8C7', accent: '#E0B973', secondary: '#5FA8D3',
    headings: { charter: 'Marsh Reed Craft & Clay Antiquity', territory: 'Tigris–Euphrates Ancient Valleys', franchise: 'Twin-River Cultural Trail', gallery: 'Ur, Samarra & Ctesiphon Views' },
  },
  // 16. IL — Israel
  {
    iso2: 'IL', order: 16, layoutId: '16-il-jerusalem-swiss-brutalist',
    archetypeLabel: 'Jerusalem Honed-Limestone & Cobalt-Ink Swiss Brutalist Index',
    mode: 'light', shell: 'swiss_brutalist_index', hero: 'brutalist_top_grid',
    charter: 'swiss_table_01_04', territory: 'swiss_right_120_block', franchise: 'swiss_row_table', gallery: 'swiss_sharp_3',
    sectionOrder: ['charter', 'territory', 'franchise', 'gallery'],
    divider: 'thick_brutalist', map: 'blueprint_cadastre', chamber: 'rotunda_ring',
    display: 'SpaceGrotesk', body: 'SpaceGrotesk',
    bg: '#ECE9DF', elev: '#E0DBD0', ink: '#0E172A', muted: '#475569', accent: '#1D4ED8', secondary: '#0F4C81',
    headings: { charter: 'Dressed Limestone & Glass Craft', territory: 'Hill Ridges & Coastal Ruins', franchise: 'Mediterranean Stone Journey', gallery: 'Masada & Terraced Garden Plates' },
  },
  // 17. JP — Japan
  {
    iso2: 'JP', order: 17, layoutId: '17-jp-washi-byobu-screen',
    archetypeLabel: 'Handmade Washi Ivory & Sumi-Ink Folding Screen (Byobu)',
    mode: 'light', shell: 'byobu_folding_screen', hero: 'byobu_map_banner',
    charter: 'washi_prose_pairs', territory: 'panorama_top_map', franchise: 'staggered_vertical_rhythm', gallery: 'washi_spaced_3',
    sectionOrder: ['territory', 'charter', 'franchise', 'gallery'],
    divider: 'none_whitespace', map: 'hanko_ink', chamber: 'shoji_chamber',
    display: 'Shippori', body: 'NotoSerif',
    bg: '#F3EDE0', elev: '#E7DFCE', ink: '#1C1B19', muted: '#524E47', accent: '#9E2A2B', secondary: '#2F4858',
    headings: { charter: 'Washi Paper, Kintsugi & Hinoki', territory: 'Seasonal Sanctuaries & Peaks', franchise: 'Four Seasons of Craft', gallery: 'Kyoto, Himeji & Fuji Gallery' },
  },
  // 18. JO — Jordan
  {
    iso2: 'JO', order: 18, layoutId: '18-jo-petra-canyon-split',
    archetypeLabel: 'Petra Rose-Red Sandstone & Nabataean-Umber Canyon Split',
    mode: 'dark', shell: 'canyon_split_40_60', hero: 'canyon_40_60',
    charter: 'carved_decree_single', territory: 'canyon_single_ledger', franchise: 'carved_stone_rows', gallery: 'canyon_horizontal_3',
    sectionOrder: ['charter', 'territory', 'franchise', 'gallery'],
    divider: 'single_hairline', map: 'contour_rings', chamber: 'bicameral_amphitheater',
    display: 'Cormorant', body: 'Inter',
    bg: '#1F1311', elev: '#2D1C19', ink: '#F5E8E0', muted: '#CCB6AB', accent: '#E59578', secondary: '#E0BD80',
    headings: { charter: 'Sandstone Carving & Mosaic Floors', territory: 'Rose Canyons & Desert Valleys', franchise: 'Nabataean Heritage Path', gallery: 'Petra, Jerash & Wadi Rum Plates' },
  },
  // 19. KZ — Kazakhstan
  {
    iso2: 'KZ', order: 19, layoutId: '19-kz-steppe-horizon-stage',
    archetypeLabel: 'Steppe Sky-Cyan & Felt-Ivory Panoramic Horizon Stage',
    mode: 'light', shell: 'panoramic_horizon', hero: 'letterbox_telemetry',
    charter: 'ribbon_3_tile', territory: 'kz_morph_left_map_right', franchise: 'horizon_step_strip', gallery: 'steppe_panorama_3',
    sectionOrder: ['charter', 'territory', 'franchise', 'gallery'],
    divider: 'single_hairline', map: 'steppe_meridian', chamber: 'kurultai_morph',
    display: 'SpaceGrotesk', body: 'Inter',
    bg: '#DCEAF0', elev: '#CCE0E8', ink: '#0F222B', muted: '#374E58', accent: '#0B5E74', secondary: '#7D5410',
    headings: { charter: 'Felt Shyrdak & Silver Craft', territory: 'Steppe Canyons & Alpine Lakes', franchise: 'Wide-Horizon Silk Road Trail', gallery: 'Turkistan & Charyn Panorama' },
  },
  // 20. KW — Kuwait
  {
    iso2: 'KW', order: 20, layoutId: '20-kw-dhow-horizon-broadsheet',
    archetypeLabel: 'Gulf Pearl-Sand & Deep Navy Dhow-Horizon Broadsheet',
    mode: 'dark', shell: 'panoramic_horizon', hero: 'skyline_masthead_above',
    charter: 'dhow_2col_asym', territory: 'marine_2col_split', franchise: 'dhow_4step_ribbon', gallery: 'navy_wide_3',
    sectionOrder: ['charter', 'territory', 'franchise', 'gallery'],
    divider: 'double_editorial', map: 'compass_medallion', chamber: 'majlis_rosette',
    display: 'Playfair', body: 'Inter',
    bg: '#0C182B', elev: '#152640', ink: '#F3EEE3', muted: '#B4BFCE', accent: '#E2C07D', secondary: '#68B4C9',
    headings: { charter: 'Dhow Craft & Sadu Weaving', territory: 'Kuwait Bay & Coastal Islands', franchise: 'Maritime Heritage Path', gallery: 'Kuwait Towers & Cultural Views' },
  },
  // 21. KG — Kyrgyzstan
  {
    iso2: 'KG', order: 21, layoutId: '21-kg-tienshan-alpine-ledger',
    archetypeLabel: 'Tien-Shan Alpine-Snow & Crimson-Felt Mountain Ledger',
    mode: 'light', shell: 'alpine_mountain_ledger', hero: 'mountain_crest_center',
    charter: 'alpine_balanced_2col', territory: 'alpine_2col_right_map', franchise: 'alpine_grid_2x2', gallery: 'alpine_stepped_3',
    sectionOrder: ['charter', 'territory', 'franchise', 'gallery'],
    divider: 'dotted_manuscript', map: 'steppe_meridian', chamber: 'kurultai_morph',
    display: 'LibreBaskerville', body: 'Inter',
    bg: '#ECF1F4', elev: '#DFE6EB', ink: '#1B1F24', muted: '#4C5662', accent: '#A6212E', secondary: '#245873',
    headings: { charter: 'Shyrdak Felt & Yurt Lattice', territory: 'Tien-Shan Peaks & Alpine Seas', franchise: 'Nomadic Highland Journey', gallery: 'Burana & Issyk-Kul Gallery' },
  },
  // 22. LA — Laos
  {
    iso2: 'LA', order: 22, layoutId: '22-la-mekong-temple-colonnade',
    archetypeLabel: 'Mekong Silver-Mist & Naga-Gold Temple Colonnade',
    mode: 'dark', shell: 'temple_colonnade_3col', hero: 'three_pillar_opener',
    charter: 'colonnade_pillar', territory: 'colonnade_pillar_center', franchise: 'colonnade_pillar_right', gallery: 'river_tall_3',
    sectionOrder: ['charter', 'territory', 'franchise', 'gallery'],
    divider: 'vertical_column_rule', map: 'contour_rings', chamber: 'stepped_amphitheater',
    display: 'InstrumentSerif', body: 'Inter',
    bg: '#121A1E', elev: '#1C272D', ink: '#EEF1F2', muted: '#AEB8BF', accent: '#E0BD6E', secondary: '#80B7BF',
    headings: { charter: 'Gold Stencil & Handloom Silk', territory: 'Mekong Valleys & Emerald Falls', franchise: 'Quiet Temple Journey', gallery: 'Vientiane & Luang Prabang Views' },
  },
  // 23. LB — Lebanon
  {
    iso2: 'LB', order: 23, layoutId: '23-lb-baalbek-editorial-diptych',
    archetypeLabel: 'Baalbek Honey-Limestone & Phoenician-Cedar Editorial Diptych',
    mode: 'light', shell: 'editorial_diptych', hero: 'diptych_60_40',
    charter: 'centered_essay', territory: 'diptych_centered_split', franchise: 'editorial_2x2_open', gallery: 'roman_arcade_3',
    sectionOrder: ['charter', 'territory', 'franchise', 'gallery'],
    divider: 'double_editorial', map: 'dotted_matrix', chamber: 'iwan_dome_plan',
    display: 'Cormorant', body: 'NotoSerif',
    bg: '#F3EBD9', elev: '#E7DCC4', ink: '#251F17', muted: '#594D3E', accent: '#8F3227', secondary: '#265E46',
    headings: { charter: 'Cedar Marquetry & Phoenician Glass', territory: 'Coastal Ports & Cedar Valleys', franchise: 'Sunlit Levantine Heritage', gallery: 'Baalbek & Byblos Arcade Plates' },
  },
  // 24. MY — Malaysia
  {
    iso2: 'MY', order: 24, layoutId: '24-my-straits-split-essay',
    archetypeLabel: 'Straits Emerald-Jade & Songket-Brass Split-Screen Essay',
    mode: 'dark', shell: 'sticky_right_split', hero: 'pinned_right_essay',
    charter: 'scrolling_left_essay', territory: 'pinned_right_map', franchise: 'scrolling_chapter_rows', gallery: 'pinned_companion_3',
    sectionOrder: ['charter', 'franchise', 'gallery'],
    divider: 'single_hairline', map: 'blueprint_cadastre', chamber: 'rotunda_ring',
    display: 'Fraunces', body: 'Inter',
    bg: '#0B1815', elev: '#132722', ink: '#F2EFE6', muted: '#B2C2BC', accent: '#DFBA69', secondary: '#5AC0A8',
    headings: { charter: 'Pewter, Batik & Songket Craft', territory: 'Straits Ports & Borneo Peaks', franchise: 'Tropical Heritage Crossroads', gallery: 'Kuala Lumpur & Melaka Gallery' },
  },
  // 25. MV — Maldives
  {
    iso2: 'MV', order: 25, layoutId: '25-mv-coral-atoll-horizon',
    archetypeLabel: 'Coral-Lagoon Bioluminescent-Cyan & Ivory Atoll Horizon',
    mode: 'dark', shell: 'atoll_horizon', hero: 'floating_coral_full',
    charter: 'atoll_prose_band', territory: 'centered_circular_atoll', franchise: 'wave_spaced_4bands', gallery: 'atoll_floating_3',
    sectionOrder: ['territory', 'charter', 'franchise', 'gallery'],
    divider: 'gradient_fade', map: 'contour_rings', chamber: 'stepped_amphitheater',
    display: 'PlusJakarta', body: 'Inter',
    bg: '#081826', elev: '#10283E', ink: '#EFF6F9', muted: '#A9C2D1', accent: '#4FD1C5', secondary: '#F2D091',
    headings: { charter: 'Coral Stone & Turned Lacquer', territory: 'Twenty-Six Crystalline Atolls', franchise: 'Ocean Rhythm & Reef Life', gallery: 'Malé & Lagoon Sanctuary Views' },
  },
  // 26. MN — Mongolia
  {
    iso2: 'MN', order: 26, layoutId: '26-mn-eternal-blue-scroll',
    archetypeLabel: 'Eternal-Blue Steppe & Warm Felt-Ochre Wide Scroll',
    mode: 'dark', shell: 'panoramic_horizon', hero: 'nomad_wide_scroll',
    charter: 'nomad_3col_strip', territory: 'steppe_open_split', franchise: 'wide_3plus1_strip', gallery: 'contact_sheet_3',
    sectionOrder: ['charter', 'territory', 'franchise', 'gallery'],
    divider: 'none_whitespace', map: 'steppe_meridian', chamber: 'kurultai_morph',
    display: 'Cinzel', body: 'Inter',
    bg: '#0D192E', elev: '#162744', ink: '#F5EFE4', muted: '#B2C0D4', accent: '#E5AE5C', secondary: '#6FB7E8',
    headings: { charter: 'Morin Khuur & Felt Architecture', territory: 'Orkhon Valleys & Gobi Ridges', franchise: 'Eternal-Blue Steppe Journey', gallery: 'Erdene Zuu & Khövsgöl Contact Sheet' },
  },
  // 27. MM — Myanmar
  {
    iso2: 'MM', order: 27, layoutId: '27-mm-bagan-pagoda-stack',
    archetypeLabel: 'Bagan Stucco-Gold & Teak-Umber Tiered Pagoda Stack',
    mode: 'dark', shell: 'tier_pagoda_stack', hero: 'pagoda_silhouette_center',
    charter: 'pagoda_fade_band', territory: 'pagoda_fade_center', franchise: 'pagoda_fade_stack', gallery: 'pagoda_fade_3',
    sectionOrder: ['charter', 'territory', 'franchise', 'gallery'],
    divider: 'gradient_fade', map: 'contour_rings', chamber: 'stepped_amphitheater',
    display: 'Cormorant', body: 'Inter',
    bg: '#1C150F', elev: '#281F16', ink: '#F5ECDC', muted: '#C7B8A5', accent: '#E2B455', secondary: '#D98566',
    headings: { charter: 'Lacquerware & Gold-Leaf Craft', territory: 'Bagan Plains & Lake Gardens', franchise: 'Dawn Over Golden Spires', gallery: 'Shwedagon & Bagan Horizon Views' },
  },
  // 28. NP — Nepal
  {
    iso2: 'NP', order: 28, layoutId: '28-np-kathmandu-terraced-ridge',
    archetypeLabel: 'Kathmandu Carved-Wood & Rhododendron-Crimson Terraced Ridge',
    mode: 'light', shell: 'stepped_terraces', hero: 'stupa_diptych_split',
    charter: 'diagonal_stepped', territory: 'diagonal_territory', franchise: 'terraced_horizontal', gallery: 'ridge_horizontal_3',
    sectionOrder: ['charter', 'territory', 'franchise', 'gallery'],
    divider: 'chamfered_step', map: 'contour_rings', chamber: 'stepped_amphitheater',
    display: 'Fraunces', body: 'Inter',
    bg: '#F5ECDF', elev: '#E9DCCB', ink: '#261614', muted: '#5D403C', accent: '#A61C3C', secondary: '#6E4C1B',
    headings: { charter: 'Newar Woodcarving & Thangka', territory: 'Kathmandu Valley & Alpine Trails', franchise: 'Himalayan Sacred Passage', gallery: 'Boudhanath, Patan & Peaks' },
  },
  // 29. KP — North Korea
  {
    iso2: 'KP', order: 29, layoutId: '29-kp-paektu-monolith',
    archetypeLabel: 'Paektu Granite-Gray & Crimson-Slate Monumental Monolith',
    mode: 'dark', shell: 'monumental_monolith', hero: 'monolith_center',
    charter: 'monolith_single_col', territory: 'monolith_center_seats', franchise: 'monolith_stacked_rows', gallery: 'monolith_full_3',
    sectionOrder: ['charter', 'territory', 'franchise', 'gallery'],
    divider: 'thick_brutalist', map: 'hanko_ink', chamber: 'shoji_chamber',
    display: 'SpaceGrotesk', body: 'Inter',
    bg: '#050507', elev: '#111216', ink: '#ECEFF1', muted: '#A9B2BC', accent: '#DE6A6A', secondary: '#9BB0C1',
    headings: { charter: 'Celadon Ceramics & Granite Craft', territory: 'Crater Lakes & Mountain Ridges', franchise: 'Granite & Alpine Heritage', gallery: 'Mount Paektu & Kaesong Views' },
  },
  // 30. OM — Oman
  {
    iso2: 'OM', order: 30, layoutId: '30-om-frankincense-diwan',
    archetypeLabel: 'Dhofar Frankincense-Ivory & Khanjar-Silver Coastal Diwan',
    mode: 'light', shell: 'editorial_diptych', hero: 'coastal_45_55',
    charter: 'frankincense_3card', territory: 'map_right_council_left', franchise: 'frankincense_rows', gallery: 'ivory_row_3',
    sectionOrder: ['charter', 'territory', 'franchise', 'gallery'],
    divider: 'double_editorial', map: 'compass_medallion', chamber: 'majlis_rosette',
    display: 'Playfair', body: 'NotoSerif',
    bg: '#F2E9DC', elev: '#E6D9C7', ink: '#1B2226', muted: '#4E585E', accent: '#7D2E28', secondary: '#365863',
    headings: { charter: 'Silver Khanjar & Frankincense', territory: 'Oasis Forts & Limestone Wadis', franchise: 'Arabian Coastal Journey', gallery: 'Muscat & Nizwa Sanctuary Archive' },
  },
  // 31. PK — Pakistan
  {
    iso2: 'PK', order: 31, layoutId: '31-pk-multan-artisan-courtyard',
    archetypeLabel: 'Multan Cobalt-Glaze & Terracotta-Clay 60/40 Artisan Courtyard',
    mode: 'dark', shell: 'artisan_courtyard_60_40', hero: 'artisan_60_40_stack',
    charter: 'offset_courtyard', territory: 'multan_offset_split', franchise: 'courtyard_offset_2x2', gallery: 'cobalt_courtyard_3',
    sectionOrder: ['charter', 'territory', 'franchise', 'gallery'],
    divider: 'dotted_manuscript', map: 'dotted_matrix', chamber: 'iwan_dome_plan',
    display: 'InstrumentSerif', body: 'Inter',
    bg: '#0D1C31', elev: '#162C4A', ink: '#F4EDE1', muted: '#B4C1D1', accent: '#E0885B', secondary: '#6DB6EB',
    headings: { charter: 'Kashi Kari Tile & Ajrak Print', territory: 'Indus Plains & Karakoram Peaks', franchise: 'Mughal to Mountain Trail', gallery: 'Badshahi & Hunza Valley Plates' },
  },
  // 32. PS — Palestine
  {
    iso2: 'PS', order: 32, layoutId: '32-ps-olive-tatreez-folio',
    archetypeLabel: 'Olive-Grove Sage-Stone & Tatreez-Crimson Heritage Folio',
    mode: 'light', shell: 'olive_heritage_banner', hero: 'heritage_full_banner',
    charter: 'olive_narrative_left', territory: 'olive_right_map', franchise: 'tatreez_ruled_4', gallery: 'olive_plates_3',
    sectionOrder: ['charter', 'territory', 'franchise', 'gallery'],
    divider: 'dotted_manuscript', map: 'dotted_matrix', chamber: 'iwan_dome_plan',
    display: 'LibreBaskerville', body: 'NotoSerif',
    bg: '#ECEEE3', elev: '#DEE2D1', ink: '#1E241B', muted: '#4D5748', accent: '#9B2226', secondary: '#456133',
    headings: { charter: 'Tatreez Stitch & Olive Wood', territory: 'Terraced Hills & Desert Valleys', franchise: 'Enduring Stone Heritage', gallery: 'Battir & Mar Saba Gallery' },
  },
  // 33. PH — Philippines
  {
    iso2: 'PH', order: 33, layoutId: '33-ph-capiz-island-matrix',
    archetypeLabel: 'Capiz Mother-of-Pearl & Pacific-Sapphire Island Matrix',
    mode: 'light', shell: 'quadrant_matrix_4up', hero: 'quadrant_opener',
    charter: 'quadrant_tile', territory: 'quadrant_congress_tile', franchise: 'quadrant_ballot_tile', gallery: 'pearl_strip_3',
    sectionOrder: ['charter', 'territory', 'franchise', 'gallery'],
    divider: 'single_hairline', map: 'blueprint_cadastre', chamber: 'rotunda_ring',
    display: 'PlusJakarta', body: 'Inter',
    bg: '#ECF1F6', elev: '#DDE5EE', ink: '#132033', muted: '#475A72', accent: '#124E8A', secondary: '#9E3223',
    headings: { charter: 'Capiz Shell & Inabel Weaving', territory: 'Mountain Terraces & Coral Seas', franchise: 'Cordillera & Coastal Heritage Path', gallery: 'Banaue, Vigan & Lagoon Views' },
  },
  // 34. QA — Qatar
  {
    iso2: 'QA', order: 34, layoutId: '34-qa-gypsum-sticky-atlas',
    archetypeLabel: 'Doha Gypsum-White & Maroon-Pearl Sticky Atlas Split',
    mode: 'light', shell: 'sticky_left_pillar', hero: 'gypsum_pinned_opener',
    charter: 'gypsum_scroll_right', territory: 'sticky_left_shura_49', franchise: 'gypsum_scroll_steps', gallery: 'gypsum_wide_3',
    sectionOrder: ['charter', 'franchise', 'gallery'],
    divider: 'double_editorial', map: 'compass_medallion', chamber: 'majlis_rosette',
    display: 'Cinzel', body: 'Inter',
    bg: '#F3ECE8', elev: '#E6DCD6', ink: '#241418', muted: '#594248', accent: '#7D1935', secondary: '#5E4B23',
    headings: { charter: 'Gypsum Geometry & Dhow Roots', territory: 'Waterfront Museums & Forts', franchise: 'Doha Architectural Dialogue', gallery: 'MIA & Desert Rose Gallery' },
  },
  // 35. SA — Saudi Arabia
  {
    iso2: 'SA', order: 35, layoutId: '35-sa-tuwaiq-open-horizon',
    archetypeLabel: 'Najdi Tuwaiq-Sandstone & Obsidian-Gold Open Horizon',
    mode: 'dark', shell: 'open_desert_horizon', hero: 'tuwaiq_edge_horizon',
    charter: 'royal_decree_banner', territory: 'open_saudi_map_151', franchise: 'desert_4col_strip', gallery: 'obsidian_horizon_3',
    sectionOrder: ['charter', 'territory', 'franchise', 'gallery'],
    divider: 'none_whitespace', map: 'compass_medallion', chamber: 'majlis_rosette',
    display: 'Cinzel', body: 'Inter',
    bg: '#14110E', elev: '#211C17', ink: '#F5EDE0', muted: '#C4B7A4', accent: '#DFB667', secondary: '#D48A62',
    headings: { charter: 'Sadu Weaving & Al-Qatt Art', territory: 'Najdi Oases & Canyon Tombs', franchise: 'Arabian Heritage Horizons', gallery: 'Hegra, Diriyah & Al-Balad Views' },
  },
  // 36. SG — Singapore
  {
    iso2: 'SG', order: 36, layoutId: '36-sg-peranakan-swiss-bento',
    archetypeLabel: 'Peranakan Porcelain-Mint & Charcoal Swiss Bento',
    mode: 'dark', shell: 'split_catalogue_50_50', hero: 'swiss_bento_50_50',
    charter: 'swiss_table_01_03', territory: 'swiss_right_block', franchise: 'swiss_clean_4row', gallery: 'swiss_bento_3',
    sectionOrder: ['charter', 'territory', 'franchise', 'gallery'],
    divider: 'single_hairline', map: 'blueprint_cadastre', chamber: 'rotunda_ring',
    display: 'SpaceGrotesk', body: 'Inter',
    bg: '#11181A', elev: '#1A2528', ink: '#EDF5F3', muted: '#A9BDB9', accent: '#6BD4C1', secondary: '#E59595',
    headings: { charter: 'Peranakan Tile & Tropical Glass', territory: 'Sky Gardens & Pastel Lanes', franchise: 'Garden City Craft Story', gallery: 'Marina Bay & Heritage Bento' },
  },
  // 37. KR — South Korea
  {
    iso2: 'KR', order: 37, layoutId: '37-kr-celadon-hanji-grid',
    archetypeLabel: 'Celadon-Jade & Hanji-Cream Editorial Grid',
    mode: 'light', shell: 'celadon_hanji_grid', hero: 'celadon_2_photo',
    charter: 'hanji_clean_2col', territory: 'top_wide_peninsula_map', franchise: 'hanji_2x2_cards', gallery: 'celadon_3_clean',
    sectionOrder: ['territory', 'charter', 'franchise', 'gallery'],
    divider: 'single_hairline', map: 'hanko_ink', chamber: 'shoji_chamber',
    display: 'PlusJakarta', body: 'NotoSerif',
    bg: '#EAF1EC', elev: '#DCE6DF', ink: '#17211E', muted: '#465752', accent: '#256058', secondary: '#8E323C',
    headings: { charter: 'Celadon Jade & Hanji Paper', territory: 'Palace Courts & Volcanic Peaks', franchise: 'Harmony of Timber & Stone', gallery: 'Gyeongbokgung & Bulguksa Views' },
  },
  // 38. LK — Sri Lanka
  {
    iso2: 'LK', order: 38, layoutId: '38-lk-kandyan-moonstone-gallery',
    archetypeLabel: 'Kandyan Brass-Gold & Cinnamon-Teak Moonstone Gallery',
    mode: 'dark', shell: 'moonstone_alternating', hero: 'moonstone_center',
    charter: 'moonstone_alternating', territory: 'moonstone_split_right', franchise: 'kandyan_2col_rows', gallery: 'moonstone_3_frame',
    sectionOrder: ['charter', 'territory', 'franchise', 'gallery'],
    divider: 'chamfered_step', map: 'contour_rings', chamber: 'stepped_amphitheater',
    display: 'Playfair', body: 'Inter',
    bg: '#1A130D', elev: '#271D14', ink: '#F5ECE0', muted: '#C7B8A6', accent: '#E4BA66', secondary: '#DE8866',
    headings: { charter: 'Brassware, Lacquer & Handloom', territory: 'Rock Citadels & Tea Highlands', franchise: 'Island Cultural Triangle', gallery: 'Sigiriya, Galle & Nine Arches' },
  },
  // 39. SY — Syria
  {
    iso2: 'SY', order: 39, layoutId: '39-sy-damascene-ablaq-chronicle',
    archetypeLabel: 'Damascene Ivory-and-Basalt Striped Ablaq Chronicle',
    mode: 'dark', shell: 'ablaq_striped_bands', hero: 'ablaq_band_hero',
    charter: 'ablaq_ivory_band', territory: 'ablaq_basalt_band', franchise: 'ablaq_contrast_band', gallery: 'ablaq_3_band',
    sectionOrder: ['charter', 'territory', 'franchise', 'gallery'],
    divider: 'thick_brutalist', map: 'dotted_matrix', chamber: 'iwan_dome_plan',
    display: 'InstrumentSerif', body: 'Inter',
    bg: '#161412', elev: '#23201C', ink: '#F4F1EA', muted: '#C0B9AD', accent: '#DFBA75', secondary: '#80BCC2',
    headings: { charter: 'Damascene Inlay & Brocade Silk', territory: 'Striped Stone & Desert Avenues', franchise: 'Layered Caravan Heritage', gallery: 'Umayyad & Palmyra Band' },
  },
  // 40. TJ — Tajikistan
  {
    iso2: 'TJ', order: 40, layoutId: '40-tj-pamir-glacier-split',
    archetypeLabel: 'Pamir Glacier-Blue & Chakan-Crimson High-Altitude Split',
    mode: 'light', shell: 'sticky_left_split', hero: 'glacier_sticky_42',
    charter: 'glacier_scroll_right', territory: 'glacier_sticky_left', franchise: 'glacier_chapter_rows', gallery: 'glacier_3_stack',
    sectionOrder: ['charter', 'franchise', 'gallery'],
    divider: 'dotted_manuscript', map: 'steppe_meridian', chamber: 'kurultai_morph',
    display: 'NotoSerif', body: 'Inter',
    bg: '#EAF1F7', elev: '#DCE6EF', ink: '#142333', muted: '#475B6E', accent: '#1B5E8A', secondary: '#9E263B',
    headings: { charter: 'Chakan Stitch & Cedar Carving', territory: 'Pamir Peaks & Glacial Lakes', franchise: 'Roof-of-the-World Trail', gallery: 'Iskanderkul & Hisor Plates' },
  },
  // 41. TH — Thailand
  {
    iso2: 'TH', order: 41, layoutId: '41-th-benjarong-temple-gallery',
    archetypeLabel: 'Royal Benjarong-Gold & Indigo-Silk Temple Gallery',
    mode: 'dark', shell: 'benjarong_temple_gallery', hero: 'benjarong_3_cascade',
    charter: 'golden_rule_center', territory: 'map_left_500_right', franchise: 'silk_horizontal_4', gallery: 'temple_3_gold',
    sectionOrder: ['charter', 'territory', 'franchise', 'gallery'],
    divider: 'double_editorial', map: 'contour_rings', chamber: 'stepped_amphitheater',
    display: 'Cormorant', body: 'NotoSerif',
    bg: '#111629', elev: '#1B223E', ink: '#F5EFE3', muted: '#BAC0D4', accent: '#E5BF64', secondary: '#E08498',
    headings: { charter: 'Benjarong Porcelain & Gold Leaf', territory: 'River Spires & Karst Bays', franchise: 'Golden Siamese Journey', gallery: 'Wat Arun, Ayutthaya & Bay' },
  },
  // 42. TL — Timor-Leste
  {
    iso2: 'TL', order: 42, layoutId: '42-tl-tais-coastal-split',
    archetypeLabel: 'Tais Woven-Terracotta & Timor-Sea Teal Coastal Split',
    mode: 'dark', shell: 'editorial_diptych', hero: 'tais_55_45',
    charter: 'tais_3col_strip', territory: 'tais_inline_65_strip', franchise: 'tais_stepped_4', gallery: 'coastal_wide_3',
    sectionOrder: ['charter', 'territory', 'franchise', 'gallery'],
    divider: 'chamfered_step', map: 'contour_rings', chamber: 'stepped_amphitheater',
    display: 'Fraunces', body: 'Inter',
    bg: '#0D2024', elev: '#153137', ink: '#F3EEE6', muted: '#B2C6CA', accent: '#E58E63', secondary: '#67C9C0',
    headings: { charter: 'Tais Handloom Weaving', territory: 'Coastal Capes & Coral Reefs', franchise: 'Timor Island Heritage', gallery: 'Cristo Rei & Atauro Plates' },
  },
  // 43. TM — Turkmenistan
  {
    iso2: 'TM', order: 43, layoutId: '43-tm-ashgabat-white-marble',
    archetypeLabel: 'Ashgabat White-Marble & Tekke-Crimson Axial Monument',
    mode: 'light', shell: 'axial_white_marble', hero: 'marble_axial_center',
    charter: 'marble_axial_center', territory: 'marble_axial_seats', franchise: 'marble_axial_rows', gallery: 'marble_axial_3',
    sectionOrder: ['charter', 'territory', 'franchise', 'gallery'],
    divider: 'single_hairline', map: 'steppe_meridian', chamber: 'kurultai_morph',
    display: 'Cinzel', body: 'Inter',
    bg: '#FAF9F6', elev: '#EFECE5', ink: '#1E1F22', muted: '#52545A', accent: '#9B1B30', secondary: '#735B24',
    headings: { charter: 'Tekke Carpet & Marble Craft', territory: 'White City & Oasis Ruins', franchise: 'Silk Road Marble Axis', gallery: 'Ashgabat & Ancient Merv Views' },
  },
  // 44. TR — Turkey
  {
    iso2: 'TR', order: 44, layoutId: '44-tr-iznik-bosphorus-broadsheet',
    archetypeLabel: 'Iznik Tulip-Turquoise & Bosphorus-Slate Modernist Broadsheet',
    mode: 'dark', shell: 'broadsheet_gazette', hero: 'bosphorus_masthead',
    charter: 'iznik_3col_paper', territory: 'left_600_right_map', franchise: 'bosphorus_horizontal_reel', gallery: 'bosphorus_3_wide',
    sectionOrder: ['charter', 'territory', 'franchise', 'gallery'],
    divider: 'vertical_column_rule', map: 'blueprint_cadastre', chamber: 'rotunda_ring',
    display: 'Playfair', body: 'Inter',
    bg: '#0F1924', elev: '#182737', ink: '#F4F1EC', muted: '#B1C0CC', accent: '#56C4C8', secondary: '#E57A7A',
    headings: { charter: 'Iznik Ceramics & Ebru Paper', territory: 'Bosphorus Straits & Tuff Valleys', franchise: 'Bridge of Anatolia & Light', gallery: 'Hagia Sophia & Cappadocia' },
  },
  // 45. AE — United Arab Emirates
  {
    iso2: 'AE', order: 45, layoutId: '45-ae-liwa-split-panorama',
    archetypeLabel: 'Liwa Dune-Gold & Arabian-Gulf Midnight Split Panorama',
    mode: 'dark', shell: 'panoramic_horizon', hero: 'liwa_floating_bl',
    charter: 'liwa_split_left', territory: 'liwa_right_map_40', franchise: 'gulf_4_inline', gallery: 'liwa_strip_3',
    sectionOrder: ['charter', 'territory', 'franchise', 'gallery'],
    divider: 'gradient_fade', map: 'compass_medallion', chamber: 'majlis_rosette',
    display: 'SpaceGrotesk', body: 'Inter',
    bg: '#0A1322', elev: '#132238', ink: '#F5EFE4', muted: '#B2BDD0', accent: '#E5BA68', secondary: '#5FAFD1',
    headings: { charter: 'Tallie Trim & Wind-Tower Craft', territory: 'Desert Dunes & Marble Bays', franchise: 'Oasis to Skyline Journey', gallery: 'Sheikh Zayed & Louvre Views' },
  },
  // 46. UZ — Uzbekistan
  {
    iso2: 'UZ', order: 46, layoutId: '46-uz-registan-lapis-triptych',
    archetypeLabel: 'Samarkand Registan-Lapis & Ochre-Mosaic Triptych',
    mode: 'dark', shell: 'triptych_hero_grid', hero: 'registan_3_triptych',
    charter: 'registan_top_timeline', territory: 'uz_left_150_right_map', franchise: 'mosaic_4_row', gallery: 'registan_3_mosaic',
    sectionOrder: ['charter', 'territory', 'franchise', 'gallery'],
    divider: 'dotted_manuscript', map: 'steppe_meridian', chamber: 'kurultai_morph',
    display: 'LibreBaskerville', body: 'Inter',
    bg: '#0D1C32', elev: '#162C4C', ink: '#F5EFE2', muted: '#B6C4D6', accent: '#5EC2E6', secondary: '#E5BD6A',
    headings: { charter: 'Rishtan Glaze & Suzani Silk', territory: 'Timurid Squares & Walled Oases', franchise: 'Heart of the Silk Road', gallery: 'Registan & Shah-i-Zinda Views' },
  },
  // 47. VN — Vietnam
  {
    iso2: 'VN', order: 47, layoutId: '47-vn-dongson-scroll-ledger',
    archetypeLabel: 'Dong-Son Bronze-Olive & Lacquer-Crimson Scroll Ledger',
    mode: 'dark', shell: 'dong_son_rail_ledger', hero: 'lacquer_rail_wide',
    charter: 'dong_son_2col', territory: 'vn_2col_34_div', franchise: 'dong_son_staggered_4', gallery: 'lacquer_3_strip',
    sectionOrder: ['charter', 'territory', 'franchise', 'gallery'],
    divider: 'single_hairline', map: 'hanko_ink', chamber: 'shoji_chamber',
    display: 'InstrumentSerif', body: 'Inter',
    bg: '#191612', elev: '#26211B', ink: '#F4ECE0', muted: '#C4BAA8', accent: '#DF9B57', secondary: '#D96E6E',
    headings: { charter: 'Son Mai Lacquer & Silk Lanterns', territory: 'Karst Bays & Imperial Moats', franchise: 'Jade Water Heritage Trail', gallery: 'Hạ Long, Huế & Hội An' },
  },
  // 48. YE — Yemen
  {
    iso2: 'YE', order: 48, layoutId: '48-ye-sanaa-tower-folio',
    archetypeLabel: 'Sana’a Qamariya-Ochre & Basalt-Brick Tower Folio',
    mode: 'dark', shell: 'tower_folio_stack', hero: 'sanaa_tall_left_tower',
    charter: 'tower_stacked_right', territory: 'tower_right_stack', franchise: 'sanaa_compact_stack', gallery: 'tower_stack_3',
    sectionOrder: ['charter', 'territory', 'franchise', 'gallery'],
    divider: 'chamfered_step', map: 'compass_medallion', chamber: 'iwan_dome_plan',
    display: 'Cormorant', body: 'Inter',
    bg: '#19130F', elev: '#271E18', ink: '#F4EAE0', muted: '#C6B6A6', accent: '#E5A85F', secondary: '#9CB8C9',
    headings: { charter: 'Qamariya Glass & Silverwork', territory: 'Tower Cities & Island Cliffs', franchise: 'Earth & Alabaster Heritage', gallery: 'Sana’a, Shibam & Socotra' },
  },
]

function buildAltPalette(primaryMode: CountrySurfaceMode, raw: RawCountryDef): CountryPalette {
  if (primaryMode === 'dark') {
    // Provide a crisp daylight alternate matching the country's accent hue
    return buildPalette('#F1ECE2', '#E5DDD0', '#16191F', '#4A5260', raw.accent, raw.secondary, false)
  }
  // Provide a deep atmospheric night alternate matching the country's accent hue
  return buildPalette('#111620', '#1B2332', '#F3EFE7', '#B2BCCB', raw.accent, raw.secondary, true)
}

export const ALL_COUNTRY_SPECS_48: CountryLayoutSpec[] = RAW_SPECS.map((r) => {
  const disp = DISPLAY_FONTS[r.display]
  const body = BODY_FONTS[r.body]
  const palette = buildPalette(r.bg, r.elev, r.ink, r.muted, r.accent, r.secondary, r.mode === 'dark')
  const altPalette = buildAltPalette(r.mode, r)
  const signature = [
    r.layoutId,
    r.shell,
    r.hero,
    r.charter,
    r.territory,
    r.franchise,
    r.gallery,
    r.sectionOrder.join('>'),
    r.divider,
    r.map,
    disp.name,
    r.mode,
  ].join('|')

  return {
    iso2: r.iso2,
    order: r.order,
    layoutId: r.layoutId,
    archetypeLabel: r.archetypeLabel,
    surfaceMode: r.mode,
    shellKind: r.shell,
    heroVariant: r.hero,
    charterVariant: r.charter,
    territoryVariant: r.territory,
    franchiseVariant: r.franchise,
    galleryVariant: r.gallery,
    sectionOrder: r.sectionOrder,
    dividerStyle: r.divider,
    mapStyle: r.map,
    chamberVariant: r.chamber,
    displayFontName: disp.name,
    displayFontStack: disp.stack,
    bodyFontName: body.name,
    bodyFontStack: body.stack,
    palette,
    altPalette,
    headings: r.headings,
    signature,
  }
})

export const COUNTRY_SPEC_MAP = new Map<string, CountryLayoutSpec>(
  ALL_COUNTRY_SPECS_48.map((s) => [s.iso2, s])
)

export const ALL_SPEC_ISO2 = ALL_COUNTRY_SPECS_48.map((s) => s.iso2)

export function getCountrySpec(iso2: string): CountryLayoutSpec {
  return COUNTRY_SPEC_MAP.get(iso2.toUpperCase()) ?? ALL_COUNTRY_SPECS_48[0]
}
