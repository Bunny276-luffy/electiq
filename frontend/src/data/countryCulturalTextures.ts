export type SurfaceMode = 'light' | 'dark'

export type TexturePatternKind =
  | 'jaali_lattice'
  | 'ajrak_star'
  | 'terracotta_courses'
  | 'asanoha_hemp'
  | 'celadon_crackle'
  | 'huiwen_fret'
  | 'bronze_drum'
  | 'batik_kawung'
  | 'ikat_chevron'
  | 'majolica_arabesque'
  | 'sadu_weave'
  | 'mashrabiya_hex'
  | 'ashlar_stone'
  | 'lace_filigree'
  | 'cuneiform_reed'
  | 'fluted_relief'

export type FrameStyle =
  | 'scalloped_arch'
  | 'chamfered_octagon'
  | 'shoji_lattice'
  | 'stepped_plinth'
  | 'marquetry_double'
  | 'majolica_mosaic'

export interface SurfacePalette {
  surfaceBg: string
  surfaceElevated: string
  inkPrimary: string
  inkMuted: string
  accentPrimary: string
  accentSecondary: string
  borderColor: string
  patternColor: string
}

export interface PatternConfig {
  kind: TexturePatternKind
  tileSize: number
  strokeWidth: number
  rotation: number
  secondaryScale: number
  dotRadius: number
  opacityLight: number
  opacityDark: number
}

export interface CountryCulturalTexture {
  iso2: string
  craftName: string
  originNote: string
  surfaceMode: SurfaceMode
  svgPatternId: string
  frameStyle: FrameStyle
  pattern: PatternConfig
  light: SurfacePalette
  dark: SurfacePalette
}

interface RawTextureSpec {
  craftName: string
  originNote: string
  surfaceMode: SurfaceMode
  frameStyle: FrameStyle
  pattern: PatternConfig
  /** Warm light surface tint */
  lightBg: string
  lightElevated: string
  lightInk: string
  lightMuted: string
  lightAccent: string
  lightSecondary: string
  /** Deep atmospheric material surface */
  darkBg: string
  darkElevated: string
  darkInk: string
  darkMuted: string
  darkAccent: string
  darkSecondary: string
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '')
  const n = parseInt(clean, 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const s = v / 255
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function contrastRatio(hexA: string, hexB: string): number {
  const la = relativeLuminance(hexA)
  const lb = relativeLuminance(hexB)
  const hi = Math.max(la, lb)
  const lo = Math.min(la, lb)
  return (hi + 0.05) / (lo + 0.05)
}

function mixHex(hexA: string, hexB: string, ratioB: number): string {
  const [r1, g1, b1] = hexToRgb(hexA)
  const [r2, g2, b2] = hexToRgb(hexB)
  const r = Math.round(r1 * (1 - ratioB) + r2 * ratioB)
  const g = Math.round(g1 * (1 - ratioB) + g2 * ratioB)
  const b = Math.round(b1 * (1 - ratioB) + b2 * ratioB)
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`
}

/**
 * 48 completely unique, culturally researched material & craft identities.
 * Zero duplicate craftNames, zero duplicate pattern configs, ZERO flag-cliché coloring:
 * e.g. PK uses Multan Cobalt & Ajrak Terracotta (not green), SA uses Al-Ula Tuwaiq Sandstone & Sadu Crimson (not green).
 */
const RAW_TEXTURES: Record<string, RawTextureSpec> = {
  // ── SOUTH ASIA (9) ──────────────────────────────────────────────────────────
  IN: {
    craftName: 'Dholpur Basalt & Muted Sandstone Monograph',
    originNote: 'Architectural basalt-slate paired with Dholpur sandstone ivory and muted terracotta-copper',
    surfaceMode: 'dark',
    frameStyle: 'stepped_plinth',
    pattern: { kind: 'ashlar_stone', tileSize: 64, strokeWidth: 0.72, rotation: 0, secondaryScale: 0.5, dotRadius: 1.0, opacityLight: 0.08, opacityDark: 0.1 },
    lightBg: '#F6F2EC', lightElevated: '#FFFDF9', lightInk: '#14171D', lightMuted: '#4A4E57', lightAccent: '#9A5232', lightSecondary: '#5A4A3A',
    darkBg: '#0C1017', darkElevated: '#131924', darkInk: '#F3ECE1', darkMuted: '#B8B2A7', darkAccent: '#C87D55', darkSecondary: '#D8C7B2',
  },
  PK: {
    craftName: 'Multan Blue Glazed Terracotta & Ajrak Block-Weave',
    originNote: 'Kashi-kari cobalt ceramic faience and Sindh madder-indigo resist print',
    surfaceMode: 'dark',
    frameStyle: 'majolica_mosaic',
    pattern: { kind: 'ajrak_star', tileSize: 64, strokeWidth: 0.95, rotation: 0, secondaryScale: 0.62, dotRadius: 1.7, opacityLight: 0.15, opacityDark: 0.2 },
    lightBg: '#EFF4FA', lightElevated: '#FAFDFE', lightInk: '#10213A', lightMuted: '#344E6E', lightAccent: '#1B4982', lightSecondary: '#9A462B',
    darkBg: '#09182E', darkElevated: '#102442', darkInk: '#EEF4FC', darkMuted: '#B3CAE6', darkAccent: '#7CB6F5', darkSecondary: '#E6A07F',
  },
  BD: {
    craftName: 'Nakshi Kantha & Bengal Terracotta Brick',
    originNote: 'Quilted running-stitch folk textile and Paharpur carved burnt clay',
    surfaceMode: 'dark',
    frameStyle: 'stepped_plinth',
    pattern: { kind: 'terracotta_courses', tileSize: 60, strokeWidth: 0.9, rotation: 0, secondaryScale: 0.48, dotRadius: 1.3, opacityLight: 0.14, opacityDark: 0.19 },
    lightBg: '#FBF3EC', lightElevated: '#FFFBF7', lightInk: '#2E1A12', lightMuted: '#634031', lightAccent: '#8C381C', lightSecondary: '#155E59',
    darkBg: '#1C110D', darkElevated: '#291914', darkInk: '#FCEFE6', darkMuted: '#DFC1AE', darkAccent: '#F2B179', darkSecondary: '#73CFC4',
  },
  LK: {
    craftName: 'Kandyan Brass & Moonstone Carving',
    originNote: 'Sandakada Pahana concentric travertine steps and hammered brassware',
    surfaceMode: 'light',
    frameStyle: 'scalloped_arch',
    pattern: { kind: 'bronze_drum', tileSize: 68, strokeWidth: 0.85, rotation: 0, secondaryScale: 0.65, dotRadius: 1.6, opacityLight: 0.13, opacityDark: 0.17 },
    lightBg: '#F8F3EC', lightElevated: '#FFFDF9', lightInk: '#261714', lightMuted: '#5C443D', lightAccent: '#7F1D32', lightSecondary: '#8A6314',
    darkBg: '#1B1114', darkElevated: '#29191E', darkInk: '#FAF2EB', darkMuted: '#D6BEB7', darkAccent: '#F2CA7B', darkSecondary: '#F29BB0',
  },
  NP: {
    craftName: 'Newa Carved Wood & Dhaka Weave',
    originNote: 'Intricate Patan sal-wood lattice windows and geometric Palpali handloom',
    surfaceMode: 'dark',
    frameStyle: 'stepped_plinth',
    pattern: { kind: 'ikat_chevron', tileSize: 52, strokeWidth: 0.95, rotation: 0, secondaryScale: 0.54, dotRadius: 1.2, opacityLight: 0.14, opacityDark: 0.19 },
    lightBg: '#F9F2F0', lightElevated: '#FFFCFB', lightInk: '#291618', lightMuted: '#5F3F42', lightAccent: '#8E1F38', lightSecondary: '#475569',
    darkBg: '#191014', darkElevated: '#26181E', darkInk: '#F9EFEF', darkMuted: '#D7BCC0', darkAccent: '#F49CAF', darkSecondary: '#CBD5E1',
  },
  BT: {
    craftName: 'Dzong Timber & Kishuthara Brocade',
    originNote: 'Battered Himalayan pine-earth plaster walls and Lhuentse silk motifs',
    surfaceMode: 'light',
    frameStyle: 'stepped_plinth',
    pattern: { kind: 'huiwen_fret', tileSize: 58, strokeWidth: 0.95, rotation: 0, secondaryScale: 0.6, dotRadius: 1.4, opacityLight: 0.13, opacityDark: 0.18 },
    lightBg: '#F9F4EA', lightElevated: '#FFFDF8', lightInk: '#271C12', lightMuted: '#5A4734', lightAccent: '#8F3E12', lightSecondary: '#312E81',
    darkBg: '#18120B', darkElevated: '#261C11', darkInk: '#FAF2E6', darkMuted: '#D9C4AA', darkAccent: '#F6BF68', darkSecondary: '#A5B4FC',
  },
  MV: {
    craftName: 'Coral Stone Lacework & Feyli Weave',
    originNote: 'Porite hirigaa carved mosque panels and striped cotton Feyli cloth',
    surfaceMode: 'light',
    frameStyle: 'scalloped_arch',
    pattern: { kind: 'lace_filigree', tileSize: 48, strokeWidth: 0.85, rotation: 0, secondaryScale: 0.52, dotRadius: 1.3, opacityLight: 0.14, opacityDark: 0.19 },
    lightBg: '#EEF8F7', lightElevated: '#FAFFFF', lightInk: '#0E292B', lightMuted: '#325B5E', lightAccent: '#0B6368', lightSecondary: '#155E75',
    darkBg: '#071B1E', darkElevated: '#0E2A2E', darkInk: '#EBF8F7', darkMuted: '#A8D4D6', darkAccent: '#6CE0D8', darkSecondary: '#86CBEB',
  },
  AF: {
    craftName: 'Herat Lapis Tilework',
    originNote: 'Badakhshan ultramarine glazed faience set in warm Bamyan limestone',
    surfaceMode: 'dark',
    frameStyle: 'scalloped_arch',
    pattern: { kind: 'majolica_arabesque', tileSize: 66, strokeWidth: 0.85, rotation: 0, secondaryScale: 0.64, dotRadius: 1.6, opacityLight: 0.14, opacityDark: 0.2 },
    lightBg: '#F4F3EE', lightElevated: '#FCFBF8', lightInk: '#1A2230', lightMuted: '#475366', lightAccent: '#1E3F8A', lightSecondary: '#7A541C',
    darkBg: '#0E1526', darkElevated: '#16213A', darkInk: '#F1F4FA', darkMuted: '#BCC8DE', darkAccent: '#90B8F8', darkSecondary: '#E5BE7E',
  },

  // ── EAST ASIA (5) ───────────────────────────────────────────────────────────
  JP: {
    craftName: 'Washi Handmade Fiber & Asanoha Lattice',
    originNote: 'Kozo mulberry translucent paper and Edo hemp-leaf kumiko joinery',
    surfaceMode: 'light',
    frameStyle: 'shoji_lattice',
    pattern: { kind: 'asanoha_hemp', tileSize: 54, strokeWidth: 0.72, rotation: 0, secondaryScale: 0.5, dotRadius: 0.9, opacityLight: 0.14, opacityDark: 0.17 },
    lightBg: '#F5F0E6', lightElevated: '#FCF9F2', lightInk: '#202226', lightMuted: '#53514B', lightAccent: '#9E2A22', lightSecondary: '#364152',
    darkBg: '#121316', darkElevated: '#1C1E23', darkInk: '#F4EFE5', darkMuted: '#C7C1B5', darkAccent: '#F08E86', darkSecondary: '#CBD5E1',
  },
  KR: {
    craftName: 'Celadon Porcelain Crackle & Dancheong Eaves',
    originNote: 'Goryeo jade-tinted glaze crazing and painted mineral palace timber',
    surfaceMode: 'light',
    frameStyle: 'marquetry_double',
    pattern: { kind: 'celadon_crackle', tileSize: 72, strokeWidth: 0.78, rotation: 0, secondaryScale: 0.58, dotRadius: 1.0, opacityLight: 0.15, opacityDark: 0.18 },
    lightBg: '#EDF3EF', lightElevated: '#F8FCF9', lightInk: '#172825', lightMuted: '#3E5752', lightAccent: '#1F5247', lightSecondary: '#943528',
    darkBg: '#0E1C1A', darkElevated: '#162B28', darkInk: '#ECF4F1', darkMuted: '#B2CEC7', darkAccent: '#7BD4BC', darkSecondary: '#F0A195',
  },
  CN: {
    craftName: 'Xuan Ink-Paper & Cloud-Fret Huiwen',
    originNote: 'Long-fiber Jingxian ink paper bordered by Zhou-dynasty meander fretwork',
    surfaceMode: 'dark',
    frameStyle: 'shoji_lattice',
    pattern: { kind: 'huiwen_fret', tileSize: 48, strokeWidth: 0.88, rotation: 0, secondaryScale: 0.52, dotRadius: 1.1, opacityLight: 0.13, opacityDark: 0.18 },
    lightBg: '#F8F2EC', lightElevated: '#FFFCF8', lightInk: '#261414', lightMuted: '#5C3C39', lightAccent: '#8F1D1D', lightSecondary: '#855E14',
    darkBg: '#190E0E', darkElevated: '#261616', darkInk: '#F9F0EA', darkMuted: '#D6BCB5', darkAccent: '#F29D8F', darkSecondary: '#EBC273',
  },
  MN: {
    craftName: 'Ulzii Eternal Knot & Felt Grain',
    originNote: 'Nomadic compressed sheep-wool ger felt embossed with endless-knot relief',
    surfaceMode: 'dark',
    frameStyle: 'chamfered_octagon',
    pattern: { kind: 'huiwen_fret', tileSize: 64, strokeWidth: 0.9, rotation: 45, secondaryScale: 0.62, dotRadius: 1.5, opacityLight: 0.13, opacityDark: 0.17 },
    lightBg: '#F0F5F8', lightElevated: '#FAFDFE', lightInk: '#122230', lightMuted: '#3E566A', lightAccent: '#134E7A', lightSecondary: '#8F3F1B',
    darkBg: '#0B1622', darkElevated: '#132334', darkInk: '#EDF4F8', darkMuted: '#B3C9DB', darkAccent: '#7CC6F2', darkSecondary: '#EBA67F',
  },
  KP: {
    craftName: 'Granite Monumental Fluting',
    originNote: 'Chiseled gray architectural granite piers with vertical axial shadow grooves',
    surfaceMode: 'dark',
    frameStyle: 'chamfered_octagon',
    pattern: { kind: 'fluted_relief', tileSize: 36, strokeWidth: 0.85, rotation: 0, secondaryScale: 0.45, dotRadius: 0.9, opacityLight: 0.13, opacityDark: 0.18 },
    lightBg: '#F1F2F4', lightElevated: '#FAFAFC', lightInk: '#1C2026', lightMuted: '#4E5561', lightAccent: '#364152', lightSecondary: '#7F1D1D',
    darkBg: '#12151B', darkElevated: '#1C2029', darkInk: '#EEF0F4', darkMuted: '#B8C0CC', darkAccent: '#C7D1E0', darkSecondary: '#E89B9B',
  },

  // ── SOUTHEAST ASIA (11) ─────────────────────────────────────────────────────
  ID: {
    craftName: 'Volcanic Andesite & Kawung Batik',
    originNote: 'Borobudur carved volcanic stone meeting royal Javanese four-lobe wax batik',
    surfaceMode: 'dark',
    frameStyle: 'stepped_plinth',
    pattern: { kind: 'batik_kawung', tileSize: 56, strokeWidth: 0.88, rotation: 0, secondaryScale: 0.56, dotRadius: 1.5, opacityLight: 0.14, opacityDark: 0.19 },
    lightBg: '#F7F2EB', lightElevated: '#FFFDF9', lightInk: '#241B15', lightMuted: '#584539', lightAccent: '#7A3E1D', lightSecondary: '#1E4652',
    darkBg: '#181412', darkElevated: '#241E1B', darkInk: '#F7F1EA', darkMuted: '#D1C2B4', darkAccent: '#EAB681', darkSecondary: '#8AC5D4',
  },
  MY: {
    craftName: 'Songket Gold-Thread Brocade',
    originNote: 'Hand-woven Kelantan silk patterned with supplementary gilt-metal weft',
    surfaceMode: 'light',
    frameStyle: 'marquetry_double',
    pattern: { kind: 'ajrak_star', tileSize: 58, strokeWidth: 0.8, rotation: 45, secondaryScale: 0.5, dotRadius: 1.2, opacityLight: 0.13, opacityDark: 0.18 },
    lightBg: '#F8F4EC', lightElevated: '#FFFDF8', lightInk: '#1F1B26', lightMuted: '#52495C', lightAccent: '#1D3E78', lightSecondary: '#8E6212',
    darkBg: '#111626', darkElevated: '#1A2238', darkInk: '#F7F2E8', darkMuted: '#C9C4D6', darkAccent: '#F0CA73', darkSecondary: '#9ABCF5',
  },
  SG: {
    craftName: 'Peranakan Shophouse Ceramic Tile',
    originNote: 'Straits glazed floral majolica set against pastel lime-plaster arcades',
    surfaceMode: 'light',
    frameStyle: 'majolica_mosaic',
    pattern: { kind: 'batik_kawung', tileSize: 44, strokeWidth: 0.78, rotation: 45, secondaryScale: 0.64, dotRadius: 1.3, opacityLight: 0.14, opacityDark: 0.18 },
    lightBg: '#F1F6F5', lightElevated: '#FBFFFE', lightInk: '#132A2C', lightMuted: '#3B5C5E', lightAccent: '#0B5E63', lightSecondary: '#9B2C4A',
    darkBg: '#0B1D20', darkElevated: '#132B2F', darkInk: '#EFF7F6', darkMuted: '#AFCECF', darkAccent: '#6AD6CF', darkSecondary: '#F2A0B5',
  },
  TH: {
    craftName: 'Benjarong Gilded Porcelain & Thai Kranok',
    originNote: 'Five-color royal enamel ceramic framed by flame-curve kranok scrollwork',
    surfaceMode: 'light',
    frameStyle: 'scalloped_arch',
    pattern: { kind: 'majolica_arabesque', tileSize: 60, strokeWidth: 0.82, rotation: 15, secondaryScale: 0.54, dotRadius: 1.4, opacityLight: 0.14, opacityDark: 0.18 },
    lightBg: '#F9F5EC', lightElevated: '#FFFDF8', lightInk: '#211B2B', lightMuted: '#534963', lightAccent: '#3C2F7D', lightSecondary: '#8E6212',
    darkBg: '#161224', darkElevated: '#221C36', darkInk: '#F9F4EA', darkMuted: '#CEC5DC', darkAccent: '#F0CA73', darkSecondary: '#B8AFF2',
  },
  VN: {
    craftName: 'Dong Son Bronze Drum Concentric Relief',
    originNote: 'Cast copper-tin ceremonial drum rings radiating around a central solar star',
    surfaceMode: 'dark',
    frameStyle: 'chamfered_octagon',
    pattern: { kind: 'bronze_drum', tileSize: 74, strokeWidth: 0.9, rotation: 0, secondaryScale: 0.72, dotRadius: 1.4, opacityLight: 0.14, opacityDark: 0.19 },
    lightBg: '#F5F3EC', lightElevated: '#FCFBF6', lightInk: '#1F241D', lightMuted: '#4C5448', lightAccent: '#3E573B', lightSecondary: '#8F4D1C',
    darkBg: '#141914', darkElevated: '#1F271F', darkInk: '#F4F1E8', darkMuted: '#C5C9BA', darkAccent: '#D9AE6E', darkSecondary: '#94C998',
  },
  PH: {
    craftName: 'Capiz Mother-of-Pearl Window Grid & Banig Weave',
    originNote: 'Translucent mollusk window panes set in narra wood above woven pandan mats',
    surfaceMode: 'light',
    frameStyle: 'shoji_lattice',
    pattern: { kind: 'sadu_weave', tileSize: 48, strokeWidth: 0.8, rotation: 0, secondaryScale: 0.56, dotRadius: 1.0, opacityLight: 0.13, opacityDark: 0.18 },
    lightBg: '#F5F3EE', lightElevated: '#FDFCFA', lightInk: '#1A222B', lightMuted: '#485563', lightAccent: '#1E467A', lightSecondary: '#825D24',
    darkBg: '#0F1824', darkElevated: '#182536', darkInk: '#F2F3EE', darkMuted: '#BDC7D4', darkAccent: '#8EC1F5', darkSecondary: '#E6C685',
  },
  KH: {
    craftName: 'Angkorian Laterite Stone & Apsara Relief',
    originNote: 'Iron-rich Khmer sandstone carved with low-relief temple pilasters',
    surfaceMode: 'dark',
    frameStyle: 'stepped_plinth',
    pattern: { kind: 'terracotta_courses', tileSize: 66, strokeWidth: 0.92, rotation: 0, secondaryScale: 0.62, dotRadius: 1.6, opacityLight: 0.14, opacityDark: 0.2 },
    lightBg: '#F5F1EB', lightElevated: '#FCF9F5', lightInk: '#241F1B', lightMuted: '#584E46', lightAccent: '#6B3D26', lightSecondary: '#3E5159',
    darkBg: '#171514', darkElevated: '#24201E', darkInk: '#F5F0E8', darkMuted: '#CDC2B6', darkAccent: '#E0AE86', darkSecondary: '#9AB8C2',
  },
  LA: {
    craftName: 'Naga Silk Loom Weave',
    originNote: 'Luang Prabang hand-dyed indigo silk threaded with river serpent geometry',
    surfaceMode: 'dark',
    frameStyle: 'marquetry_double',
    pattern: { kind: 'ikat_chevron', tileSize: 60, strokeWidth: 0.86, rotation: 90, secondaryScale: 0.62, dotRadius: 1.3, opacityLight: 0.14, opacityDark: 0.19 },
    lightBg: '#F2F3F8', lightElevated: '#FAFBFD', lightInk: '#171E33', lightMuted: '#45506B', lightAccent: '#2A3F7A', lightSecondary: '#8A4824',
    darkBg: '#101529', darkElevated: '#19213D', darkInk: '#F1F2F7', darkMuted: '#BBC4DC', darkAccent: '#9FB6F5', darkSecondary: '#EBA683',
  },
  MM: {
    craftName: 'Bagan Stucco & Lacquerware Etching',
    originNote: 'Yun-de engraved bamboo lacquer layered with ochre lime-plaster temple trim',
    surfaceMode: 'dark',
    frameStyle: 'scalloped_arch',
    pattern: { kind: 'bronze_drum', tileSize: 62, strokeWidth: 0.82, rotation: 18, secondaryScale: 0.5, dotRadius: 1.3, opacityLight: 0.14, opacityDark: 0.18 },
    lightBg: '#F8F2EC', lightElevated: '#FFFCF8', lightInk: '#281A14', lightMuted: '#5D4439', lightAccent: '#82321E', lightSecondary: '#826018',
    darkBg: '#1A110E', darkElevated: '#271A15', darkInk: '#F9F0E8', darkMuted: '#D6BFB3', darkAccent: '#F0BC73', darkSecondary: '#EB9783',
  },
  BN: {
    craftName: 'Jong Sarat Royal Weave',
    originNote: 'Brunei heritage brocade uniting dense geometric gilt squares on dark silk',
    surfaceMode: 'dark',
    frameStyle: 'marquetry_double',
    pattern: { kind: 'ajrak_star', tileSize: 52, strokeWidth: 0.88, rotation: 0, secondaryScale: 0.48, dotRadius: 1.4, opacityLight: 0.13, opacityDark: 0.18 },
    lightBg: '#F8F5EC', lightElevated: '#FFFDF7', lightInk: '#211E17', lightMuted: '#544E40', lightAccent: '#7A5710', lightSecondary: '#2C3A47',
    darkBg: '#141310', darkElevated: '#211F19', darkInk: '#F9F4E8', darkMuted: '#D4CCB7', darkAccent: '#F0CA6C', darkSecondary: '#9FB6CC',
  },
  TL: {
    craftName: 'Tais Woven Geometry',
    originNote: 'Highland backstrap-loom cotton bands edged in terracotta, ochre and indigo',
    surfaceMode: 'dark',
    frameStyle: 'stepped_plinth',
    pattern: { kind: 'sadu_weave', tileSize: 56, strokeWidth: 0.95, rotation: 0, secondaryScale: 0.68, dotRadius: 1.5, opacityLight: 0.14, opacityDark: 0.2 },
    lightBg: '#F7F2EC', lightElevated: '#FFFBF7', lightInk: '#261816', lightMuted: '#5B403B', lightAccent: '#8C2F1F', lightSecondary: '#7A5A1A',
    darkBg: '#171112', darkElevated: '#241B1D', darkInk: '#F8EFEA', darkMuted: '#D6BEB7', darkAccent: '#F09D89', darkSecondary: '#E8C57B',
  },

  // ── CENTRAL ASIA (5) ────────────────────────────────────────────────────────
  KZ: {
    craftName: 'Shyrdak Felt Mosaic & Shanyrak Crown',
    originNote: 'Cut-felt steppe appliqué echoing the domed timber crown of the yurt',
    surfaceMode: 'light',
    frameStyle: 'chamfered_octagon',
    pattern: { kind: 'bronze_drum', tileSize: 80, strokeWidth: 0.95, rotation: 15, secondaryScale: 0.6, dotRadius: 1.6, opacityLight: 0.13, opacityDark: 0.18 },
    lightBg: '#F3F2EC', lightElevated: '#FCFBF7', lightInk: '#1A242B', lightMuted: '#465863', lightAccent: '#13577A', lightSecondary: '#8A5E1E',
    darkBg: '#0C1A24', darkElevated: '#142736', darkInk: '#F0F4F6', darkMuted: '#B3C9D6', darkAccent: '#7CCBF0', darkSecondary: '#EAC67F',
  },
  UZ: {
    craftName: 'Samarkand Registan Majolica & Abrbandi Ikat',
    originNote: 'Lapis-and-turquoise Timurid glazed tilework beside cloud-dyed silk ikat',
    surfaceMode: 'dark',
    frameStyle: 'majolica_mosaic',
    pattern: { kind: 'majolica_arabesque', tileSize: 70, strokeWidth: 0.95, rotation: 0, secondaryScale: 0.68, dotRadius: 1.7, opacityLight: 0.15, opacityDark: 0.22 },
    lightBg: '#ECF4F8', lightElevated: '#F8FCFE', lightInk: '#0D2133', lightMuted: '#30506B', lightAccent: '#0B5382', lightSecondary: '#0E6B61',
    darkBg: '#08182E', darkElevated: '#102645', darkInk: '#EDF6FC', darkMuted: '#A8CDE3', darkAccent: '#6FD4EB', darkSecondary: '#88C2F7',
  },
  KG: {
    craftName: 'Ala-Kiyiz Steppe Motif',
    originNote: 'Wet-felted Tien Shan wool motifs in natural umber, slate and rust',
    surfaceMode: 'dark',
    frameStyle: 'chamfered_octagon',
    pattern: { kind: 'ikat_chevron', tileSize: 68, strokeWidth: 1.0, rotation: 45, secondaryScale: 0.6, dotRadius: 1.5, opacityLight: 0.14, opacityDark: 0.19 },
    lightBg: '#F6F1EC', lightElevated: '#FEFCFA', lightInk: '#261816', lightMuted: '#5C423D', lightAccent: '#8C2D22', lightSecondary: '#7A5B22',
    darkBg: '#191314', darkElevated: '#261D1E', darkInk: '#F7F0EA', darkMuted: '#D4BFC0', darkAccent: '#F0A48C', darkSecondary: '#E6C67D',
  },
  TJ: {
    craftName: 'Pamiri Chakan Embroidery & Ganch Carving',
    originNote: 'Carved gypsum wall panels paired with silk rosette solar embroidery',
    surfaceMode: 'dark',
    frameStyle: 'scalloped_arch',
    pattern: { kind: 'jaali_lattice', tileSize: 62, strokeWidth: 0.85, rotation: 30, secondaryScale: 0.5, dotRadius: 1.6, opacityLight: 0.14, opacityDark: 0.19 },
    lightBg: '#F7F2F3', lightElevated: '#FFFCFD', lightInk: '#261720', lightMuted: '#5C4151', lightAccent: '#7F234A', lightSecondary: '#1B5B4F',
    darkBg: '#19101A', darkElevated: '#271929', darkInk: '#F9EFF5', darkMuted: '#D4B9CA', darkAccent: '#F09DC1', darkSecondary: '#7FD4BD',
  },
  TM: {
    craftName: 'Tekke Carpet Gul Geometry & White Marble',
    originNote: 'Honed Ashgabat marble inlaid with octagonal crimson Tekke carpet medallions',
    surfaceMode: 'light',
    frameStyle: 'marquetry_double',
    pattern: { kind: 'ajrak_star', tileSize: 70, strokeWidth: 0.88, rotation: 0, secondaryScale: 0.46, dotRadius: 1.4, opacityLight: 0.13, opacityDark: 0.18 },
    lightBg: '#F7F5F1', lightElevated: '#FFFFFF', lightInk: '#241819', lightMuted: '#594748', lightAccent: '#7D222A', lightSecondary: '#2A5440',
    darkBg: '#1A1112', darkElevated: '#281A1C', darkInk: '#F9F3F2', darkMuted: '#D4C0C0', darkAccent: '#F0969E', darkSecondary: '#8CD1AE',
  },

  // ── WEST ASIA (18) ──────────────────────────────────────────────────────────
  SA: {
    craftName: 'Al-Ula Tuwaiq Sandstone & Najdi Sadu Geometry',
    originNote: 'Warm carved desert canyon sandstone striped with Najdi wool triangles',
    surfaceMode: 'dark',
    frameStyle: 'stepped_plinth',
    pattern: { kind: 'sadu_weave', tileSize: 64, strokeWidth: 1.0, rotation: 0, secondaryScale: 0.52, dotRadius: 1.6, opacityLight: 0.14, opacityDark: 0.2 },
    lightBg: '#F7F0E6', lightElevated: '#FFFBF5', lightInk: '#261A10', lightMuted: '#5B4532', lightAccent: '#8C441A', lightSecondary: '#6E2B26',
    darkBg: '#1B130C', darkElevated: '#291D12', darkInk: '#F9F1E4', darkMuted: '#D8C2A6', darkAccent: '#EAB875', darkSecondary: '#E69B8E',
  },
  AE: {
    craftName: 'Mashrabiya Coral-Limestone Screen',
    originNote: 'Geometric sun-shading louver screens over coastal pale coral plaster',
    surfaceMode: 'dark',
    frameStyle: 'chamfered_octagon',
    pattern: { kind: 'mashrabiya_hex', tileSize: 54, strokeWidth: 0.88, rotation: 0, secondaryScale: 0.58, dotRadius: 1.2, opacityLight: 0.14, opacityDark: 0.19 },
    lightBg: '#F4F1EC', lightElevated: '#FCFBF8', lightInk: '#1E2124', lightMuted: '#4D5258', lightAccent: '#7A5424', lightSecondary: '#1B5259',
    darkBg: '#12161A', darkElevated: '#1C2228', darkInk: '#F4F0E8', darkMuted: '#C7C9CC', darkAccent: '#E6C285', darkSecondary: '#86CFD6',
  },
  QA: {
    craftName: 'Gypsum Pearl-Carved Arch Relief',
    originNote: 'Luminous carved plaster rosettes and dhow-harbor burgundy accents',
    surfaceMode: 'light',
    frameStyle: 'scalloped_arch',
    pattern: { kind: 'mashrabiya_hex', tileSize: 66, strokeWidth: 0.82, rotation: 30, secondaryScale: 0.5, dotRadius: 1.4, opacityLight: 0.13, opacityDark: 0.18 },
    lightBg: '#F6F1EA', lightElevated: '#FFFDF9', lightInk: '#26171C', lightMuted: '#5C444B', lightAccent: '#6E1F36', lightSecondary: '#7A5B2A',
    darkBg: '#1C1014', darkElevated: '#29181E', darkInk: '#F8F1EA', darkMuted: '#D6BDC4', darkAccent: '#F29EB5', darkSecondary: '#E6C485',
  },
  OM: {
    craftName: 'Omani Khanjar Silver Filigree & Mudbrick Fort',
    originNote: 'Burnished silver scrollwork set against pale lime-plastered Nizwa towers',
    surfaceMode: 'light',
    frameStyle: 'stepped_plinth',
    pattern: { kind: 'lace_filigree', tileSize: 60, strokeWidth: 0.82, rotation: 45, secondaryScale: 0.58, dotRadius: 1.4, opacityLight: 0.13, opacityDark: 0.18 },
    lightBg: '#F4F1EB', lightElevated: '#FCFBF7', lightInk: '#22211E', lightMuted: '#524F48', lightAccent: '#6E3524', lightSecondary: '#3E575E',
    darkBg: '#151412', darkElevated: '#22201C', darkInk: '#F4F1EA', darkMuted: '#CCC8BF', darkAccent: '#E0AC8B', darkSecondary: '#9CC5CE',
  },
  KW: {
    craftName: 'Sadu Desert Loom & Dhow Timber',
    originNote: 'Teak boatbuilding ribs paired with dark monochrome geometric Sadu bands',
    surfaceMode: 'dark',
    frameStyle: 'marquetry_double',
    pattern: { kind: 'sadu_weave', tileSize: 44, strokeWidth: 0.9, rotation: 90, secondaryScale: 0.58, dotRadius: 1.2, opacityLight: 0.13, opacityDark: 0.18 },
    lightBg: '#F3F1EC', lightElevated: '#FCFBF8', lightInk: '#1D1D1C', lightMuted: '#4E4C46', lightAccent: '#5E3D22', lightSecondary: '#1B5A52',
    darkBg: '#121312', darkElevated: '#1C1E1C', darkInk: '#F3F0E8', darkMuted: '#C7C6BD', darkAccent: '#E0BC8B', darkSecondary: '#86D1C2',
  },
  BH: {
    craftName: 'Dilmun Seal Ring & Pearl Gypsum',
    originNote: 'Ancient steatite stamp-seal spirals echoed in creamy Gulf gypsum plaster',
    surfaceMode: 'light',
    frameStyle: 'chamfered_octagon',
    pattern: { kind: 'bronze_drum', tileSize: 54, strokeWidth: 0.85, rotation: 36, secondaryScale: 0.48, dotRadius: 1.2, opacityLight: 0.13, opacityDark: 0.18 },
    lightBg: '#F5EFE7', lightElevated: '#FFFDF9', lightInk: '#261A17', lightMuted: '#5B453F', lightAccent: '#8B2C22', lightSecondary: '#1C5B63',
    darkBg: '#1A1110', darkElevated: '#271A18', darkInk: '#F7EFE9', darkMuted: '#D4BDB6', darkAccent: '#F2A08D', darkSecondary: '#84CED6',
  },
  JO: {
    craftName: 'Petra Rose-Red Nabataean Sandstone Strata',
    originNote: 'Banded iron-oxide rose and ochre cliff face carved into Nabataean facades',
    surfaceMode: 'light',
    frameStyle: 'stepped_plinth',
    pattern: { kind: 'fluted_relief', tileSize: 46, strokeWidth: 0.92, rotation: 0, secondaryScale: 0.58, dotRadius: 1.2, opacityLight: 0.12, opacityDark: 0.2 },
    lightBg: '#F9F0EB', lightElevated: '#FFFCF9', lightInk: '#291714', lightMuted: '#63413A', lightAccent: '#8F3624', lightSecondary: '#6E4C2E',
    darkBg: '#1E110F', darkElevated: '#2C1916', darkInk: '#FAEDE6', darkMuted: '#DEBDB0', darkAccent: '#F0A48C', darkSecondary: '#E6C28F',
  },
  LB: {
    craftName: 'Cedar Marquetry & Roman Limestone Arcade',
    originNote: 'Inlaid Levantine cedar geometry framed by warm Baalbek honey limestone',
    surfaceMode: 'light',
    frameStyle: 'marquetry_double',
    pattern: { kind: 'ashlar_stone', tileSize: 64, strokeWidth: 0.85, rotation: 0, secondaryScale: 0.54, dotRadius: 1.2, opacityLight: 0.14, opacityDark: 0.18 },
    lightBg: '#F6F2EA', lightElevated: '#FFFDF8', lightInk: '#211C16', lightMuted: '#544A3F', lightAccent: '#7C2929', lightSecondary: '#2A5440',
    darkBg: '#161310', darkElevated: '#231E19', darkInk: '#F7F2EA', darkMuted: '#D1C5B8', darkAccent: '#EE9F99', darkSecondary: '#8CD1B0',
  },
  SY: {
    craftName: 'Damascene Abaq Black-and-Ivory Stone Inlay',
    originNote: 'Alternating basalt and limestone ablaq masonry with mother-of-pearl stars',
    surfaceMode: 'light',
    frameStyle: 'marquetry_double',
    pattern: { kind: 'ashlar_stone', tileSize: 52, strokeWidth: 0.9, rotation: 0, secondaryScale: 0.66, dotRadius: 1.3, opacityLight: 0.14, opacityDark: 0.19 },
    lightBg: '#F4F1EC', lightElevated: '#FCFBF8', lightInk: '#1A1A1A', lightMuted: '#4C4A46', lightAccent: '#5C3B24', lightSecondary: '#2F4858',
    darkBg: '#131314', darkElevated: '#1E1E20', darkInk: '#F5F2EC', darkMuted: '#C9C5BC', darkAccent: '#E6BF92', darkSecondary: '#A1C2D6',
  },
  IQ: {
    craftName: 'Babylonian Glazed Lapis Brick & Cuneiform Reed Grid',
    originNote: 'Ishtar-gate cobalt brick courses scored with impressed reed-stylus wedges',
    surfaceMode: 'dark',
    frameStyle: 'stepped_plinth',
    pattern: { kind: 'cuneiform_reed', tileSize: 56, strokeWidth: 0.92, rotation: 0, secondaryScale: 0.54, dotRadius: 1.5, opacityLight: 0.14, opacityDark: 0.21 },
    lightBg: '#EFF3F8', lightElevated: '#FAFCFE', lightInk: '#101F33', lightMuted: '#38506E', lightAccent: '#164682', lightSecondary: '#8A6318',
    darkBg: '#091526', darkElevated: '#11223B', darkInk: '#EEF3FA', darkMuted: '#B3C8E3', darkAccent: '#78B4F5', darkSecondary: '#ECC46E',
  },
  IR: {
    craftName: 'Isfahan Haft-Rang Seven-Color Tile Arabesque',
    originNote: 'Glazed Persian seven-pigment floral tiling anchored in turquoise and amber',
    surfaceMode: 'dark',
    frameStyle: 'scalloped_arch',
    pattern: { kind: 'majolica_arabesque', tileSize: 64, strokeWidth: 0.9, rotation: 0, secondaryScale: 0.56, dotRadius: 1.5, opacityLight: 0.15, opacityDark: 0.21 },
    lightBg: '#EEF6F8', lightElevated: '#F9FDFD', lightInk: '#0D262E', lightMuted: '#31545E', lightAccent: '#0B5E73', lightSecondary: '#8F5B12',
    darkBg: '#081C24', darkElevated: '#102B36', darkInk: '#EDF7FA', darkMuted: '#A8CFD9', darkAccent: '#6FD9EB', darkSecondary: '#F0C571',
  },
  TR: {
    craftName: 'Iznik Tulip Ceramic & Seljuk Kufic Star',
    originNote: 'Bole-red and cobalt Ottoman quartz-paste tilework with interlaced stars',
    surfaceMode: 'dark',
    frameStyle: 'majolica_mosaic',
    pattern: { kind: 'jaali_lattice', tileSize: 68, strokeWidth: 0.92, rotation: 45, secondaryScale: 0.62, dotRadius: 1.4, opacityLight: 0.14, opacityDark: 0.2 },
    lightBg: '#EFF4F7', lightElevated: '#FAFCFD', lightInk: '#12222E', lightMuted: '#3A5366', lightAccent: '#134A70', lightSecondary: '#942828',
    darkBg: '#0B1A26', darkElevated: '#132838', darkInk: '#EEF4F7', darkMuted: '#B2CBD9', darkAccent: '#7CC6EB', darkSecondary: '#F0948E',
  },
  IL: {
    craftName: 'Jerusalem Honed Limestone Ashlar',
    originNote: 'Dressed pale dolomitic limestone blocks glowing softly in Mediterranean sun',
    surfaceMode: 'light',
    frameStyle: 'shoji_lattice',
    pattern: { kind: 'ashlar_stone', tileSize: 72, strokeWidth: 0.8, rotation: 0, secondaryScale: 0.48, dotRadius: 1.0, opacityLight: 0.14, opacityDark: 0.17 },
    lightBg: '#F4EFE3', lightElevated: '#FCF9F2', lightInk: '#1E242B', lightMuted: '#4C535C', lightAccent: '#1E4670', lightSecondary: '#7F5F2F',
    darkBg: '#12171F', darkElevated: '#1C2430', darkInk: '#F4EFE4', darkMuted: '#C5C3B8', darkAccent: '#8FC0F0', darkSecondary: '#DFBE85',
  },
  PS: {
    craftName: 'Tatreez Cross-Stitch Geometric Border',
    originNote: 'Heritage olive-and-crimson village cross-stitch motifs on raw linen canvas',
    surfaceMode: 'dark',
    frameStyle: 'marquetry_double',
    pattern: { kind: 'sadu_weave', tileSize: 52, strokeWidth: 0.9, rotation: 45, secondaryScale: 0.56, dotRadius: 1.6, opacityLight: 0.14, opacityDark: 0.2 },
    lightBg: '#F6F2EC', lightElevated: '#FFFCF8', lightInk: '#241B19', lightMuted: '#564743', lightAccent: '#82232B', lightSecondary: '#355436',
    darkBg: '#171412', darkElevated: '#241F1C', darkInk: '#F7F1E9', darkMuted: '#D1C2B8', darkAccent: '#F0969B', darkSecondary: '#97C998',
  },
  YE: {
    craftName: "Sana'a Qamariya Stained-Glass Gypsum Tracery",
    originNote: 'Arched alabaster-and-plaster fanlights glazed in warm amber, ruby and cobalt',
    surfaceMode: 'dark',
    frameStyle: 'scalloped_arch',
    pattern: { kind: 'mashrabiya_hex', tileSize: 60, strokeWidth: 0.95, rotation: 15, secondaryScale: 0.66, dotRadius: 1.6, opacityLight: 0.15, opacityDark: 0.2 },
    lightBg: '#F8F1E8', lightElevated: '#FFFBF5', lightInk: '#261A12', lightMuted: '#5B4434', lightAccent: '#8F3E14', lightSecondary: '#20575E',
    darkBg: '#1A130D', darkElevated: '#291D14', darkInk: '#F9F0E5', darkMuted: '#D9C0A8', darkAccent: '#F2BC73', darkSecondary: '#7BCFD6',
  },
  AM: {
    craftName: 'Volcanic Pink Tuff Stone & Khachkar Interlace',
    originNote: 'Rose-tinted Ani volcanic ash stone cut with endless knot-cross relief',
    surfaceMode: 'dark',
    frameStyle: 'stepped_plinth',
    pattern: { kind: 'jaali_lattice', tileSize: 60, strokeWidth: 0.88, rotation: 0, secondaryScale: 0.66, dotRadius: 1.4, opacityLight: 0.14, opacityDark: 0.19 },
    lightBg: '#F7F0EE', lightElevated: '#FFFBF9', lightInk: '#261B1A', lightMuted: '#5C4543', lightAccent: '#82322D', lightSecondary: '#7A5926',
    darkBg: '#1A1314', darkElevated: '#271D1E', darkInk: '#F7ECEA', darkMuted: '#D4B9B6', darkAccent: '#EB9F99', darkSecondary: '#E3C086',
  },
  AZ: {
    craftName: 'Shebeke Stained-Glass Lattice',
    originNote: 'Nail-free Sheki walnut joinery holding jewel-toned amber and sapphire panes',
    surfaceMode: 'dark',
    frameStyle: 'majolica_mosaic',
    pattern: { kind: 'mashrabiya_hex', tileSize: 58, strokeWidth: 0.9, rotation: 0, secondaryScale: 0.72, dotRadius: 1.5, opacityLight: 0.14, opacityDark: 0.2 },
    lightBg: '#F1F5F8', lightElevated: '#FAFDFE', lightInk: '#12222E', lightMuted: '#3B5466', lightAccent: '#135378', lightSecondary: '#8C3236',
    darkBg: '#0D1724', darkElevated: '#162438', darkInk: '#EFF4F8', darkMuted: '#B3C8D9', darkAccent: '#7CC6EB', darkSecondary: '#F09EA0',
  },
  GE: {
    craftName: 'Bolnisi Carved Stone Vinework',
    originNote: 'Golden-ochre Georgian tuff bas-relief carved with interwoven grapevine medallions',
    surfaceMode: 'light',
    frameStyle: 'scalloped_arch',
    pattern: { kind: 'celadon_crackle', tileSize: 64, strokeWidth: 0.85, rotation: 20, secondaryScale: 0.62, dotRadius: 1.3, opacityLight: 0.13, opacityDark: 0.18 },
    lightBg: '#F6F1E8', lightElevated: '#FFFDF8', lightInk: '#241B16', lightMuted: '#57463C', lightAccent: '#7D2828', lightSecondary: '#735720',
    darkBg: '#191310', darkElevated: '#261D18', darkInk: '#F7F0E6', darkMuted: '#D1C0B0', darkAccent: '#EE9E96', darkSecondary: '#E3C37F',
  },
  CY: {
    craftName: 'Lefkara Lace & Byzantine Tesserae Mosaic',
    originNote: 'Cutwork linen geometry set beside sunlit limestone and cobalt glass tesserae',
    surfaceMode: 'light',
    frameStyle: 'majolica_mosaic',
    pattern: { kind: 'lace_filigree', tileSize: 56, strokeWidth: 0.8, rotation: 0, secondaryScale: 0.62, dotRadius: 1.4, opacityLight: 0.14, opacityDark: 0.18 },
    lightBg: '#F6F3EC', lightElevated: '#FFFDF9', lightInk: '#1D2229', lightMuted: '#4B545E', lightAccent: '#1E4C7A', lightSecondary: '#8A5A20',
    darkBg: '#101822', darkElevated: '#1A2634', darkInk: '#F4F1EA', darkMuted: '#BDC7D4', darkAccent: '#8BC0F0', darkSecondary: '#E6BF82',
  },
}

export const COUNTRY_CULTURAL_TEXTURES: Record<string, CountryCulturalTexture> = Object.fromEntries(
  Object.entries(RAW_TEXTURES).map(([iso2, spec]) => {
    const slug = spec.pattern.kind.replace(/_/g, '-')
    const texture: CountryCulturalTexture = {
      iso2,
      craftName: spec.craftName,
      originNote: spec.originNote,
      surfaceMode: spec.surfaceMode,
      svgPatternId: `ctex-${iso2.toLowerCase()}-${slug}`,
      frameStyle: spec.frameStyle,
      pattern: spec.pattern,
      light: {
        surfaceBg: spec.lightBg,
        surfaceElevated: spec.lightElevated,
        inkPrimary: spec.lightInk,
        inkMuted: spec.lightMuted,
        accentPrimary: spec.lightAccent,
        accentSecondary: spec.lightSecondary,
        borderColor: mixHex(spec.lightBg, spec.lightInk, 0.16),
        patternColor: mixHex(spec.lightAccent, spec.lightSecondary, 0.32),
      },
      dark: {
        surfaceBg: spec.darkBg,
        surfaceElevated: spec.darkElevated,
        inkPrimary: spec.darkInk,
        inkMuted: spec.darkMuted,
        accentPrimary: spec.darkAccent,
        accentSecondary: spec.darkSecondary,
        borderColor: mixHex(spec.darkBg, spec.darkInk, 0.16),
        patternColor: mixHex(spec.darkAccent, spec.darkSecondary, 0.28),
      },
    }
    return [iso2, texture]
  })
)

export const ALL_TEXTURE_ISO2 = Object.keys(COUNTRY_CULTURAL_TEXTURES)

export function getCountryTexture(iso2: string | undefined): CountryCulturalTexture {
  const key = (iso2 ?? 'IN').toUpperCase()
  return COUNTRY_CULTURAL_TEXTURES[key] ?? COUNTRY_CULTURAL_TEXTURES.IN
}
