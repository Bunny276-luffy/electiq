import type { Subregion } from '../types/electiq'

export interface HeritageRealmMeta {
  id: Subregion
  title: string
  short: string
  color: string
  badgeLight: string
  badgeDark: string
}

/**
 * Single Source of Truth — 5 Cultural & Architectural Heritage Realms
 * Used identically across 3D Rotating Globe, 2D Vector Map, 3D Curved Ring, and Global Hub filters.
 */
export const HERITAGE_REALMS: HeritageRealmMeta[] = [
  {
    id: 'South Asia',
    title: 'South Asian Sacred Stone & Living Traditions',
    short: 'Sacred Stone',
    color: '#10B981',
    badgeLight: '#047857',
    badgeDark: '#34D399',
  },
  {
    id: 'East Asia',
    title: 'East Asian Calligraphy, Timber & Gardens',
    short: 'Timber & Ink',
    color: '#F59E0B',
    badgeLight: '#B45309',
    badgeDark: '#FBBF24',
  },
  {
    id: 'West Asia',
    title: 'West Asian Desert Architecture & Geometric Art',
    short: 'Desert & Geometry',
    color: '#A855F7',
    badgeLight: '#7E22CE',
    badgeDark: '#C084FC',
  },
  {
    id: 'Central Asia',
    title: 'Central Asian Silk Road & Steppe Heritage',
    short: 'Silk Road',
    color: '#06B6D4',
    badgeLight: '#0E7490',
    badgeDark: '#22D3EE',
  },
  {
    id: 'Southeast Asia',
    title: 'Southeast Asian Temple & Maritime Wonders',
    short: 'Temple & Sea',
    color: '#F43F5E',
    badgeLight: '#BE123C',
    badgeDark: '#FB7185',
  },
]

export const REALM_BY_SUBREGION: Record<Subregion, HeritageRealmMeta> = {
  'South Asia': HERITAGE_REALMS[0],
  'East Asia': HERITAGE_REALMS[1],
  'West Asia': HERITAGE_REALMS[2],
  'Central Asia': HERITAGE_REALMS[3],
  'Southeast Asia': HERITAGE_REALMS[4],
}

export const REALM_COLORS: Record<Subregion, string> = {
  'South Asia': '#10B981',
  'East Asia': '#F59E0B',
  'West Asia': '#A855F7',
  'Central Asia': '#06B6D4',
  'Southeast Asia': '#F43F5E',
}
