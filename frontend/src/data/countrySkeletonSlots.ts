import { GLOBAL_PORTAL_AUDIO, getAllSlotBindings, getCountryPortal } from './countryCulturalPortals48'

/**
 * Deterministic 13-slot schema for every sovereign country page (`AF` -> `YE`)
 * plus the Global Page (`GLOBAL-AUDIO-00`) = 625 exact named slots.
 * Used consistently by `SovereignCountryLayout`, tests, and Stage 4D verification.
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

export const GLOBAL_AUDIO_SLOT_ID = GLOBAL_PORTAL_AUDIO.slotId
export const GLOBAL_AUDIO_BADGE_LABEL = '00-ASIA-AUDIO'
export const GLOBAL_AUDIO_TARGET_LABEL = GLOBAL_PORTAL_AUDIO.title

export function getCountrySlotIds(iso2: string): string[] {
  const upper = iso2.toUpperCase()
  return COUNTRY_SLOT_SUFFIXES.map((sfx) => `${upper}-${sfx}`)
}

export function getSlotKind(slotId: string): 'audio' | 'video' | 'image' {
  if (slotId.includes('-AUDIO-')) return 'audio'
  if (slotId.includes('-VIDEO-')) return 'video'
  return 'image'
}

export interface BoundSlotInfo {
  slotId: string
  kind: 'audio' | 'video' | 'image'
  targetLabel: string
}

const SLOT_BINDING_CACHE = getAllSlotBindings()

export function getSlotBinding(slotId: string): BoundSlotInfo | null {
  const found = SLOT_BINDING_CACHE[slotId]
  if (!found) return null
  return { slotId, kind: found.kind, targetLabel: found.label }
}

export function getCountrySlotBindings(iso2: string): BoundSlotInfo[] {
  const portal = getCountryPortal(iso2)
  const hm = portal.heroMedia
  return [
    { slotId: hm.audioSlotId, kind: 'audio', targetLabel: hm.audioTitle },
    { slotId: hm.imageSlotId, kind: 'image', targetLabel: hm.imageTitle },
    { slotId: hm.videoSlotId, kind: 'video', targetLabel: hm.videoTitle },
    ...portal.mostVisited5.map((v) => ({ slotId: v.slotId, kind: 'image' as const, targetLabel: v.photoTitle })),
    ...portal.heritageSites5.map((h) => ({ slotId: h.slotId, kind: 'image' as const, targetLabel: h.photoTitle })),
  ]
}
