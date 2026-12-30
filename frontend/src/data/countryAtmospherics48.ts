export type AtmosphericParticleKind =
  // Botanical blossoms, petals & leaves (rendered with crisp vector/bezier curves)
  | 'sakura_petal'
  | 'meihua_blossom'
  | 'mugunghwa_petal'
  | 'ginkgo_leaf'
  | 'lotus_petal'
  | 'marigold_petal'
  | 'blue_poppy'
  | 'rhododendron'
  | 'rose_petal'
  | 'jasmine_star'
  | 'tulip_petal'
  | 'hibiscus_petal'
  | 'orchid_petal'
  | 'frangipani'
  | 'golden_shower'
  | 'pomegranate_petal'
  | 'cedar_needle'
  | 'almond_apricot'
  | 'water_lily'
  | 'olive_leaf'
  | 'peach_hoa_dao'
  | 'aigul_petal'
  | 'cotton_boll'
  | 'pine_wing'
  // Fine crystal & mineral motifs
  | 'snow_crystal'
  | 'star_mote'
  | 'pollen_mote'
  | 'prism_glint'
  | 'cobalt_glint'
  | 'plankton_spark'
  | 'light_shaft'
  | 'mist_ribbon'
  | 'sand_ribbon'
  | 'heat_shimmer'
  | 'incense_wisp'
  | 'prayer_ribbon'
  | 'lantern_ember'
  | 'firefly_glow'
  | 'monsoon_ripple'
  | 'caustic_wave'
  | 'flame_ember'
  | 'silk_thread'
  | 'steppe_cloud'

export type MotionDriftMode = 'fall' | 'rise' | 'drift_right' | 'drift_left' | 'pulse' | 'wave' | 'cascade'

export interface AtmosphericLayerSpec {
  id: string
  kind: AtmosphericParticleKind
  /** 18–24 small delicate clearly visible elements */
  count: number
  /** Primary & secondary pigment colors on light surfaces */
  colorsLight: string[]
  /** Primary & secondary pigment colors on dark surfaces */
  colorsDark: string[]
  /** Min/max base radius or scale in CSS px (7px–12px delicate organic scale) */
  sizeRange: [number, number]
  /** Calm ambient speed multiplier */
  speed: number
  /** Clearly visible soft opacity [0.34, 0.48] (attenuated behind dense center text!) */
  alphaRange: [number, number]
  /** Single calm downward/horizontal drift direction */
  drift: MotionDriftMode
  /** Gentle sinusoidal breeze sway amplitude */
  sway: number
  /** Angular rotation speed scale */
  spin: number
}

export interface CountryAtmosphericProfile {
  iso2: string
  signatureName: string
  /** Strictly 1 cohesive, clearly visible authentic cultural motif per country */
  layers: AtmosphericLayerSpec[]
}

const single = (
  id: string,
  kind: AtmosphericParticleKind,
  count: number,
  colorsLight: string[],
  colorsDark: string[],
  drift: MotionDriftMode = 'fall',
  sizeRange: [number, number] = [7, 12],
  speed = 1.0,
  sway = 0.35,
  spin = 0.42,
  alphaRange: [number, number] = [0.34, 0.48]
): AtmosphericLayerSpec[] => [
  {
    id,
    kind,
    count: Math.min(24, Math.max(18, count)),
    colorsLight,
    colorsDark,
    sizeRange,
    speed,
    alphaRange,
    drift,
    sway,
    spin,
  },
]

/**
 * 48 authentic, single-motif cultural falling/drifting animations.
 * - ZERO mixed clashing layers (e.g., IN = pink-gold Sacred Lotus petals ONLY!).
 * - 18–24 small delicate elements (7px–12px crisp organic bezier petals/flakes/crystals).
 * - Clearly visible soft opacity (0.34–0.48), smoothly fading to ~0.18 behind center reading prose.
 * - Gentle peaceful drift (vy: 0.35–0.65 px/frame) with sinusoidal breeze sway at 60 FPS.
 */
export const COUNTRY_ATMOSPHERICS_48: Record<string, CountryAtmosphericProfile> = {
  // ── EAST ASIA (5) ───────────────────────────────────────────────────────────
  JP: {
    iso2: 'JP',
    signatureName: 'Somei-Yoshino Sakura Petals',
    layers: single('jp-sakura', 'sakura_petal', 22, ['#d9718e', '#e88ca5'], ['#ffd1de', '#f7b2c4'], 'fall', [7.5, 11.5], 0.95, 0.38, 0.42),
  },
  CN: {
    iso2: 'CN',
    signatureName: 'Crimson Meihua Plum Blossoms',
    layers: single('cn-meihua', 'meihua_blossom', 20, ['#b91c1c', '#dc2626'], ['#fca5a5', '#f87171'], 'fall', [7.5, 11.5], 0.92, 0.34, 0.38),
  },
  KR: {
    iso2: 'KR',
    signatureName: 'Goryeo Golden Ginkgo Leaves',
    layers: single('kr-ginkgo', 'ginkgo_leaf', 20, ['#b88918', '#cfa028'], ['#f5d77a', '#e8c456'], 'fall', [8, 12], 0.9, 0.38, 0.44),
  },
  MN: {
    iso2: 'MN',
    signatureName: 'Steppe Edelweiss Snow Crystals',
    layers: single('mn-snow', 'snow_crystal', 22, ['#3b648f', '#6088b5'], ['#e0f2fe', '#f8fafc'], 'drift_right', [7, 11], 1.05, 0.32, 0.36),
  },
  KP: {
    iso2: 'KP',
    signatureName: 'Baekdu Alpine Pine-Wing Seeds',
    layers: single('kp-pine', 'pine_wing', 19, ['#475569', '#64748b'], ['#cbd5e1', '#e2e8f0'], 'fall', [7.5, 11.5], 0.95, 0.35, 0.46),
  },

  // ── SOUTH ASIA (8) ──────────────────────────────────────────────────────────
  IN: {
    iso2: 'IN',
    signatureName: 'Delicate Pink-Gold Sacred Lotus Petals',
    layers: single('in-lotus', 'lotus_petal', 22, ['#c4516e', '#d69232'], ['#f7a8be', '#f2cf84'], 'fall', [8, 12], 0.92, 0.36, 0.4),
  },
  BT: {
    iso2: 'BT',
    signatureName: 'Himalayan Blue Poppy Petals',
    layers: single('bt-poppy', 'blue_poppy', 20, ['#1d4ed8', '#2563eb'], ['#93c5fd', '#bfdbfe'], 'fall', [7.5, 11.5], 0.9, 0.35, 0.38),
  },
  NP: {
    iso2: 'NP',
    signatureName: 'Himalayan Alpine Snow Crystals',
    layers: single('np-snow', 'snow_crystal', 22, ['#475569', '#64748b'], ['#f8fafc', '#e2e8f0'], 'fall', [7, 11], 0.94, 0.34, 0.4),
  },
  MV: {
    iso2: 'MV',
    signatureName: 'Finifenmaa Coral-Lagoon Rose Petals',
    layers: single('mv-rose', 'rose_petal', 19, ['#be185d', '#e11d48'], ['#f9a8d4', '#fda4af'], 'drift_right', [7, 11], 0.88, 0.35, 0.36),
  },
  PK: {
    iso2: 'PK',
    signatureName: 'White Jasmine & Cobalt Star Blossoms',
    layers: single('pk-jasmine', 'jasmine_star', 21, ['#1b4982', '#3a6ba8'], ['#f8fafc', '#bfdbfe'], 'fall', [7.5, 11.5], 0.9, 0.34, 0.38),
  },
  BD: {
    iso2: 'BD',
    signatureName: 'Shapla Water-Lily Petals',
    layers: single('bd-shapla', 'water_lily', 20, ['#be123c', '#0f766e'], ['#fda4af', '#f8fafc'], 'fall', [7.5, 11.5], 0.88, 0.33, 0.34),
  },
  LK: {
    iso2: 'LK',
    signatureName: 'Nil Manel Blue Water-Lily Petals',
    layers: single('lk-lily', 'water_lily', 20, ['#1d4ed8', '#6d28d9'], ['#93c5fd', '#c4b5fd'], 'cascade', [7.5, 11.5], 0.9, 0.34, 0.35),
  },
  AF: {
    iso2: 'AF',
    signatureName: 'Bamyan Wild Tulip Petals',
    layers: single('af-tulip', 'tulip_petal', 20, ['#991b1b', '#1e3f8a'], ['#fca5a5', '#93c5fd'], 'drift_right', [7.5, 11.5], 0.95, 0.36, 0.42),
  },

  // ── WEST ASIA (19) ──────────────────────────────────────────────────────────
  SA: {
    iso2: 'SA',
    signatureName: 'Fine Golden Desert Wind-Sand Crystals',
    layers: single('sa-sand', 'star_mote', 22, ['#a66b28', '#c48636'], ['#f5d28e', '#eab875'], 'drift_right', [7, 10.5], 1.0, 0.32, 0.3),
  },
  JO: {
    iso2: 'JO',
    signatureName: 'Petra Black-Iris Velvet Petals',
    layers: single('jo-iris', 'rose_petal', 20, ['#5c2a6b', '#8f3624'], ['#d8b4fe', '#f0a48c'], 'fall', [7.5, 11.5], 0.9, 0.34, 0.38),
  },
  AE: {
    iso2: 'AE',
    signatureName: 'Gulf Pearl-Nacre Crystals',
    layers: single('ae-pearl', 'prism_glint', 20, ['#7a5424', '#1b5259'], ['#fef3c7', '#e6c285'], 'fall', [7, 10.5], 0.88, 0.3, 0.34),
  },
  OM: {
    iso2: 'OM',
    signatureName: 'Jebel Akhdar Damask Rose Petals',
    layers: single('om-rose', 'rose_petal', 20, ['#be185d', '#9f1239'], ['#fda4af', '#f9a8d4'], 'fall', [7.5, 11.5], 0.9, 0.34, 0.38),
  },
  IR: {
    iso2: 'IR',
    signatureName: 'Gol-e-Mohammadi Shiraz Rose Petals',
    layers: single('ir-rose', 'rose_petal', 22, ['#9f1239', '#0b5e73'], ['#f9a8d4', '#fda4af'], 'cascade', [7.5, 11.5], 0.92, 0.36, 0.4),
  },
  TR: {
    iso2: 'TR',
    signatureName: 'Ottoman Pointed Tulip Petals',
    layers: single('tr-tulip', 'tulip_petal', 21, ['#942828', '#134a70'], ['#f0948e', '#7cc6eb'], 'fall', [7.5, 11.5], 0.94, 0.36, 0.4),
  },
  LB: {
    iso2: 'LB',
    signatureName: 'Mount Lebanon Cedar Needles',
    layers: single('lb-cedar', 'cedar_needle', 20, ['#1e4d36', '#2a5440'], ['#86efac', '#bbf7d0'], 'fall', [8, 12], 0.92, 0.36, 0.44),
  },
  AZ: {
    iso2: 'AZ',
    signatureName: 'Caspian Pomegranate Blossoms',
    layers: single('az-pomegranate', 'pomegranate_petal', 20, ['#991b1b', '#be123c'], ['#fda4af', '#f87171'], 'fall', [7.5, 11.5], 0.92, 0.34, 0.38),
  },
  QA: {
    iso2: 'QA',
    signatureName: 'Doha Desert Rose Petals',
    layers: single('qa-rose', 'rose_petal', 19, ['#6e1f36', '#9d174d'], ['#f29eb5', '#fbcfe8'], 'drift_left', [7, 11], 0.88, 0.34, 0.36),
  },
  KW: {
    iso2: 'KW',
    signatureName: 'Arabian Gulf Amber Wind-Crystals',
    layers: single('kw-crystal', 'star_mote', 19, ['#5e3d22', '#8c5e34'], ['#e0bc8b', '#fde68a'], 'drift_left', [7, 10.5], 0.96, 0.32, 0.3),
  },
  BH: {
    iso2: 'BH',
    signatureName: 'Dilmun Pomegranate Blossom Petals',
    layers: single('bh-petal', 'pomegranate_petal', 19, ['#8b2c22', '#b91c1c'], ['#fca5a5', '#f2a08d'], 'drift_right', [7, 11], 0.9, 0.32, 0.36),
  },
  IQ: {
    iso2: 'IQ',
    signatureName: 'Tigris-Euphrates Lapis Crystals',
    layers: single('iq-lapis', 'cobalt_glint', 20, ['#164682', '#8a6318'], ['#78b4f5', '#ecc46e'], 'fall', [7, 10.5], 0.88, 0.3, 0.32),
  },
  SY: {
    iso2: 'SY',
    signatureName: 'Damask Jasmine Star Blossoms',
    layers: single('sy-jasmine', 'jasmine_star', 20, ['#5c3b24', '#85603f'], ['#fefce8', '#e6bf92'], 'fall', [7.5, 11], 0.9, 0.34, 0.38),
  },
  YE: {
    iso2: 'YE',
    signatureName: 'Socotra Amber Qamariya Crystals',
    layers: single('ye-prism', 'prism_glint', 20, ['#8f3e14', '#20575e'], ['#f2bc73', '#7bcfd6'], 'drift_left', [7, 10.5], 0.92, 0.32, 0.34),
  },
  PS: {
    iso2: 'PS',
    signatureName: 'Levantine Olive-Leaf Drift',
    layers: single('ps-olive', 'olive_leaf', 20, ['#355436', '#4d7c0f'], ['#97c998', '#bef264'], 'fall', [7.5, 11.5], 0.92, 0.35, 0.42),
  },
  IL: {
    iso2: 'IL',
    signatureName: 'Jerusalem Almond Blossom Petals',
    layers: single('il-almond', 'almond_apricot', 20, ['#1e4670', '#7f5f2f'], ['#fef3c7', '#e0f2fe'], 'fall', [7.5, 11], 0.9, 0.34, 0.38),
  },
  AM: {
    iso2: 'AM',
    signatureName: 'Ararat Apricot Blossom Flakes',
    layers: single('am-apricot', 'almond_apricot', 21, ['#b45309', '#82322d'], ['#fed7aa', '#eb9f99'], 'drift_right', [7.5, 11.5], 0.94, 0.34, 0.4),
  },
  GE: {
    iso2: 'GE',
    signatureName: 'Caucasus Amber Vine-Leaves',
    layers: single('ge-leaf', 'ginkgo_leaf', 19, ['#7d2828', '#735720'], ['#e3c37f', '#ee9e96'], 'drift_right', [7.5, 11.5], 0.9, 0.34, 0.4),
  },
  CY: {
    iso2: 'CY',
    signatureName: 'Mediterranean Olive-Leaf Drift',
    layers: single('cy-olive', 'olive_leaf', 19, ['#1e4c7a', '#3f6212'], ['#8bc0f0', '#bef264'], 'drift_left', [7.5, 11], 0.88, 0.34, 0.38),
  },

  // ── SOUTHEAST ASIA (11) ─────────────────────────────────────────────────────
  TH: {
    iso2: 'TH',
    signatureName: 'Ratchaphruek Golden Shower Petals',
    layers: single('th-shower', 'golden_shower', 22, ['#b47a0a', '#ca8a04'], ['#fde047', '#facc15'], 'cascade', [7.5, 11.5], 0.95, 0.35, 0.4),
  },
  VN: {
    iso2: 'VN',
    signatureName: 'Peach Hoa Đào Blossoms',
    layers: single('vn-peach', 'peach_hoa_dao', 21, ['#be2866', '#db2777'], ['#f9a8d4', '#fbcfe8'], 'fall', [7.5, 11.5], 0.92, 0.36, 0.4),
  },
  ID: {
    iso2: 'ID',
    signatureName: 'White-Gold Melati Jasmine Blossoms',
    layers: single('id-melati', 'jasmine_star', 22, ['#9a6c2e', '#6b4226'], ['#fef9e7', '#f3d999'], 'fall', [7.5, 11.5], 0.9, 0.35, 0.38),
  },
  SG: {
    iso2: 'SG',
    signatureName: 'Vanda Miss Joaquim Orchid Petals',
    layers: single('sg-orchid', 'orchid_petal', 20, ['#9d174d', '#7e22ce'], ['#f0abfc', '#f9a8d4'], 'fall', [7.5, 11.5], 0.9, 0.35, 0.38),
  },
  MY: {
    iso2: 'MY',
    signatureName: 'Bunga Raya Hibiscus Petals',
    layers: single('my-hibiscus', 'hibiscus_petal', 20, ['#b91c1c', '#be123c'], ['#f87171', '#fda4af'], 'fall', [7.5, 11.5], 0.92, 0.35, 0.38),
  },
  PH: {
    iso2: 'PH',
    signatureName: 'Sampaguita Star Jasmine Blossoms',
    layers: single('ph-sampaguita', 'jasmine_star', 21, ['#0369a1', '#b45309'], ['#f8fafc', '#fde68a'], 'drift_right', [7.5, 11], 0.92, 0.34, 0.38),
  },
  KH: {
    iso2: 'KH',
    signatureName: 'Rumduol Golden Frangipani Petals',
    layers: single('kh-rumduol', 'frangipani', 20, ['#b45309', '#a16207'], ['#fde68a', '#fef08a'], 'fall', [7.5, 11.5], 0.9, 0.34, 0.38),
  },
  LA: {
    iso2: 'LA',
    signatureName: 'Dok Champa Frangipani Blossoms',
    layers: single('la-champa', 'frangipani', 20, ['#b45309', '#9f1239'], ['#fef9c3', '#fbcfe8'], 'drift_right', [7.5, 11.5], 0.88, 0.34, 0.38),
  },
  MM: {
    iso2: 'MM',
    signatureName: 'Golden Padauk Blossoms',
    layers: single('mm-padauk', 'golden_shower', 21, ['#ca8a04', '#b45309'], ['#fde047', '#fbbf24'], 'fall', [7.5, 11.5], 0.94, 0.34, 0.4),
  },
  BN: {
    iso2: 'BN',
    signatureName: 'Royal Simpur Golden Petals',
    layers: single('bn-simpur', 'golden_shower', 19, ['#a16207', '#b45309'], ['#fde047', '#fcd34d'], 'drift_left', [7.5, 11], 0.88, 0.32, 0.36),
  },
  TL: {
    iso2: 'TL',
    signatureName: 'Coral Frangipani Drift',
    layers: single('tl-champa', 'frangipani', 19, ['#b91c1c', '#d97706'], ['#fef08a', '#fda4af'], 'drift_left', [7.5, 11], 0.9, 0.34, 0.36),
  },

  // ── CENTRAL ASIA (5) ────────────────────────────────────────────────────────
  KZ: {
    iso2: 'KZ',
    signatureName: 'Wild Steppe Tulip Petals',
    layers: single('kz-tulip', 'tulip_petal', 20, ['#0284c7', '#b91c1c'], ['#7dd3fc', '#fde047'], 'drift_right', [7.5, 11.5], 0.94, 0.35, 0.38),
  },
  UZ: {
    iso2: 'UZ',
    signatureName: 'Golden Samarkand Silk-Blossom Flakes',
    layers: single('uz-blossom', 'almond_apricot', 22, ['#b47a20', '#0b5382'], ['#f2cf7a', '#9adff0'], 'fall', [7.5, 11.5], 0.92, 0.36, 0.4),
  },
  KG: {
    iso2: 'KG',
    signatureName: 'Tien-Shan Alpine Snow Crystals',
    layers: single('kg-snow', 'snow_crystal', 22, ['#475569', '#1d4ed8'], ['#f8fafc', '#e0f2fe'], 'fall', [7, 11], 0.94, 0.34, 0.4),
  },
  TJ: {
    iso2: 'TJ',
    signatureName: 'Pamir High-Valley Snow Crystals',
    layers: single('tj-snow', 'snow_crystal', 21, ['#475569', '#0f766e'], ['#f8fafc', '#e2e8f0'], 'cascade', [7, 11], 0.92, 0.32, 0.38),
  },
  TM: {
    iso2: 'TM',
    signatureName: 'Karakum Golden Sand Crystals',
    layers: single('tm-sand', 'star_mote', 20, ['#9a3412', '#b45309'], ['#fb923c', '#facc15'], 'drift_left', [7, 10.5], 0.96, 0.32, 0.32),
  },
}

export const ALL_ATMOSPHERIC_ISO2 = Object.keys(COUNTRY_ATMOSPHERICS_48)

export function getCountryAtmospheric(iso2: string | undefined): CountryAtmosphericProfile {
  const key = (iso2 ?? 'IN').toUpperCase()
  return COUNTRY_ATMOSPHERICS_48[key] ?? COUNTRY_ATMOSPHERICS_48.IN
}
