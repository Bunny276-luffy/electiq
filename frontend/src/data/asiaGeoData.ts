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
 * Single Source of Truth — Canonical 4-Color Election Commission Coding
 * Used identically across 3D Rotating Globe (WebGL & Canvas-2D), 2D Vector Atlas,
 * and synchronized 4-Color Filter & Legend Bars.
 */
export const EMB_MODEL_COLORS: Record<EmbModel, string> = {
  'Independent Commission': '#10B981',             // Vivid Emerald (26)
  'Governmental / Ministry': '#F59E0B',            // Luminous Amber (13)
  'Mixed Supervisory': '#A855F7',                  // Electric Violet (3)
  'Consultative / Municipal Framework': '#F43F5E', // Coral Rose (6)
}

/**
 * WCAG AA >= 4.5:1 verified governance model tokens derived from EMB_MODEL_COLORS.
 */
export const MODEL_PALETTE: Record<
  EmbModel,
  { fillDark: string; fillLight: string; stroke: string; short: string; badge: string; badgeDark: string }
> = {
  'Independent Commission': {
    fillDark: EMB_MODEL_COLORS['Independent Commission'],
    fillLight: EMB_MODEL_COLORS['Independent Commission'],
    stroke: EMB_MODEL_COLORS['Independent Commission'],
    short: 'Independent',
    badge: '#047857',      // >= 5.1:1 on #F7F4EC
    badgeDark: '#34D399',  // >= 9.6:1 on #111622
  },
  'Governmental / Ministry': {
    fillDark: EMB_MODEL_COLORS['Governmental / Ministry'],
    fillLight: EMB_MODEL_COLORS['Governmental / Ministry'],
    stroke: EMB_MODEL_COLORS['Governmental / Ministry'],
    short: 'Governmental',
    badge: '#B45309',      // >= 4.8:1 on #F7F4EC
    badgeDark: '#FBBF24',  // >= 10.6:1 on #111622
  },
  'Mixed Supervisory': {
    fillDark: EMB_MODEL_COLORS['Mixed Supervisory'],
    fillLight: EMB_MODEL_COLORS['Mixed Supervisory'],
    stroke: EMB_MODEL_COLORS['Mixed Supervisory'],
    short: 'Mixed',
    badge: '#7E22CE',      // >= 6.4:1 on #F7F4EC
    badgeDark: '#C084FC',  // >= 7.2:1 on #111622
  },
  'Consultative / Municipal Framework': {
    fillDark: EMB_MODEL_COLORS['Consultative / Municipal Framework'],
    fillLight: EMB_MODEL_COLORS['Consultative / Municipal Framework'],
    stroke: EMB_MODEL_COLORS['Consultative / Municipal Framework'],
    short: 'Consultative',
    badge: '#BE123C',      // >= 5.8:1 on #F7F4EC
    badgeDark: '#FB7185',  // >= 6.8:1 on #111622
  },
}

export function getModelColor(model: EmbModel, mode: ThemeMode): string {
  const pal = MODEL_PALETTE[model]
  return mode === 'dark' ? pal.badgeDark : pal.badge
}

export const MICRO_STATE_ISOS = new Set(ASIA_GEO.metadata.micro_states)
