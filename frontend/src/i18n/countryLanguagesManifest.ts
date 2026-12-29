import type { UiLocale } from './localesMeta'

/**
 * Per-Country Official National, Co-Official, and Constitutional Regional Languages
 * covering ALL 48 sovereign Asian nations (always prefixed with `en` for 1-click switching).
 */
export const COUNTRY_LANGUAGES: Record<string, UiLocale[]> = {
  // South Asia (9)
  IN: [
    'en', 'hi', 'bn', 'te', 'mr', 'ta', 'ur', 'gu', 'kn', 'ml', 'or', 'pa',
    'as', 'mai', 'sat', 'ks', 'ne', 'sd', 'kok', 'doi', 'mni', 'brx', 'sa', 'bho',
  ],
  PK: ['en', 'ur', 'pa', 'sd', 'ps', 'bal'],
  LK: ['en', 'si', 'ta'],
  BD: ['en', 'bn'],
  NP: ['en', 'ne', 'mai', 'bho'],
  BT: ['en', 'dz', 'ne'],
  MV: ['en', 'dv'],
  AF: ['en', 'fa', 'ps', 'uz'],
  IR: ['en', 'fa', 'az', 'ckb'],

  // East Asia (5)
  CN: ['en', 'zh', 'yue', 'bo', 'ug', 'mn'],
  JP: ['en', 'ja'],
  KR: ['en', 'ko'],
  KP: ['en', 'ko'],
  MN: ['en', 'mn'],

  // Southeast Asia (11)
  SG: ['en', 'ms', 'zh', 'ta'],
  MY: ['en', 'ms', 'zh', 'ta'],
  ID: ['en', 'id', 'jv', 'su'],
  PH: ['en', 'tl', 'ceb', 'ilo'],
  TL: ['en', 'tet', 'pt', 'id'],
  MM: ['en', 'my', 'shn'],
  TH: ['en', 'th'],
  VN: ['en', 'vi'],
  KH: ['en', 'km'],
  LA: ['en', 'lo'],
  BN: ['en', 'ms'],

  // Central Asia (5)
  KZ: ['en', 'kk', 'ru'],
  KG: ['en', 'ky', 'ru'],
  TJ: ['en', 'tg', 'ru'],
  UZ: ['en', 'uz', 'kaa', 'ru'],
  TM: ['en', 'tk', 'ru'],

  // West Asia (18)
  IQ: ['en', 'ar', 'ckb'],
  TR: ['en', 'tr', 'ku'],
  CY: ['en', 'el', 'tr'],
  IL: ['en', 'he', 'ar'],
  PS: ['en', 'ar'],
  LB: ['en', 'ar', 'fr'],
  GE: ['en', 'ka', 'ab'],
  AM: ['en', 'hy'],
  AZ: ['en', 'az', 'ru'],
  SA: ['en', 'ar'],
  AE: ['en', 'ar'],
  QA: ['en', 'ar'],
  OM: ['en', 'ar'],
  KW: ['en', 'ar'],
  BH: ['en', 'ar'],
  JO: ['en', 'ar'],
  SY: ['en', 'ar'],
  YE: ['en', 'ar'],
}

export function getCountryLanguages(iso2?: string): UiLocale[] {
  if (!iso2) return ['en']
  return COUNTRY_LANGUAGES[iso2.toUpperCase()] ?? ['en']
}
