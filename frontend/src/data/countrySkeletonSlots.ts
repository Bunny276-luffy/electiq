/**
 * Deterministic 13-slot schema for every sovereign country page (`AF` -> `YE`)
 * plus the Global Page (`GLOBAL-AUDIO-00`).
 * Used consistently by `SovereignCountryLayout`, tests, and Stage 4C verification.
 */
export const COUNTRY_SLOT_SUFFIXES = [
  'AUDIO-01',
  'HERO-IMAGE-01',
  'HERO-VIDEO-01',
  'VISITED-01',
  'VISITED-02',
  'VISITED-03',
  'VISITED-04',
  'VISITED-05',
  'HERITAGE-01',
  'HERITAGE-02',
  'HERITAGE-03',
  'HERITAGE-04',
  'HERITAGE-05',
] as const

export const GLOBAL_AUDIO_SLOT_ID = 'GLOBAL-AUDIO-00'
export const GLOBAL_AUDIO_BADGE_LABEL = '00-ASIA-AUDIO'

export function getCountrySlotIds(iso2: string): string[] {
  const upper = iso2.toUpperCase()
  return COUNTRY_SLOT_SUFFIXES.map((sfx) => `${upper}-${sfx}`)
}

export function getSlotKind(slotId: string): 'audio' | 'video' | 'image' {
  if (slotId.includes('-AUDIO-')) return 'audio'
  if (slotId.includes('-VIDEO-')) return 'video'
  return 'image'
}
