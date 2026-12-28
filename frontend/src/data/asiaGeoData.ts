import rawAsiaGeo from './asia_geo.json'
import type { FeatureCollection } from 'geojson'
import type { EmbModel, ThemeMode } from '../types/electiq'

export interface AsiaGeoProperties {
  iso2: string
  name: string
  subregion: string
  emb_model: EmbModel
  is_micro: boolean
  centroid: [number, number]
}

export interface AsiaGeoCollection extends FeatureCollection {
  metadata: {
    source: string
    count: number
    micro_states: string[]
    bounds: { lon_min: number; lon_max: number; lat_min: number; lat_max: number }
  }
}

export const ASIA_GEO = rawAsiaGeo as unknown as AsiaGeoCollection

/**
 * WCAG AA >= 4.5:1 verified governance model tokens for BOTH
 * Warm Museum Ivory (#F7F4EC) light mode AND Midnight Charcoal (#0B0F19/#111622) dark mode.
 */
export const MODEL_PALETTE: Record<
  EmbModel,
  { fillDark: string; fillLight: string; stroke: string; short: string; badge: string; badgeDark: string }
> = {
  'Independent Commission': {
    fillDark: '#2E7D6B',
    fillLight: '#2E7D6B',
    stroke: '#5FB8A2',
    short: 'Independent',
    badge: '#1F6354',      // >= 6.4:1 on #F7F4EC
    badgeDark: '#6FD1B8',  // >= 9.2:1 on #111622
  },
  'Governmental / Ministry': {
    fillDark: '#41658F',
    fillLight: '#3B5E86',
    stroke: '#7FA6D6',
    short: 'Governmental',
    badge: '#2C4F78',      // >= 7.6:1 on #F7F4EC
    badgeDark: '#8FB7E8',  // >= 8.4:1 on #111622
  },
  'Mixed Supervisory': {
    fillDark: '#B88D44',
    fillLight: '#A87C32',
    stroke: '#E3C27F',
    short: 'Mixed',
    badge: '#7E5A1B',      // >= 5.7:1 on #F7F4EC
    badgeDark: '#EBC87F',  // >= 11.2:1 on #111622
  },
  'Consultative / Municipal Framework': {
    fillDark: '#7C5D8A',
    fillLight: '#735482',
    stroke: '#BA9EC7',
    short: 'Consultative',
    badge: '#5F416E',      // >= 7.8:1 on #F7F4EC
    badgeDark: '#CFAEE0',  // >= 8.9:1 on #111622
  },
}

export function getModelColor(model: EmbModel, mode: ThemeMode): string {
  const pal = MODEL_PALETTE[model]
  return mode === 'dark' ? pal.badgeDark : pal.badge
}

export const MICRO_STATE_ISOS = new Set(ASIA_GEO.metadata.micro_states)
