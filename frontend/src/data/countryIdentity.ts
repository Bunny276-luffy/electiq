import type { CountryRecord } from '../types/electiq'

export type LayoutVariant =
  | 'monumental_split'
  | 'cinema_panorama'
  | 'asymmetric_bento'
  | 'ceremonial_diptych'

export type ParticleFamily =
  | 'saffron'
  | 'sakura'
  | 'lantern'
  | 'steppe'
  | 'star_dust'
  | 'batik'

export interface CountryIdentity {
  variant: LayoutVariant
  particle: ParticleFamily
  /** Hero / glowing dark-stage vibrant brand accent */
  glow: string
  /** Secondary dual-tone accent for lasers, rings & trims */
  secondary: string
  /** Optional third trim (e.g., tricolor micro-stripe for India) */
  tricolor?: [string, string, string]
  /** Primary button fill & text on dark overture hero */
  ctaBg: string
  ctaText: string
  /** Subtle tint mixed (4%) into reading surface in Light mode */
  surfaceTintHex: string
  /** Subtle tint mixed (7%) into reading surface in Dark mode */
  surfaceDarkTintHex: string
  /** Light-mode readable civic accent (>= 4.5:1 on light) */
  accentLight: string
  /** Dark-mode readable civic accent (>= 4.5:1 on #0B0F19) */
  accentDark: string
  /** Rich vivid country hero gradient (white text >= 7:1 contrast!) */
  heroBg: string
  /** Crisp vibrant paper background (ZERO drab beige!) */
  lightPaper: string
  /** Rich jewel-toned dark background */
  darkPaper: string
  /** Vivid dual-tone accent gradient for motion bars, underlines & progress */
  vividGradient: string
  /** High-contrast (>= 4.5:1 with #FFFFFF text) gradient for CTA buttons & active pills */
  ctaGradient: string
  /** Human label describing layout archetype */
  variantLabel: string
}

const IDENTITY_OVERRIDES: Record<string, Partial<CountryIdentity>> = {
  IN: {
    variant: 'monumental_split',
    particle: 'saffron',
    glow: '#FF9933',
    secondary: '#16A34A',
    tricolor: ['#FF9933', '#FFFFFF', '#138808'],
    ctaBg: '#FF9933',
    ctaText: '#0B1628',
    surfaceTintHex: '#EA580C',
    surfaceDarkTintHex: '#0F2952',
    accentLight: '#9A3412',
    accentDark: '#FDBA74',
  },
  JP: {
    variant: 'cinema_panorama',
    particle: 'sakura',
    glow: '#E11D48',
    secondary: '#FDA4AF',
    ctaBg: '#BC002D',
    ctaText: '#FAF9F6',
    surfaceTintHex: '#BC002D',
    surfaceDarkTintHex: '#3B0A16',
    accentLight: '#9F1239',
    accentDark: '#FDA4AF',
  },
  ID: {
    variant: 'monumental_split',
    particle: 'batik',
    glow: '#EF4444',
    secondary: '#F59E0B',
    ctaBg: '#DC2626',
    ctaText: '#FFF8F6',
    surfaceTintHex: '#DC2626',
    surfaceDarkTintHex: '#3B1111',
    accentLight: '#B91C1C',
    accentDark: '#FCA5A5',
  },
  CN: {
    variant: 'ceremonial_diptych',
    particle: 'lantern',
    glow: '#EF4444',
    secondary: '#F59E0B',
    ctaBg: '#B91C1C',
    ctaText: '#FEF3C7',
    surfaceTintHex: '#B91C1C',
    surfaceDarkTintHex: '#3B0D0D',
    accentLight: '#991B1B',
    accentDark: '#FCA5A5',
  },
  KR: {
    variant: 'cinema_panorama',
    particle: 'sakura',
    glow: '#3B82F6',
    secondary: '#E11D48',
    ctaBg: '#1D4ED8',
    ctaText: '#F8FAFC',
    surfaceTintHex: '#1D4ED8',
    surfaceDarkTintHex: '#0E2044',
    accentLight: '#1E40AF',
    accentDark: '#93C5FD',
  },
  KZ: {
    variant: 'asymmetric_bento',
    particle: 'steppe',
    glow: '#06B6D4',
    secondary: '#EAB308',
    ctaBg: '#0284C7',
    ctaText: '#F8FAFC',
    surfaceTintHex: '#0284C7',
    surfaceDarkTintHex: '#062638',
    accentLight: '#0369A1',
    accentDark: '#67E8F9',
  },
  UZ: {
    variant: 'asymmetric_bento',
    particle: 'steppe',
    glow: '#0EA5E9',
    secondary: '#10B981',
    ctaBg: '#0284C7',
    ctaText: '#F8FAFC',
    surfaceTintHex: '#0284C7',
    surfaceDarkTintHex: '#072A3A',
    accentLight: '#0369A1',
    accentDark: '#7DD3FC',
  },
  SA: {
    variant: 'ceremonial_diptych',
    particle: 'star_dust',
    glow: '#10B981',
    secondary: '#FBBF24',
    ctaBg: '#047857',
    ctaText: '#F0FDF4',
    surfaceTintHex: '#047857',
    surfaceDarkTintHex: '#062B20',
    accentLight: '#065F46',
    accentDark: '#6EE7B7',
  },
  PK: {
    variant: 'monumental_split',
    particle: 'star_dust',
    glow: '#10B981',
    secondary: '#E2E8F0',
    ctaBg: '#047857',
    ctaText: '#F0FDF4',
    surfaceTintHex: '#047857',
    surfaceDarkTintHex: '#07281E',
    accentLight: '#065F46',
    accentDark: '#6EE7B7',
  },
  TM: {
    variant: 'asymmetric_bento',
    particle: 'steppe',
    glow: '#10B981',
    secondary: '#EF4444',
    ctaBg: '#059669',
    ctaText: '#FFFFFF',
    surfaceTintHex: '#059669',
    surfaceDarkTintHex: '#07291E',
    accentLight: '#065F46',
    accentDark: '#6EE7B7',
  },
  AE: {
    variant: 'ceremonial_diptych',
    particle: 'star_dust',
    glow: '#10B981',
    secondary: '#EF4444',
    ctaBg: '#047857',
    ctaText: '#F0FDF4',
    surfaceTintHex: '#047857',
    surfaceDarkTintHex: '#09261E',
    accentLight: '#065F46',
    accentDark: '#6EE7B7',
  },
  QA: {
    variant: 'ceremonial_diptych',
    particle: 'star_dust',
    glow: '#E11D48',
    secondary: '#F59E0B',
    ctaBg: '#881337',
    ctaText: '#FFF1F2',
    surfaceTintHex: '#881337',
    surfaceDarkTintHex: '#330A18',
    accentLight: '#881337',
    accentDark: '#FDA4AF',
  },
  BH: {
    variant: 'ceremonial_diptych',
    particle: 'star_dust',
    glow: '#F43F5E',
    secondary: '#FBBF24',
    ctaBg: '#BE123C',
    ctaText: '#FFF1F2',
    surfaceTintHex: '#BE123C',
    surfaceDarkTintHex: '#380A17',
    accentLight: '#9F1239',
    accentDark: '#FDA4AF',
  },
  LK: {
    variant: 'asymmetric_bento',
    particle: 'saffron',
    glow: '#F59E0B',
    secondary: '#BE123C',
    ctaBg: '#881337',
    ctaText: '#FEF3C7',
    surfaceTintHex: '#881337',
    surfaceDarkTintHex: '#300B14',
    accentLight: '#881337',
    accentDark: '#FCD34D',
  },
  SG: {
    variant: 'asymmetric_bento',
    particle: 'batik',
    glow: '#EF4444',
    secondary: '#F8FAFC',
    ctaBg: '#DC2626',
    ctaText: '#FFFFFF',
    surfaceTintHex: '#DC2626',
    surfaceDarkTintHex: '#330D0D',
    accentLight: '#B91C1C',
    accentDark: '#FCA5A5',
  },
  VN: {
    variant: 'asymmetric_bento',
    particle: 'lantern',
    glow: '#F59E0B',
    secondary: '#EF4444',
    ctaBg: '#B91C1C',
    ctaText: '#FEF3C7',
    surfaceTintHex: '#B91C1C',
    surfaceDarkTintHex: '#33100E',
    accentLight: '#991B1B',
    accentDark: '#FCD34D',
  },
  MY: {
    variant: 'monumental_split',
    particle: 'batik',
    glow: '#3B82F6',
    secondary: '#FACC15',
    ctaBg: '#1D4ED8',
    ctaText: '#FEFCE8',
    surfaceTintHex: '#1D4ED8',
    surfaceDarkTintHex: '#0C1E45',
    accentLight: '#1E40AF',
    accentDark: '#93C5FD',
  },
  PH: {
    variant: 'monumental_split',
    particle: 'batik',
    glow: '#3B82F6',
    secondary: '#F59E0B',
    ctaBg: '#1D4ED8',
    ctaText: '#FFFFFF',
    surfaceTintHex: '#1D4ED8',
    surfaceDarkTintHex: '#0E1F42',
    accentLight: '#1E40AF',
    accentDark: '#93C5FD',
  },
  TH: {
    variant: 'cinema_panorama',
    particle: 'batik',
    glow: '#6366F1',
    secondary: '#E11D48',
    ctaBg: '#3730A3',
    ctaText: '#FFFFFF',
    surfaceTintHex: '#3730A3',
    surfaceDarkTintHex: '#161340',
    accentLight: '#312E81',
    accentDark: '#A5B4FC',
  },
  MN: {
    variant: 'cinema_panorama',
    particle: 'steppe',
    glow: '#38BDF8',
    secondary: '#EF4444',
    ctaBg: '#0369A1',
    ctaText: '#F8FAFC',
    surfaceTintHex: '#0369A1',
    surfaceDarkTintHex: '#082538',
    accentLight: '#075985',
    accentDark: '#7DD3FC',
  },
  NP: {
    variant: 'cinema_panorama',
    particle: 'saffron',
    glow: '#E11D48',
    secondary: '#38BDF8',
    ctaBg: '#BE123C',
    ctaText: '#FFFFFF',
    surfaceTintHex: '#BE123C',
    surfaceDarkTintHex: '#310B18',
    accentLight: '#9F1239',
    accentDark: '#FDA4AF',
  },
  BD: {
    variant: 'monumental_split',
    particle: 'batik',
    glow: '#10B981',
    secondary: '#EF4444',
    ctaBg: '#047857',
    ctaText: '#ECFDF5',
    surfaceTintHex: '#047857',
    surfaceDarkTintHex: '#07281E',
    accentLight: '#065F46',
    accentDark: '#6EE7B7',
  },
  TR: {
    variant: 'asymmetric_bento',
    particle: 'star_dust',
    glow: '#EF4444',
    secondary: '#F8FAFC',
    ctaBg: '#B91C1C',
    ctaText: '#FFFFFF',
    surfaceTintHex: '#B91C1C',
    surfaceDarkTintHex: '#330C0E',
    accentLight: '#991B1B',
    accentDark: '#FCA5A5',
  },
  IL: {
    variant: 'asymmetric_bento',
    particle: 'star_dust',
    glow: '#3B82F6',
    secondary: '#E2E8F0',
    ctaBg: '#1D4ED8',
    ctaText: '#FFFFFF',
    surfaceTintHex: '#1D4ED8',
    surfaceDarkTintHex: '#0D2147',
    accentLight: '#1E40AF',
    accentDark: '#93C5FD',
  },
  BT: {
    variant: 'asymmetric_bento',
    particle: 'saffron',
    glow: '#F97316',
    secondary: '#FACC15',
    ctaBg: '#C2410C',
    ctaText: '#FFF7ED',
    surfaceTintHex: '#C2410C',
    surfaceDarkTintHex: '#331507',
    accentLight: '#9A3412',
    accentDark: '#FDBA74',
  },
}

const VARIANT_LABELS: Record<LayoutVariant, string> = {
  monumental_split: 'Monumental Split Atlas',
  cinema_panorama: 'Architectural Cinema Panorama',
  asymmetric_bento: 'Asymmetric Bento Dossier',
  ceremonial_diptych: 'Ceremonial Diptych',
}

function defaultVariant(country: CountryRecord): LayoutVariant {
  if (['TR', 'IL'].includes(country.iso2)) return 'asymmetric_bento'
  if (country.emb.emb_model === 'Consultative / Municipal Framework') return 'ceremonial_diptych'
  if (['AE', 'SA', 'QA', 'OM', 'KW', 'BN', 'JO', 'CN', 'IR', 'BH', 'SY', 'AF', 'LB', 'PS', 'YE', 'KP'].includes(country.iso2)) {
    return 'ceremonial_diptych'
  }
  if (country.subregion === 'East Asia' || ['TH', 'NP', 'KH', 'LA'].includes(country.iso2)) {
    return 'cinema_panorama'
  }
  if (country.legislature.structure === 'Bicameral' && (country.legislature.elected_seats ?? 0) >= 200) {
    return 'monumental_split'
  }
  return 'asymmetric_bento'
}

function defaultParticle(country: CountryRecord): ParticleFamily {
  if (country.subregion === 'West Asia') return 'star_dust'
  if (country.subregion === 'Central Asia') return 'steppe'
  if (country.subregion === 'Southeast Asia') return 'batik'
  if (country.subregion === 'East Asia') return 'sakura'
  return 'saffron'
}

const WORLD_THEMES: Record<string, { heroBg: string; lightPaper: string; darkPaper: string; vividGradient: string }> = {
  IN: {
    heroBg: 'linear-gradient(125deg, #0A1D42 0%, #16336B 48%, #B44308 100%)',
    lightPaper: '#FFF6EB',
    darkPaper: '#09142A',
    vividGradient: 'linear-gradient(90deg, #FF9933 0%, #F59E0B 48%, #138808 100%)',
  },
  JP: {
    heroBg: 'linear-gradient(128deg, #1E0A10 0%, #7F0922 58%, #BC002D 100%)',
    lightPaper: '#FFF5F6',
    darkPaper: '#1A070C',
    vividGradient: 'linear-gradient(90deg, #BC002D 0%, #E11D48 55%, #FB7185 100%)',
  },
  ID: {
    heroBg: 'linear-gradient(125deg, #450A0A 0%, #991B1B 55%, #DC2626 100%)',
    lightPaper: '#FFF4F4',
    darkPaper: '#1B0707',
    vividGradient: 'linear-gradient(90deg, #DC2626 0%, #EF4444 55%, #F59E0B 100%)',
  },
  CN: {
    heroBg: 'linear-gradient(125deg, #450A0A 0%, #991B1B 60%, #B45309 100%)',
    lightPaper: '#FFF5F2',
    darkPaper: '#1D0707',
    vividGradient: 'linear-gradient(90deg, #B91C1C 0%, #EF4444 50%, #F59E0B 100%)',
  },
  KR: {
    heroBg: 'linear-gradient(125deg, #0A1A3F 0%, #1E3A8A 55%, #9F1239 100%)',
    lightPaper: '#F2F7FF',
    darkPaper: '#08132B',
    vividGradient: 'linear-gradient(90deg, #1D4ED8 0%, #3B82F6 50%, #E11D48 100%)',
  },
  KZ: {
    heroBg: 'linear-gradient(125deg, #06283D 0%, #0369A1 58%, #0284C7 100%)',
    lightPaper: '#EFF9FF',
    darkPaper: '#051A27',
    vividGradient: 'linear-gradient(90deg, #0284C7 0%, #06B6D4 55%, #EAB308 100%)',
  },
  UZ: {
    heroBg: 'linear-gradient(125deg, #062B3A 0%, #0369A1 52%, #047857 100%)',
    lightPaper: '#EFFBFF',
    darkPaper: '#051B24',
    vividGradient: 'linear-gradient(90deg, #0284C7 0%, #0EA5E9 50%, #10B981 100%)',
  },
  AE: {
    heroBg: 'linear-gradient(125deg, #05261C 0%, #065F46 58%, #047857 100%)',
    lightPaper: '#EEFDF6',
    darkPaper: '#051A13',
    vividGradient: 'linear-gradient(90deg, #047857 0%, #10B981 62%, #DC2626 100%)',
  },
  SA: {
    heroBg: 'linear-gradient(125deg, #042419 0%, #065F46 56%, #047857 100%)',
    lightPaper: '#ECFDF5',
    darkPaper: '#041A12',
    vividGradient: 'linear-gradient(90deg, #047857 0%, #10B981 65%, #F59E0B 100%)',
  },
  PK: {
    heroBg: 'linear-gradient(125deg, #052418 0%, #065F46 65%, #047857 100%)',
    lightPaper: '#EEFCF5',
    darkPaper: '#041911',
    vividGradient: 'linear-gradient(90deg, #065F46 0%, #10B981 60%, #94A3B8 100%)',
  },
  QA: {
    heroBg: 'linear-gradient(125deg, #2D0614 0%, #6B0E2C 58%, #881337 100%)',
    lightPaper: '#FFF2F6',
    darkPaper: '#1D050D',
    vividGradient: 'linear-gradient(90deg, #881337 0%, #BE123C 58%, #F59E0B 100%)',
  },
  BH: {
    heroBg: 'linear-gradient(125deg, #350615 0%, #9F1239 58%, #BE123C 100%)',
    lightPaper: '#FFF1F4',
    darkPaper: '#1F050D',
    vividGradient: 'linear-gradient(90deg, #BE123C 0%, #F43F5E 62%, #FBBF24 100%)',
  },
  LK: {
    heroBg: 'linear-gradient(125deg, #320917 0%, #881337 58%, #B45309 100%)',
    lightPaper: '#FFF6EF',
    darkPaper: '#1F070E',
    vividGradient: 'linear-gradient(90deg, #881337 0%, #D97706 55%, #047857 100%)',
  },
  SG: {
    heroBg: 'linear-gradient(125deg, #3E0707 0%, #991B1B 58%, #DC2626 100%)',
    lightPaper: '#FFF4F4',
    darkPaper: '#1C0606',
    vividGradient: 'linear-gradient(90deg, #DC2626 0%, #EF4444 65%, #CBD5E1 100%)',
  },
  VN: {
    heroBg: 'linear-gradient(125deg, #450A0A 0%, #991B1B 58%, #B45309 100%)',
    lightPaper: '#FFF5F0',
    darkPaper: '#1C0707',
    vividGradient: 'linear-gradient(90deg, #B91C1C 0%, #EF4444 52%, #F59E0B 100%)',
  },
  MY: {
    heroBg: 'linear-gradient(125deg, #09173D 0%, #1E3A8A 60%, #1D4ED8 100%)',
    lightPaper: '#F0F6FF',
    darkPaper: '#07122D',
    vividGradient: 'linear-gradient(90deg, #1D4ED8 0%, #3B82F6 55%, #EAB308 100%)',
  },
  PH: {
    heroBg: 'linear-gradient(125deg, #0A1940 0%, #1E40AF 58%, #B45309 100%)',
    lightPaper: '#F1F6FF',
    darkPaper: '#07122E',
    vividGradient: 'linear-gradient(90deg, #1D4ED8 0%, #DC2626 52%, #F59E0B 100%)',
  },
  TH: {
    heroBg: 'linear-gradient(125deg, #14113D 0%, #312E81 58%, #9F1239 100%)',
    lightPaper: '#F4F3FF',
    darkPaper: '#0D0B28',
    vividGradient: 'linear-gradient(90deg, #3730A3 0%, #6366F1 50%, #E11D48 100%)',
  },
  MN: {
    heroBg: 'linear-gradient(125deg, #07263A 0%, #0369A1 58%, #991B1B 100%)',
    lightPaper: '#EFF8FF',
    darkPaper: '#051927',
    vividGradient: 'linear-gradient(90deg, #0369A1 0%, #38BDF8 55%, #EF4444 100%)',
  },
  NP: {
    heroBg: 'linear-gradient(125deg, #310818 0%, #9F1239 58%, #1E3A8A 100%)',
    lightPaper: '#FFF2F6',
    darkPaper: '#1B0610',
    vividGradient: 'linear-gradient(90deg, #BE123C 0%, #E11D48 55%, #2563EB 100%)',
  },
  BD: {
    heroBg: 'linear-gradient(125deg, #05251B 0%, #065F46 60%, #991B1B 100%)',
    lightPaper: '#EEFCF6',
    darkPaper: '#041A13',
    vividGradient: 'linear-gradient(90deg, #047857 0%, #10B981 58%, #DC2626 100%)',
  },
  TR: {
    heroBg: 'linear-gradient(125deg, #3B090C 0%, #991B1B 60%, #B91C1C 100%)',
    lightPaper: '#FFF3F4',
    darkPaper: '#1A0607',
    vividGradient: 'linear-gradient(90deg, #B91C1C 0%, #EF4444 70%, #F8FAFC 100%)',
  },
  IL: {
    heroBg: 'linear-gradient(125deg, #091B3F 0%, #1E40AF 62%, #1D4ED8 100%)',
    lightPaper: '#F0F6FF',
    darkPaper: '#07132C',
    vividGradient: 'linear-gradient(90deg, #1D4ED8 0%, #3B82F6 68%, #93C5FD 100%)',
  },
  BT: {
    heroBg: 'linear-gradient(125deg, #431407 0%, #C2410C 58%, #CA8A04 100%)',
    lightPaper: '#FFF7EE',
    darkPaper: '#1F0C04',
    vividGradient: 'linear-gradient(90deg, #EA580C 0%, #F97316 50%, #FACC15 100%)',
  },
  TM: {
    heroBg: 'linear-gradient(125deg, #05261A 0%, #047857 58%, #991B1B 100%)',
    lightPaper: '#EEFCF5',
    darkPaper: '#051A12',
    vividGradient: 'linear-gradient(90deg, #047857 0%, #10B981 58%, #DC2626 100%)',
  },
}

function defaultWorld(country: CountryRecord, glow: string, secondary: string) {
  if (country.subregion === 'West Asia') {
    return {
      heroBg: `linear-gradient(125deg, #082621 0%, ${country.theme.light.primary_hex} 65%, #0F3E34 100%)`,
      lightPaper: '#F0FBF8',
      darkPaper: '#061A16',
      vividGradient: `linear-gradient(90deg, ${glow} 0%, ${secondary} 100%)`,
    }
  }
  if (country.subregion === 'Central Asia') {
    return {
      heroBg: `linear-gradient(125deg, #07263A 0%, ${country.theme.light.primary_hex} 65%, #0369A1 100%)`,
      lightPaper: '#F0F9FF',
      darkPaper: '#061A28',
      vividGradient: `linear-gradient(90deg, ${glow} 0%, ${secondary} 100%)`,
    }
  }
  if (country.subregion === 'East Asia') {
    return {
      heroBg: `linear-gradient(125deg, #1E0D1B 0%, ${country.theme.light.primary_hex} 65%, #7F1D1D 100%)`,
      lightPaper: '#FFF4F6',
      darkPaper: '#180910',
      vividGradient: `linear-gradient(90deg, ${glow} 0%, ${secondary} 100%)`,
    }
  }
  if (country.subregion === 'Southeast Asia') {
    return {
      heroBg: `linear-gradient(125deg, #0B1D3B 0%, ${country.theme.light.primary_hex} 65%, #0F766E 100%)`,
      lightPaper: '#F2FAF9',
      darkPaper: '#071422',
      vividGradient: `linear-gradient(90deg, ${glow} 0%, ${secondary} 100%)`,
    }
  }
  return {
    heroBg: `linear-gradient(125deg, #0E1F3F 0%, ${country.theme.light.primary_hex} 65%, #B45309 100%)`,
    lightPaper: '#FFF7F0',
    darkPaper: '#0A1529',
    vividGradient: `linear-gradient(90deg, ${glow} 0%, ${secondary} 100%)`,
  }
}

export function getCountryIdentity(country: CountryRecord): CountryIdentity {
  const ov = IDENTITY_OVERRIDES[country.iso2] ?? {}
  const variant = ov.variant ?? defaultVariant(country)
  const particle = ov.particle ?? defaultParticle(country)
  const glow = ov.glow ?? country.theme.dark.primary_hex
  const secondary = ov.secondary ?? country.theme.dark.accent_hex
  const world = WORLD_THEMES[country.iso2] ?? defaultWorld(country, glow, secondary)
  const accentLight = ov.accentLight ?? country.theme.light.primary_hex
  const ctaGradient = `linear-gradient(120deg, ${accentLight} 0%, ${country.theme.light.primary_hex} 100%)`

  return {
    variant,
    particle,
    glow,
    secondary,
    tricolor: ov.tricolor,
    ctaBg: ov.ctaBg ?? country.theme.light.primary_hex,
    ctaText: ov.ctaText ?? country.theme.light.text_on_primary_hex,
    surfaceTintHex: ov.surfaceTintHex ?? country.theme.light.primary_hex,
    surfaceDarkTintHex: ov.surfaceDarkTintHex ?? country.theme.dark.surface_tint,
    accentLight,
    accentDark: ov.accentDark ?? country.theme.dark.primary_hex,
    heroBg: world.heroBg,
    lightPaper: world.lightPaper,
    darkPaper: world.darkPaper,
    vividGradient: world.vividGradient,
    ctaGradient,
    variantLabel: VARIANT_LABELS[variant],
  }
}

export function formatChamberRole(role: string | undefined | null): string {
  if (!role) return 'Legislative Chamber'
  const low = role.toLowerCase().trim()
  if (low === 'lower_chamber') return 'Lower Chamber'
  if (low === 'upper_chamber') return 'Upper Chamber'
  return role.replace(/_/g, ' ').replace(/\b\w/g, (ch) => ch.toUpperCase())
}
