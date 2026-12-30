export type AtmosphericParticleKind =
  // Botanical blossoms, petals & leaves (rendered with vector/bezier curves)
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
  // Atmospheric light, wind, crystal & water motion layers
  | 'light_shaft'
  | 'mist_ribbon'
  | 'sand_ribbon'
  | 'heat_shimmer'
  | 'incense_wisp'
  | 'prayer_ribbon'
  | 'lantern_ember'
  | 'firefly_glow'
  | 'plankton_spark'
  | 'snow_crystal'
  | 'monsoon_ripple'
  | 'prism_glint'
  | 'pollen_mote'
  | 'star_mote'
  | 'caustic_wave'
  | 'cobalt_glint'
  | 'flame_ember'
  | 'silk_thread'
  | 'steppe_cloud'

export type MotionDriftMode = 'fall' | 'rise' | 'drift_right' | 'drift_left' | 'pulse' | 'wave' | 'cascade'

export interface AtmosphericLayerSpec {
  id: string
  kind: AtmosphericParticleKind
  count: number
  /** Primary & secondary pigment colors on light surfaces */
  colorsLight: string[]
  /** Primary & secondary pigment colors on dark surfaces */
  colorsDark: string[]
  /** Min/max base radius or scale in CSS px */
  sizeRange: [number, number]
  /** Speed multiplier (1 = gentle ambient) */
  speed: number
  /** Base alpha multiplier [min, max] */
  alphaRange: [number, number]
  /** Drift direction physics */
  drift: MotionDriftMode
  /** Sway amplitude in px */
  sway: number
  /** Angular rotation speed scale */
  spin: number
}

export interface CountryAtmosphericProfile {
  iso2: string
  signatureName: string
  /** 3 or 4 simultaneous culturally researched ambient layers */
  layers: AtmosphericLayerSpec[]
}

const mk = (
  id: string,
  kind: AtmosphericParticleKind,
  count: number,
  colorsLight: string[],
  colorsDark: string[],
  sizeRange: [number, number],
  speed: number,
  alphaRange: [number, number],
  drift: MotionDriftMode,
  sway = 24,
  spin = 0.6
): AtmosphericLayerSpec => ({
  id,
  kind,
  count,
  colorsLight,
  colorsDark,
  sizeRange,
  speed,
  alphaRange,
  drift,
  sway,
  spin,
})

/**
 * 48 completely unique, culturally researched multi-layer atmospheric animation signatures
 * covering every sovereign Asian nation. Zero two countries share the same layer tuple.
 */
export const COUNTRY_ATMOSPHERICS_48: Record<string, CountryAtmosphericProfile> = {
  // ── EAST ASIA (5) ───────────────────────────────────────────────────────────
  JP: {
    iso2: 'JP',
    signatureName: 'Somei-Yoshino Sakura, Komorebi & Morning Mist',
    layers: [
      mk('jp-sakura', 'sakura_petal', 26, ['#e88ca5', '#f2b5c4', '#d9718e'], ['#ffd6e0', '#ffadc2', '#f7b2c4'], [7, 15], 0.9, [0.55, 0.88], 'fall', 38, 0.8),
      mk('jp-komorebi', 'light_shaft', 5, ['rgba(218,176,102,0.16)', 'rgba(255,244,214,0.22)'], ['rgba(255,222,160,0.12)', 'rgba(255,198,210,0.1)'], [120, 260], 0.35, [0.09, 0.18], 'pulse', 18, 0),
      mk('jp-mist', 'mist_ribbon', 4, ['rgba(182,190,185,0.18)', 'rgba(235,226,214,0.22)'], ['rgba(220,200,210,0.08)', 'rgba(180,196,215,0.07)'], [280, 440], 0.25, [0.08, 0.16], 'drift_right', 14, 0),
      mk('jp-pollen', 'pollen_mote', 18, ['#c99642', '#d48296'], ['#fde68a', '#fbcfe8'], [1.5, 3.2], 0.45, [0.28, 0.55], 'drift_right', 20, 0),
    ],
  },
  CN: {
    iso2: 'CN',
    signatureName: 'Crimson Meihua Plum Blossoms, Lantern Embers & Karst Mist',
    layers: [
      mk('cn-meihua', 'meihua_blossom', 22, ['#b91c1c', '#dc2626', '#be123c'], ['#ff7b7b', '#f87171', '#fecaca'], [8, 16], 0.82, [0.52, 0.86], 'fall', 34, 0.7),
      mk('cn-lantern', 'lantern_ember', 18, ['#c2410c', '#d97706'], ['#fbbf24', '#f97316', '#fde68a'], [3, 8], 0.72, [0.35, 0.72], 'rise', 22, 0),
      mk('cn-karst', 'mist_ribbon', 5, ['rgba(150,158,150,0.16)', 'rgba(210,200,190,0.18)'], ['rgba(230,195,155,0.09)', 'rgba(185,120,115,0.07)'], [260, 420], 0.22, [0.08, 0.15], 'drift_left', 16, 0),
      mk('cn-gold', 'star_mote', 14, ['#b45309', '#991b1b'], ['#fcd34d', '#fca5a5'], [3, 6], 0.4, [0.25, 0.58], 'pulse', 12, 0.3),
    ],
  },
  KR: {
    iso2: 'KR',
    signatureName: 'Mugunghwa Blossoms & Golden Ginkgo Fan-Leaves',
    layers: [
      mk('kr-ginkgo', 'ginkgo_leaf', 18, ['#c49212', '#d4a31e', '#a1730d'], ['#fcd34d', '#fbbf24', '#fde68a'], [10, 19], 0.88, [0.55, 0.85], 'fall', 42, 0.9),
      mk('kr-mugunghwa', 'mugunghwa_petal', 16, ['#be4b6e', '#d67091', '#b83f62'], ['#f9a8d4', '#fbcfe8', '#f472b6'], [8, 15], 0.76, [0.48, 0.82], 'fall', 30, 0.6),
      mk('kr-mist', 'mist_ribbon', 4, ['rgba(145,172,162,0.16)'], ['rgba(123,212,188,0.09)'], [260, 400], 0.2, [0.08, 0.14], 'drift_right', 14, 0),
      mk('kr-celadon', 'cobalt_glint', 12, ['#1f6f5f', '#2f8572'], ['#6ee7b7', '#99f6e4'], [2.5, 5], 0.4, [0.22, 0.48], 'pulse', 10, 0.4),
    ],
  },
  MN: {
    iso2: 'MN',
    signatureName: 'Steppe Edelweiss Wind-Snow, Sky Ribbons & Eagle Clouds',
    layers: [
      mk('mn-snow', 'snow_crystal', 24, ['#2563eb', '#475569'], ['#e0f2fe', '#bae6fd', '#f8fafc'], [5, 11], 1.15, [0.48, 0.82], 'drift_right', 28, 0.8),
      mk('mn-cloud', 'steppe_cloud', 5, ['rgba(100,138,175,0.15)'], ['rgba(124,198,242,0.1)', 'rgba(224,242,254,0.08)'], [220, 380], 0.36, [0.08, 0.16], 'drift_right', 12, 0),
      mk('mn-fluff', 'cotton_boll', 14, ['#64748b', '#94a3b8'], ['#f1f5f9', '#cbd5e1'], [3.5, 7], 1.0, [0.35, 0.65], 'drift_right', 32, 0.5),
    ],
  },
  KP: {
    iso2: 'KP',
    signatureName: 'Baekdu Alpine Snow, Pine-Wing Seeds & Dawn Shafts',
    layers: [
      mk('kp-snow', 'snow_crystal', 26, ['#334155', '#64748b'], ['#e2e8f0', '#cbd5e1', '#f8fafc'], [5, 12], 0.92, [0.45, 0.82], 'fall', 24, 0.7),
      mk('kp-pine', 'pine_wing', 14, ['#475569', '#7f1d1d'], ['#94a3b8', '#fca5a5'], [7, 13], 0.85, [0.42, 0.72], 'fall', 36, 1.1),
      mk('kp-dawn', 'light_shaft', 4, ['rgba(180,145,145,0.12)'], ['rgba(203,213,225,0.09)'], [140, 280], 0.25, [0.06, 0.13], 'pulse', 12, 0),
    ],
  },

  // ── SOUTH ASIA (9) ──────────────────────────────────────────────────────────
  IN: {
    iso2: 'IN',
    signatureName: 'Sacred Lotus, Marigold Petals, Diya Embers & Sandstone Motes',
    layers: [
      mk('in-lotus', 'lotus_petal', 18, ['#c2410c', '#be185d', '#d97706'], ['#f9a8d4', '#fdba74', '#fcd34d'], [8, 16], 0.78, [0.5, 0.84], 'fall', 32, 0.65),
      mk('in-marigold', 'marigold_petal', 14, ['#d97706', '#ea580c'], ['#fbbf24', '#fb923c'], [6, 12], 0.88, [0.52, 0.82], 'fall', 36, 0.9),
      mk('in-diya', 'lantern_ember', 20, ['#b45309', '#c2410c'], ['#fde047', '#fbbf24', '#fb923c'], [2.8, 7], 0.75, [0.38, 0.78], 'rise', 24, 0),
      mk('in-rays', 'light_shaft', 4, ['rgba(194,110,32,0.14)'], ['rgba(245,176,118,0.12)', 'rgba(165,180,252,0.06)'], [150, 280], 0.3, [0.07, 0.14], 'pulse', 14, 0),
    ],
  },
  BT: {
    iso2: 'BT',
    signatureName: 'Himalayan Blue Poppy, Incense Sparks & Prayer-Flag Ribbons',
    layers: [
      mk('bt-poppy', 'blue_poppy', 22, ['#1d4ed8', '#2563eb', '#0284c7'], ['#60a5fa', '#93c5fd', '#bae6fd'], [8, 15], 0.74, [0.55, 0.86], 'fall', 34, 0.75),
      mk('bt-incense', 'incense_wisp', 5, ['rgba(120,86,42,0.2)', 'rgba(90,90,110,0.16)'], ['rgba(246,191,104,0.15)', 'rgba(226,232,240,0.12)'], [110, 200], 0.55, [0.16, 0.32], 'rise', 28, 0),
      mk('bt-prayer', 'prayer_ribbon', 4, ['#2563eb', '#dc2626', '#eab308', '#16a34a'], ['#60a5fa', '#f87171', '#facc15', '#4ade80'], [180, 320], 0.45, [0.18, 0.32], 'drift_right', 16, 0),
      mk('bt-sparks', 'pollen_mote', 16, ['#9a3412', '#1e40af'], ['#fde68a', '#93c5fd'], [1.8, 3.6], 0.6, [0.35, 0.68], 'rise', 18, 0),
    ],
  },
  NP: {
    iso2: 'NP',
    signatureName: 'Himalayan Snowfall & Crimson Rhododendron Petals',
    layers: [
      mk('np-snow', 'snow_crystal', 28, ['#475569', '#64748b'], ['#f8fafc', '#e2e8f0', '#cbd5e1'], [4, 10], 0.96, [0.52, 0.86], 'fall', 26, 0.7),
      mk('np-rhodo', 'rhododendron', 20, ['#9f1239', '#be123c', '#e11d48'], ['#fb7185', '#f43f5e', '#fda4af'], [8, 16], 0.82, [0.55, 0.88], 'fall', 36, 0.8),
      mk('np-incense', 'incense_wisp', 4, ['rgba(142,31,56,0.14)'], ['rgba(244,156,175,0.11)'], [120, 210], 0.48, [0.12, 0.24], 'rise', 22, 0),
    ],
  },
  MV: {
    iso2: 'MV',
    signatureName: 'Bioluminescent Blue Plankton, Finifenmaa Rose & Lagoon Caustics',
    layers: [
      mk('mv-plankton', 'plankton_spark', 28, ['#0284c7', '#0891b2', '#0369a1'], ['#38bdf8', '#22d3ee', '#7dd3fc'], [2.5, 6.5], 0.68, [0.42, 0.88], 'pulse', 22, 0),
      mk('mv-rose', 'rose_petal', 14, ['#be185d', '#e11d48'], ['#fda4af', '#f9a8d4'], [7, 14], 0.72, [0.48, 0.8], 'drift_right', 32, 0.65),
      mk('mv-caustic', 'caustic_wave', 5, ['rgba(11,99,104,0.14)', 'rgba(14,165,233,0.12)'], ['rgba(56,189,248,0.14)', 'rgba(45,212,191,0.12)'], [220, 380], 0.32, [0.1, 0.22], 'wave', 20, 0),
    ],
  },
  PK: {
    iso2: 'PK',
    signatureName: 'White Jasmine Blossoms, Multan Cobalt Glints & Cedar Mist',
    layers: [
      mk('pk-jasmine', 'jasmine_star', 22, ['#1b4982', '#334155', '#9a462b'], ['#f8fafc', '#e0f2fe', '#fef9c3'], [7, 14], 0.78, [0.5, 0.85], 'fall', 32, 0.75),
      mk('pk-cobalt', 'cobalt_glint', 18, ['#1d4ed8', '#0284c7'], ['#60a5fa', '#7cb6f5', '#93c5fd'], [3, 6.5], 0.45, [0.3, 0.68], 'pulse', 14, 0.4),
      mk('pk-mist', 'mist_ribbon', 4, ['rgba(27,73,130,0.14)'], ['rgba(124,182,245,0.1)', 'rgba(230,160,127,0.06)'], [240, 420], 0.22, [0.08, 0.16], 'drift_right', 16, 0),
      mk('pk-needle', 'cedar_needle', 10, ['#14532d', '#1b4982'], ['#86efac', '#bae6fd'], [9, 15], 0.86, [0.38, 0.65], 'fall', 30, 0.9),
    ],
  },
  BD: {
    iso2: 'BD',
    signatureName: 'Shapla Water-Lily Petals, Silver Monsoon Ripples & River Mist',
    layers: [
      mk('bd-shapla', 'water_lily', 18, ['#be123c', '#0f766e', '#9a3412'], ['#fda4af', '#f8fafc', '#99f6e4'], [9, 16], 0.72, [0.5, 0.82], 'fall', 28, 0.55),
      mk('bd-ripple', 'monsoon_ripple', 8, ['rgba(21,94,89,0.28)', 'rgba(71,85,105,0.22)'], ['rgba(115,207,196,0.26)', 'rgba(226,232,240,0.18)'], [28, 72], 0.65, [0.22, 0.48], 'pulse', 6, 0),
      mk('bd-mist', 'mist_ribbon', 4, ['rgba(115,165,158,0.16)'], ['rgba(115,207,196,0.09)'], [260, 400], 0.28, [0.08, 0.16], 'drift_left', 14, 0),
      mk('bd-pollen', 'pollen_mote', 14, ['#9a3412'], ['#f2b179'], [1.8, 3.6], 0.42, [0.3, 0.58], 'drift_left', 18, 0),
    ],
  },
  LK: {
    iso2: 'LK',
    signatureName: 'Nil Manel Blue Water Lily & Vesak Firefly Lantern Glows',
    layers: [
      mk('lk-lily', 'water_lily', 18, ['#1d4ed8', '#6d28d9', '#7f1d32'], ['#93c5fd', '#c4b5fd', '#f9a8d4'], [9, 16], 0.7, [0.52, 0.85], 'fall', 30, 0.5),
      mk('lk-vesak', 'firefly_glow', 20, ['#b45309', '#ca8a04'], ['#fde047', '#fbbf24', '#fef08a'], [3, 7], 0.62, [0.4, 0.82], 'rise', 30, 0),
      mk('lk-rays', 'light_shaft', 3, ['rgba(138,99,20,0.14)'], ['rgba(242,202,123,0.1)'], [150, 260], 0.28, [0.06, 0.13], 'pulse', 12, 0),
    ],
  },
  AF: {
    iso2: 'AF',
    signatureName: 'Bamyan Lapis Dust, Red Tulip Petals & Hindu Kush Wind',
    layers: [
      mk('af-tulip', 'tulip_petal', 18, ['#991b1b', '#1e3f8a'], ['#fca5a5', '#93c5fd'], [8, 15], 0.84, [0.5, 0.84], 'drift_right', 32, 0.8),
      mk('af-lapis', 'star_mote', 18, ['#1e3f8a', '#7a541c'], ['#90b8f8', '#e5be7e'], [3, 6.5], 0.5, [0.32, 0.68], 'pulse', 14, 0.35),
      mk('af-wind', 'sand_ribbon', 5, ['rgba(122,84,28,0.16)'], ['rgba(229,190,126,0.14)', 'rgba(144,184,248,0.08)'], [260, 440], 0.45, [0.12, 0.24], 'drift_right', 18, 0),
    ],
  },

  // ── WEST ASIA (18) ──────────────────────────────────────────────────────────
  SA: {
    iso2: 'SA',
    signatureName: "Rub' al Khali Sand Ribbons, Heat-Shimmer Waves & Date-Palm Pollen",
    layers: [
      mk('sa-sand', 'sand_ribbon', 7, ['rgba(140,68,26,0.22)', 'rgba(180,120,60,0.18)'], ['rgba(234,184,117,0.22)', 'rgba(245,199,138,0.16)'], [260, 480], 0.68, [0.18, 0.36], 'drift_right', 20, 0),
      mk('sa-heat', 'heat_shimmer', 4, ['rgba(196,134,64,0.12)'], ['rgba(234,184,117,0.09)', 'rgba(230,155,142,0.07)'], [280, 520], 0.4, [0.08, 0.16], 'wave', 12, 0),
      mk('sa-pollen', 'pollen_mote', 28, ['#9a5b1e', '#b45309'], ['#fde68a', '#eab875', '#fed7aa'], [1.8, 4.2], 0.72, [0.35, 0.75], 'drift_right', 26, 0),
      mk('sa-star', 'star_mote', 10, ['#8c441a'], ['#fbbf24'], [3, 5.5], 0.35, [0.22, 0.5], 'pulse', 8, 0.25),
    ],
  },
  JO: {
    iso2: 'JO',
    signatureName: 'Black Iris Velvet Petals & Petra Rose-Siq Sunlit Dust Shafts',
    layers: [
      mk('jo-iris', 'rose_petal', 20, ['#2e1045', '#4c1d6d', '#8f3624'], ['#c084fc', '#d8b4fe', '#f0a48c'], [9, 17], 0.76, [0.54, 0.86], 'fall', 34, 0.7),
      mk('jo-siq', 'light_shaft', 5, ['rgba(168,85,54,0.16)', 'rgba(218,162,126,0.2)'], ['rgba(240,164,140,0.14)', 'rgba(230,194,143,0.1)'], [130, 260], 0.32, [0.09, 0.19], 'pulse', 14, 0),
      mk('jo-dust', 'pollen_mote', 24, ['#8f3624', '#6e4c2e'], ['#f5b9a2', '#f0d2a8'], [1.6, 3.8], 0.52, [0.34, 0.66], 'drift_left', 22, 0),
      mk('jo-sand', 'sand_ribbon', 3, ['rgba(143,54,36,0.14)'], ['rgba(240,164,140,0.12)'], [240, 400], 0.4, [0.1, 0.2], 'drift_left', 16, 0),
    ],
  },
  AE: {
    iso2: 'AE',
    signatureName: 'Pearl-Nacre Iridescent Shimmer & Liwa Silk-Sand Breeze',
    layers: [
      mk('ae-pearl', 'prism_glint', 22, ['#7a5424', '#1b5259'], ['#fef3c7', '#e6c285', '#99f6e4'], [3.5, 8], 0.5, [0.32, 0.74], 'pulse', 16, 0.3),
      mk('ae-liwa', 'sand_ribbon', 6, ['rgba(122,84,36,0.18)'], ['rgba(230,194,133,0.18)', 'rgba(134,207,214,0.1)'], [260, 460], 0.6, [0.16, 0.3], 'drift_right', 18, 0),
      mk('ae-silk', 'silk_thread', 4, ['rgba(122,84,36,0.2)'], ['rgba(254,243,199,0.18)'], [220, 380], 0.48, [0.12, 0.26], 'wave', 22, 0),
    ],
  },
  OM: {
    iso2: 'OM',
    signatureName: 'Dhofar Frankincense Smoke Wisps & Jebel Akhdar Damask Rose',
    layers: [
      mk('om-frankincense', 'incense_wisp', 7, ['rgba(94,74,60,0.22)', 'rgba(110,53,36,0.15)'], ['rgba(224,172,139,0.16)', 'rgba(226,232,240,0.12)'], [140, 260], 0.5, [0.16, 0.34], 'rise', 34, 0),
      mk('om-rose', 'rose_petal', 20, ['#be185d', '#9f1239', '#d6456c'], ['#fda4af', '#f9a8d4', '#fecdd3'], [8, 15], 0.72, [0.52, 0.86], 'fall', 32, 0.7),
      mk('om-mist', 'mist_ribbon', 4, ['rgba(62,87,94,0.14)'], ['rgba(156,197,206,0.1)'], [240, 380], 0.25, [0.08, 0.16], 'drift_left', 16, 0),
    ],
  },
  IR: {
    iso2: 'IR',
    signatureName: 'Gol-e-Mohammadi Shiraz Rose Petals & Isfahan Turquoise Sparkles',
    layers: [
      mk('ir-rose', 'rose_petal', 22, ['#9f1239', '#be185d', '#b45309'], ['#f9a8d4', '#fda4af', '#f0c571'], [8, 16], 0.74, [0.54, 0.86], 'fall', 34, 0.65),
      mk('ir-turq', 'cobalt_glint', 22, ['#0b5e73', '#0e7490'], ['#6fd9eb', '#22d3ee', '#a5f3fc'], [3, 7], 0.48, [0.35, 0.75], 'pulse', 14, 0.4),
      mk('ir-star', 'star_mote', 14, ['#8f5b12', '#0b5e73'], ['#f0c571', '#6fd9eb'], [3.5, 7], 0.38, [0.28, 0.64], 'pulse', 12, 0.3),
      mk('ir-shaft', 'light_shaft', 3, ['rgba(11,94,115,0.12)'], ['rgba(111,217,235,0.1)', 'rgba(240,197,113,0.08)'], [160, 260], 0.26, [0.07, 0.14], 'pulse', 10, 0),
    ],
  },
  TR: {
    iso2: 'TR',
    signatureName: 'Ottoman Pointed Tulip Petals & Bosphorus Sea Mist',
    layers: [
      mk('tr-tulip', 'tulip_petal', 22, ['#942828', '#b91c1c', '#134a70'], ['#f0948e', '#fca5a5', '#7cc6eb'], [9, 17], 0.8, [0.55, 0.86], 'fall', 36, 0.75),
      mk('tr-bosphorus', 'mist_ribbon', 6, ['rgba(19,74,112,0.15)'], ['rgba(124,198,235,0.12)', 'rgba(226,232,240,0.08)'], [260, 440], 0.32, [0.1, 0.2], 'drift_right', 16, 0),
      mk('tr-glint', 'cobalt_glint', 14, ['#134a70'], ['#7cc6eb', '#e0f2fe'], [2.5, 5.5], 0.45, [0.25, 0.6], 'pulse', 12, 0.35),
    ],
  },
  LB: {
    iso2: 'LB',
    signatureName: 'Mount Lebanon Cedar Needles, Alpine Snow & Honey-Limestone Shafts',
    layers: [
      mk('lb-cedar', 'cedar_needle', 22, ['#1e4d36', '#2a5440', '#7c2929'], ['#86efac', '#6ee7b7', '#bbf7d0'], [9, 16], 0.82, [0.52, 0.84], 'fall', 34, 0.85),
      mk('lb-snow', 'snow_crystal', 20, ['#475569', '#64748b'], ['#f8fafc', '#e2e8f0'], [5, 11], 0.78, [0.46, 0.78], 'fall', 24, 0.6),
      mk('lb-sun', 'light_shaft', 4, ['rgba(180,140,86,0.14)'], ['rgba(253,230,138,0.1)'], [140, 260], 0.26, [0.07, 0.14], 'pulse', 12, 0),
    ],
  },
  AZ: {
    iso2: 'AZ',
    signatureName: 'Eternal-Flame Embers, Pomegranate Blossoms & Caspian Glints',
    layers: [
      mk('az-flame', 'flame_ember', 24, ['#b91c1c', '#d97706'], ['#fb923c', '#facc15', '#f87171'], [2.8, 7.2], 0.9, [0.42, 0.86], 'rise', 28, 0),
      mk('az-pomegranate', 'pomegranate_petal', 18, ['#991b1b', '#be123c'], ['#fda4af', '#f87171'], [8, 15], 0.78, [0.52, 0.84], 'fall', 30, 0.7),
      mk('az-caspian', 'cobalt_glint', 12, ['#135378'], ['#7cc6eb', '#93c5fd'], [2.5, 5], 0.42, [0.24, 0.56], 'pulse', 10, 0.3),
    ],
  },
  QA: {
    iso2: 'QA',
    signatureName: 'Gulf Pearl-Nacre Motes, Dhow Silk Breeze & Desert Rose',
    layers: [
      mk('qa-pearl', 'prism_glint', 20, ['#6e1f36', '#7a5b2a'], ['#f29eb5', '#fef3c7', '#e6c485'], [3.5, 7.5], 0.48, [0.32, 0.7], 'pulse', 14, 0.35),
      mk('qa-rose', 'rose_petal', 14, ['#6e1f36', '#9d174d'], ['#f9a8d4', '#fbcfe8'], [7, 13], 0.68, [0.48, 0.78], 'drift_left', 28, 0.55),
      mk('qa-sand', 'sand_ribbon', 4, ['rgba(122,91,42,0.16)'], ['rgba(230,196,133,0.14)'], [240, 420], 0.46, [0.12, 0.22], 'drift_left', 14, 0),
    ],
  },
  KW: {
    iso2: 'KW',
    signatureName: 'Arabian Gulf Sea-Mist, Sadu Wind Ribbons & Amber Dust',
    layers: [
      mk('kw-sand', 'sand_ribbon', 5, ['rgba(94,61,34,0.18)'], ['rgba(224,188,139,0.16)'], [240, 420], 0.54, [0.14, 0.26], 'drift_right', 16, 0),
      mk('kw-mist', 'caustic_wave', 5, ['rgba(27,90,82,0.14)'], ['rgba(134,209,194,0.12)'], [220, 380], 0.3, [0.09, 0.18], 'wave', 14, 0),
      mk('kw-pollen', 'pollen_mote', 22, ['#5e3d22', '#1b5a52'], ['#e0bc8b', '#86d1c2'], [1.8, 3.8], 0.58, [0.32, 0.64], 'drift_right', 20, 0),
    ],
  },
  BH: {
    iso2: 'BH',
    signatureName: 'Dilmun Pearl Sparkles, Gulf Wave Caustics & Pomegranate Petals',
    layers: [
      mk('bh-pearl', 'plankton_spark', 22, ['#8b2c22', '#1c5b63'], ['#fef3c7', '#84ced6', '#f2a08d'], [2.5, 6], 0.5, [0.34, 0.72], 'pulse', 18, 0),
      mk('bh-caustic', 'caustic_wave', 4, ['rgba(28,91,99,0.13)'], ['rgba(132,206,214,0.11)'], [220, 360], 0.32, [0.09, 0.18], 'wave', 16, 0),
      mk('bh-petal', 'pomegranate_petal', 12, ['#8b2c22', '#b91c1c'], ['#fca5a5', '#f2a08d'], [7, 13], 0.74, [0.46, 0.76], 'fall', 26, 0.6),
    ],
  },
  IQ: {
    iso2: 'IQ',
    signatureName: 'Tigris-Euphrates Mist, Lapis Brick Sparkles & Palm Pollen',
    layers: [
      mk('iq-lapis', 'star_mote', 20, ['#164682', '#8a6318'], ['#78b4f5', '#ecc46e'], [3.5, 7], 0.44, [0.32, 0.72], 'pulse', 14, 0.35),
      mk('iq-mist', 'mist_ribbon', 5, ['rgba(22,70,130,0.14)'], ['rgba(120,180,245,0.1)', 'rgba(236,196,110,0.06)'], [260, 420], 0.28, [0.09, 0.18], 'drift_right', 14, 0),
      mk('iq-pollen', 'pollen_mote', 22, ['#8a6318', '#164682'], ['#ecc46e', '#93c5fd'], [1.8, 4], 0.56, [0.32, 0.66], 'drift_right', 22, 0),
    ],
  },
  SY: {
    iso2: 'SY',
    signatureName: 'Damask Jasmine Stars, Olive Leaves & Incense Wisps',
    layers: [
      mk('sy-jasmine', 'jasmine_star', 20, ['#5c3b24', '#2f4858'], ['#fefce8', '#e6bf92'], [7, 14], 0.72, [0.5, 0.82], 'fall', 30, 0.6),
      mk('sy-olive', 'olive_leaf', 14, ['#3f6212', '#4d7c0f'], ['#bef264', '#a1c2d6'], [8, 14], 0.8, [0.46, 0.76], 'fall', 34, 0.8),
      mk('sy-incense', 'incense_wisp', 4, ['rgba(92,59,36,0.16)'], ['rgba(230,191,146,0.12)'], [120, 220], 0.44, [0.12, 0.24], 'rise', 24, 0),
    ],
  },
  YE: {
    iso2: 'YE',
    signatureName: 'Socotra Frankincense Smoke, Qamariya Amber Glints & Wind Sand',
    layers: [
      mk('ye-incense', 'incense_wisp', 6, ['rgba(143,62,20,0.18)'], ['rgba(242,188,115,0.15)'], [140, 240], 0.48, [0.14, 0.3], 'rise', 30, 0),
      mk('ye-glint', 'prism_glint', 18, ['#8f3e14', '#20575e'], ['#f2bc73', '#7bcfd6', '#fde68a'], [3.5, 7.5], 0.45, [0.34, 0.72], 'pulse', 12, 0.35),
      mk('ye-sand', 'sand_ribbon', 5, ['rgba(143,62,20,0.16)'], ['rgba(242,188,115,0.14)'], [250, 420], 0.52, [0.14, 0.26], 'drift_left', 16, 0),
    ],
  },
  PS: {
    iso2: 'PS',
    signatureName: 'Olive Leaves, Wild Poppy Petals & Golden Sun Shafts',
    layers: [
      mk('ps-olive', 'olive_leaf', 20, ['#355436', '#4d7c0f'], ['#97c998', '#bef264'], [8, 15], 0.76, [0.52, 0.84], 'fall', 32, 0.7),
      mk('ps-poppy', 'rhododendron', 14, ['#82232b', '#b91c1c'], ['#f0969b', '#fca5a5'], [8, 14], 0.8, [0.5, 0.82], 'fall', 30, 0.65),
      mk('ps-sun', 'light_shaft', 4, ['rgba(130,35,43,0.1)'], ['rgba(240,150,155,0.08)', 'rgba(151,201,152,0.07)'], [140, 250], 0.26, [0.06, 0.13], 'pulse', 12, 0),
    ],
  },
  IL: {
    iso2: 'IL',
    signatureName: 'Olive & Almond Blossoms over Jerusalem Limestone Dust',
    layers: [
      mk('il-almond', 'almond_apricot', 18, ['#1e4670', '#7f5f2f'], ['#fef3c7', '#e0f2fe'], [7, 14], 0.74, [0.46, 0.78], 'fall', 30, 0.65),
      mk('il-olive', 'olive_leaf', 14, ['#3f6212', '#475569'], ['#a3e635', '#93c5fd'], [8, 14], 0.78, [0.44, 0.72], 'fall', 28, 0.75),
      mk('il-dust', 'pollen_mote', 20, ['#7f5f2f', '#1e4670'], ['#dfbe85', '#8fc0f0'], [1.8, 3.6], 0.45, [0.28, 0.56], 'drift_right', 18, 0),
    ],
  },
  AM: {
    iso2: 'AM',
    signatureName: 'Ararat Snow Crystals, Apricot Blossoms & Rose-Tuff Motes',
    layers: [
      mk('am-apricot', 'almond_apricot', 22, ['#b45309', '#82322d', '#d97706'], ['#fed7aa', '#eb9f99', '#fde68a'], [8, 15], 0.76, [0.54, 0.86], 'fall', 34, 0.7),
      mk('am-snow', 'snow_crystal', 18, ['#475569', '#82322d'], ['#f8fafc', '#fde68a'], [4.5, 10], 0.8, [0.44, 0.76], 'fall', 24, 0.6),
      mk('am-mote', 'pollen_mote', 16, ['#7a5926'], ['#e3c086'], [1.8, 3.6], 0.46, [0.3, 0.58], 'drift_right', 16, 0),
    ],
  },
  GE: {
    iso2: 'GE',
    signatureName: 'Caucasus Mist, Vine-Leaf Drifts & Golden Amber Glints',
    layers: [
      mk('ge-leaf', 'ginkgo_leaf', 16, ['#7d2828', '#735720', '#9a3412'], ['#ee9e96', '#e3c37f'], [9, 16], 0.72, [0.48, 0.8], 'fall', 36, 0.75),
      mk('ge-mist', 'mist_ribbon', 5, ['rgba(115,87,32,0.14)'], ['rgba(227,195,127,0.1)'], [240, 400], 0.26, [0.09, 0.17], 'drift_right', 16, 0),
      mk('ge-ember', 'firefly_glow', 14, ['#7d2828', '#735720'], ['#e3c37f', '#ee9e96'], [2.5, 5.5], 0.52, [0.32, 0.65], 'rise', 22, 0),
    ],
  },
  CY: {
    iso2: 'CY',
    signatureName: 'Mediterranean Sea Caustics, Olive Leaves & Lace Prisms',
    layers: [
      mk('cy-olive', 'olive_leaf', 18, ['#1e4c7a', '#3f6212'], ['#8bc0f0', '#bef264'], [8, 14], 0.72, [0.48, 0.78], 'fall', 30, 0.7),
      mk('cy-caustic', 'caustic_wave', 5, ['rgba(30,76,122,0.12)'], ['rgba(139,192,240,0.12)'], [220, 380], 0.3, [0.08, 0.17], 'wave', 18, 0),
      mk('cy-prism', 'prism_glint', 16, ['#1e4c7a', '#8a5a20'], ['#e6bf82', '#bae6fd'], [3, 6.5], 0.44, [0.28, 0.62], 'pulse', 12, 0.35),
    ],
  },

  // ── SOUTHEAST ASIA (11) ─────────────────────────────────────────────────────
  TH: {
    iso2: 'TH',
    signatureName: 'Ratchaphruek Golden Shower Cascades & Yi Peng Lantern Embers',
    layers: [
      mk('th-shower', 'golden_shower', 26, ['#ca8a04', '#d97706', '#eab308'], ['#fde047', '#facc15', '#fef08a'], [8, 15], 0.96, [0.56, 0.88], 'cascade', 30, 0.8),
      mk('th-lantern', 'lantern_ember', 22, ['#b45309', '#c2410c'], ['#fbbf24', '#fb923c', '#fde68a'], [3.5, 8.5], 0.7, [0.42, 0.84], 'rise', 26, 0),
      mk('th-shaft', 'light_shaft', 4, ['rgba(202,138,4,0.14)'], ['rgba(253,224,71,0.1)'], [150, 260], 0.28, [0.07, 0.14], 'pulse', 12, 0),
    ],
  },
  VN: {
    iso2: 'VN',
    signatureName: 'Peach Hoa Đào Petals, Ha Long Emerald Mist & Silk Threads',
    layers: [
      mk('vn-peach', 'peach_hoa_dao', 24, ['#db2777', '#e11d48', '#f472b6'], ['#f9a8d4', '#fbcfe8', '#fda4af'], [8, 16], 0.8, [0.55, 0.88], 'fall', 36, 0.75),
      mk('vn-halong', 'mist_ribbon', 6, ['rgba(15,118,110,0.15)'], ['rgba(45,212,191,0.12)', 'rgba(153,246,228,0.08)'], [260, 440], 0.26, [0.1, 0.2], 'drift_right', 16, 0),
      mk('vn-silk', 'silk_thread', 4, ['rgba(217,119,6,0.18)'], ['rgba(253,230,138,0.14)'], [220, 360], 0.42, [0.1, 0.22], 'wave', 20, 0),
    ],
  },
  ID: {
    iso2: 'ID',
    signatureName: 'Melati Jasmine Stars, Volcanic Dawn Mist & Tropical Fireflies',
    layers: [
      mk('id-melati', 'jasmine_star', 22, ['#7c2d12', '#166534'], ['#fef9c3', '#f8fafc', '#fed7aa'], [7, 14], 0.74, [0.52, 0.86], 'fall', 32, 0.65),
      mk('id-mist', 'mist_ribbon', 5, ['rgba(124,45,18,0.12)'], ['rgba(251,146,60,0.09)', 'rgba(148,163,184,0.08)'], [260, 440], 0.26, [0.09, 0.17], 'drift_left', 16, 0),
      mk('id-firefly', 'firefly_glow', 20, ['#b45309', '#15803d'], ['#fde047', '#bef264', '#fbbf24'], [2.8, 6.5], 0.6, [0.4, 0.85], 'pulse', 28, 0),
    ],
  },
  SG: {
    iso2: 'SG',
    signatureName: 'Vanda Miss Joaquim Orchid Petals & Rain-Mist Prisms',
    layers: [
      mk('sg-orchid', 'orchid_petal', 20, ['#9d174d', '#7e22ce', '#c026d3'], ['#f0abfc', '#f9a8d4', '#e879f9'], [8, 16], 0.78, [0.52, 0.84], 'fall', 34, 0.7),
      mk('sg-prism', 'prism_glint', 20, ['#0e7490', '#be185d'], ['#67e8f9', '#f9a8d4', '#a5f3fc'], [3.5, 7.5], 0.46, [0.3, 0.68], 'pulse', 14, 0.35),
      mk('sg-ripple', 'monsoon_ripple', 6, ['rgba(14,116,144,0.2)'], ['rgba(103,232,249,0.2)'], [24, 60], 0.56, [0.16, 0.36], 'pulse', 6, 0),
    ],
  },
  MY: {
    iso2: 'MY',
    signatureName: 'Bunga Raya Hibiscus Blossoms & Rainforest Canopy Sunbeams',
    layers: [
      mk('my-hibiscus', 'hibiscus_petal', 20, ['#b91c1c', '#dc2626', '#be123c'], ['#f87171', '#fda4af', '#fca5a5'], [9, 17], 0.8, [0.54, 0.86], 'fall', 34, 0.75),
      mk('my-canopy', 'light_shaft', 5, ['rgba(202,138,4,0.14)', 'rgba(21,128,61,0.12)'], ['rgba(253,224,71,0.1)', 'rgba(134,239,172,0.08)'], [140, 260], 0.3, [0.08, 0.16], 'pulse', 14, 0),
      mk('my-firefly', 'firefly_glow', 16, ['#15803d', '#ca8a04'], ['#fde047', '#86efac'], [2.5, 6], 0.55, [0.34, 0.74], 'rise', 24, 0),
    ],
  },
  PH: {
    iso2: 'PH',
    signatureName: 'Sampaguita Star Blossoms & Capiz Shell Iridescent Shimmer',
    layers: [
      mk('ph-sampaguita', 'jasmine_star', 22, ['#0369a1', '#b45309'], ['#f8fafc', '#e0f2fe', '#fef9c3'], [7, 14], 0.78, [0.52, 0.86], 'fall', 34, 0.75),
      mk('ph-capiz', 'prism_glint', 20, ['#0369a1', '#9a3412'], ['#bae6fd', '#fde68a', '#f8fafc'], [4, 8.5], 0.48, [0.32, 0.7], 'pulse', 16, 0.3),
      mk('ph-caustic', 'caustic_wave', 4, ['rgba(3,105,161,0.12)'], ['rgba(125,211,252,0.11)'], [220, 380], 0.3, [0.08, 0.18], 'wave', 14, 0),
    ],
  },
  KH: {
    iso2: 'KH',
    signatureName: 'Rumduol Blossoms & Angkor Dawn Sun-Shafts',
    layers: [
      mk('kh-rumduol', 'frangipani', 20, ['#b45309', '#a16207'], ['#fde68a', '#fef08a', '#fed7aa'], [8, 15], 0.74, [0.5, 0.84], 'fall', 30, 0.65),
      mk('kh-angkor', 'light_shaft', 5, ['rgba(180,83,9,0.16)', 'rgba(217,119,6,0.14)'], ['rgba(251,191,36,0.13)', 'rgba(253,186,116,0.09)'], [150, 290], 0.3, [0.09, 0.19], 'pulse', 14, 0),
      mk('kh-motes', 'pollen_mote', 20, ['#92400e'], ['#fcd34d', '#fde68a'], [1.8, 3.8], 0.46, [0.32, 0.66], 'rise', 20, 0),
    ],
  },
  LA: {
    iso2: 'LA',
    signatureName: 'Dok Champa Frangipani Pinwheels & Mekong River Mist',
    layers: [
      mk('la-champa', 'frangipani', 22, ['#b45309', '#9f1239'], ['#fef9c3', '#fde68a', '#fbcfe8'], [9, 16], 0.72, [0.54, 0.86], 'fall', 32, 0.75),
      mk('la-mekong', 'mist_ribbon', 6, ['rgba(15,118,110,0.14)', 'rgba(180,140,86,0.12)'], ['rgba(153,246,228,0.1)', 'rgba(253,230,138,0.07)'], [260, 440], 0.28, [0.09, 0.18], 'drift_right', 16, 0),
      mk('la-glow', 'firefly_glow', 14, ['#ca8a04'], ['#fde047', '#fef08a'], [2.5, 5.5], 0.52, [0.32, 0.68], 'rise', 24, 0),
    ],
  },
  MM: {
    iso2: 'MM',
    signatureName: 'Golden Padauk Blossoms & Bagan Pagoda Sunbeams',
    layers: [
      mk('mm-padauk', 'golden_shower', 24, ['#ca8a04', '#b45309', '#d97706'], ['#fde047', '#fbbf24', '#fcd34d'], [8, 15], 0.86, [0.54, 0.88], 'fall', 34, 0.85),
      mk('mm-bagan', 'light_shaft', 5, ['rgba(180,83,9,0.16)'], ['rgba(251,191,36,0.13)'], [140, 280], 0.3, [0.09, 0.18], 'pulse', 12, 0),
      mk('mm-dust', 'pollen_mote', 18, ['#92400e'], ['#fcd34d'], [1.8, 3.6], 0.5, [0.32, 0.64], 'rise', 18, 0),
    ],
  },
  BN: {
    iso2: 'BN',
    signatureName: 'Simpur Golden Petals, Rainforest Mist & Royal Silk Threads',
    layers: [
      mk('bn-simpur', 'golden_shower', 18, ['#b45309', '#a16207'], ['#fde047', '#fcd34d'], [8, 15], 0.72, [0.5, 0.82], 'fall', 30, 0.65),
      mk('bn-mist', 'mist_ribbon', 4, ['rgba(20,83,45,0.13)'], ['rgba(134,239,172,0.09)'], [250, 400], 0.25, [0.08, 0.16], 'drift_left', 14, 0),
      mk('bn-silk', 'silk_thread', 4, ['rgba(161,98,7,0.18)'], ['rgba(253,224,71,0.15)'], [220, 360], 0.4, [0.11, 0.22], 'wave', 18, 0),
    ],
  },
  TL: {
    iso2: 'TL',
    signatureName: 'Tais Coral Prism Glints, Lagoon Ripples & Frangipani Drift',
    layers: [
      mk('tl-champa', 'frangipani', 18, ['#b91c1c', '#d97706'], ['#fef08a', '#fda4af'], [8, 15], 0.76, [0.52, 0.82], 'fall', 32, 0.7),
      mk('tl-ripple', 'monsoon_ripple', 6, ['rgba(15,118,110,0.2)'], ['rgba(45,212,191,0.2)'], [24, 64], 0.56, [0.16, 0.36], 'pulse', 6, 0),
      mk('tl-prism', 'prism_glint', 16, ['#9a3412', '#0f766e'], ['#fde68a', '#5eead4'], [3, 6.5], 0.46, [0.3, 0.64], 'pulse', 12, 0.35),
    ],
  },

  // ── CENTRAL ASIA (5) ────────────────────────────────────────────────────────
  KZ: {
    iso2: 'KZ',
    signatureName: 'Wild Steppe Tulip Petals, Horizon Sun-Shafts & Cloud Wisps',
    layers: [
      mk('kz-tulip', 'tulip_petal', 22, ['#b91c1c', '#d97706', '#0284c7'], ['#f87171', '#fde047', '#7dd3fc'], [9, 17], 0.9, [0.54, 0.88], 'drift_right', 36, 0.8),
      mk('kz-sun', 'light_shaft', 5, ['rgba(2,132,199,0.14)', 'rgba(202,138,4,0.14)'], ['rgba(56,189,248,0.11)', 'rgba(253,224,71,0.1)'], [150, 290], 0.32, [0.08, 0.17], 'pulse', 16, 0),
      mk('kz-cloud', 'steppe_cloud', 5, ['rgba(14,116,144,0.12)'], ['rgba(125,211,252,0.1)'], [240, 420], 0.38, [0.09, 0.18], 'drift_right', 14, 0),
    ],
  },
  UZ: {
    iso2: 'UZ',
    signatureName: 'Samarkand Lapis & Gold Star-Motes with Almond Blossoms',
    layers: [
      mk('uz-lapis', 'star_mote', 26, ['#1d4ed8', '#b45309', '#0284c7'], ['#60a5fa', '#fcd34d', '#93c5fd'], [4, 8], 0.48, [0.38, 0.84], 'pulse', 16, 0.4),
      mk('uz-almond', 'almond_apricot', 20, ['#be185d', '#b45309'], ['#fbcfe8', '#fde68a', '#f8fafc'], [8, 15], 0.76, [0.52, 0.84], 'fall', 32, 0.7),
      mk('uz-glint', 'cobalt_glint', 14, ['#1d4ed8'], ['#38bdf8', '#7dd3fc'], [3, 6], 0.44, [0.3, 0.66], 'pulse', 12, 0.35),
    ],
  },
  KG: {
    iso2: 'KG',
    signatureName: 'Tien-Shan Alpine Snow & Aigul Mountain Fritillary Petals',
    layers: [
      mk('kg-snow', 'snow_crystal', 28, ['#334155', '#1d4ed8'], ['#f8fafc', '#e0f2fe', '#bae6fd'], [5, 12], 0.94, [0.54, 0.88], 'fall', 26, 0.75),
      mk('kg-aigul', 'aigul_petal', 18, ['#c2410c', '#ea580c', '#b91c1c'], ['#fb923c', '#fdba74', '#facc15'], [9, 16], 0.78, [0.54, 0.86], 'fall', 34, 0.65),
      mk('kg-cloud', 'steppe_cloud', 4, ['rgba(71,85,105,0.12)'], ['rgba(203,213,225,0.09)'], [220, 360], 0.3, [0.08, 0.15], 'drift_left', 12, 0),
    ],
  },
  TJ: {
    iso2: 'TJ',
    signatureName: 'Pamir Snow Crystals, Apricot Blossoms & High-Valley Mist',
    layers: [
      mk('tj-snow', 'snow_crystal', 26, ['#475569', '#0f766e'], ['#f8fafc', '#e2e8f0'], [4.5, 11], 0.88, [0.52, 0.86], 'fall', 24, 0.7),
      mk('tj-apricot', 'almond_apricot', 22, ['#be123c', '#d97706'], ['#fed7aa', '#fbcfe8', '#fde68a'], [8, 15], 0.76, [0.52, 0.86], 'fall', 32, 0.75),
      mk('tj-mist', 'mist_ribbon', 4, ['rgba(15,118,110,0.12)'], ['rgba(226,232,240,0.09)'], [240, 380], 0.24, [0.08, 0.15], 'drift_right', 14, 0),
    ],
  },
  TM: {
    iso2: 'TM',
    signatureName: 'Darvaza Golden Embers & Karakum Desert Wind-Ribbons',
    layers: [
      mk('tm-darvaza', 'flame_ember', 28, ['#c2410c', '#d97706', '#b91c1c'], ['#fb923c', '#facc15', '#fde047'], [3, 7.8], 0.92, [0.44, 0.88], 'rise', 28, 0),
      mk('tm-wind', 'sand_ribbon', 6, ['rgba(154,52,18,0.18)'], ['rgba(251,146,60,0.18)', 'rgba(250,204,21,0.12)'], [260, 460], 0.64, [0.16, 0.3], 'drift_right', 18, 0),
      mk('tm-heat', 'heat_shimmer', 4, ['rgba(194,65,12,0.1)'], ['rgba(251,146,60,0.09)'], [280, 480], 0.42, [0.08, 0.16], 'wave', 12, 0),
    ],
  },
}

export const ALL_ATMOSPHERIC_ISO2 = Object.keys(COUNTRY_ATMOSPHERICS_48)

export function getCountryAtmospheric(iso2: string | undefined): CountryAtmosphericProfile {
  const key = (iso2 ?? 'IN').toUpperCase()
  return COUNTRY_ATMOSPHERICS_48[key] ?? COUNTRY_ATMOSPHERICS_48.IN
}
