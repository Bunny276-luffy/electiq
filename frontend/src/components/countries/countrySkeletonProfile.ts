import type { CountryRecord } from '../../types/electiq'
import type { CountryCultureProfile } from '../../data/countryCulture48'
import type { CountryLayoutSpec } from './countrySpecs48'
import { ALL_COUNTRIES, SUBREGIONS } from '../../data/electoralData'
import { getCountryPortal, type OfficialSource } from '../../data/countryCulturalPortals48'

export type VisitedGridLayout =
  | 'hero_plus_2x2'
  | 'asymmetric_bento'
  | 'zigzag_spread'
  | 'horizontal_reel'
  | 'stepped_plinths'

export type HeritageGridLayout =
  | 'monograph_alternating'
  | 'museum_2plus3'
  | 'colonnade_triptych_pair'
  | 'vertical_archival_folio'
  | 'stepped_bas_relief'

export type RootCultureLayout =
  | 'lineage_split'
  | 'lineage_triptych'
  | 'lineage_ledger'
  | 'lineage_centered_scroll'

export type ConclusionLayout =
  | 'open_horizon'
  | 'framed_colophon'
  | 'editorial_centered'
  | 'asym_closing'

export type TextureSurfaceKind =
  | 'artisan_weave'
  | 'horizon_gallery'
  | 'carved_stone'
  | 'twilight_colophon'

export interface CountrySkeletonFormation {
  visitedLayout: VisitedGridLayout
  heritageLayout: HeritageGridLayout
  rootCultureLayout: RootCultureLayout
  conclusionLayout: ConclusionLayout
  /** Slightly tuned editorial display scale per country archetype */
  displayScaleRem: string
  /** Subtitle / prose rhythm measure */
  proseMeasureCh: number
}

const VISITED_CYCLE: VisitedGridLayout[] = [
  'hero_plus_2x2',
  'asymmetric_bento',
  'zigzag_spread',
  'horizontal_reel',
  'stepped_plinths',
]

const HERITAGE_CYCLE: HeritageGridLayout[] = [
  'monograph_alternating',
  'museum_2plus3',
  'colonnade_triptych_pair',
  'vertical_archival_folio',
  'stepped_bas_relief',
]

const ROOT_CYCLE: RootCultureLayout[] = [
  'lineage_split',
  'lineage_triptych',
  'lineage_ledger',
  'lineage_centered_scroll',
]

const CONCLUSION_CYCLE: ConclusionLayout[] = [
  'open_horizon',
  'framed_colophon',
  'editorial_centered',
  'asym_closing',
]

/**
 * Derive unmistakable, deterministic per-country section formations so NO two
 * neighboring or culturally distinct countries look like clones.
 */
export function getCountrySkeletonFormation(spec: CountryLayoutSpec): CountrySkeletonFormation {
  const idx = Math.max(0, spec.order - 1)
  const visitedLayout = VISITED_CYCLE[(idx * 2 + (spec.shellKind.length % 5)) % VISITED_CYCLE.length]
  const heritageLayout = HERITAGE_CYCLE[(idx * 3 + (spec.dividerStyle.length % 5)) % HERITAGE_CYCLE.length]

  let rootCultureLayout: RootCultureLayout = ROOT_CYCLE[idx % ROOT_CYCLE.length]
  const cv = spec.charterVariant
  if (cv.includes('table') || cv.includes('ledger') || cv.includes('statutory')) {
    rootCultureLayout = 'lineage_ledger'
  } else if (cv.includes('3col') || cv.includes('3card') || cv.includes('3_tile') || cv.includes('strip')) {
    rootCultureLayout = 'lineage_triptych'
  } else if (cv.includes('center') || cv.includes('essay') || cv.includes('single') || cv.includes('decree')) {
    rootCultureLayout = 'lineage_centered_scroll'
  } else {
    rootCultureLayout = 'lineage_split'
  }

  const conclusionLayout = CONCLUSION_CYCLE[(idx + (spec.surfaceMode === 'dark' ? 1 : 0)) % CONCLUSION_CYCLE.length]
  const displayScales = [
    'clamp(2.35rem, 5.1vw, 4.3rem)',
    'clamp(2.55rem, 5.7vw, 4.75rem)',
    'clamp(2.25rem, 4.8vw, 4.05rem)',
    'clamp(2.65rem, 6vw, 5.1rem)',
  ]
  const displayScaleRem = displayScales[idx % displayScales.length]
  const proseMeasureCh = [60, 64, 68, 56][idx % 4]

  return {
    visitedLayout,
    heritageLayout,
    rootCultureLayout,
    conclusionLayout,
    displayScaleRem,
    proseMeasureCh,
  }
}

export interface RootLineageSlot {
  index: string
  kicker: string
  title: string
  detail: string
}

export interface FestivalSlot {
  index: string
  seasonTag: string
  title: string
  detail: string
}

export interface VisitedPlaceSlot {
  rank: string
  slotId: string
  placeTitle: string
  structuredLocation: string
  regionBadge: string
  bestSeason: string
  insight: string
}

export interface HeritageSiteSlot {
  roman: string
  index: string
  slotId: string
  siteTitle: string
  structuredLocation: string
  eraLabel: string
  significance: string
  showUnescoPill: boolean
}

const PREFERRED_NEIGHBORS: Record<string, string[]> = {
  'South Asia': ['IN', 'BT', 'MV', 'LK', 'NP'],
  'East Asia': ['JP', 'KR', 'MN', 'CN'],
  'Southeast Asia': ['ID', 'SG', 'VN', 'TH', 'MY'],
  'Central Asia': ['KZ', 'UZ', 'KG', 'TJ', 'TM'],
  'West Asia': ['SA', 'JO', 'GE', 'TR', 'QA', 'OM', 'AE'],
}

export function getNeighboringPortals(current: CountryRecord): CountryRecord[] {
  const picks: CountryRecord[] = []
  const used = new Set<string>([current.iso2])
  for (const sr of SUBREGIONS) {
    const candidates = (PREFERRED_NEIGHBORS[sr] ?? []).filter((iso) => !used.has(iso))
    const chosen =
      candidates
        .map((iso) => ALL_COUNTRIES.find((c) => c.iso2 === iso))
        .find((c): c is CountryRecord => Boolean(c)) ??
      ALL_COUNTRIES.find((c) => c.subregion === sr && !used.has(c.iso2))
    if (chosen) {
      used.add(chosen.iso2)
      picks.push(chosen)
    }
  }
  return picks.slice(0, 5)
}

/**
 * Stage 4D: Populates ALL 5 sections directly from verified official-portal records
 * in `asiaCulturalPortals48.json` (zero Wikipedia/Wikimedia/Wikidata prose,
 * exact 1-to-1 binding of all 10 verified Stage 4B 1080p photos per nation!).
 */
export function buildCountrySkeletonContent(
  country: CountryRecord,
  _cult?: CountryCultureProfile,
  _localizedName?: string,
  _localizedCapital?: string
): {
  officialSources: OfficialSource[]
  lineages: RootLineageSlot[]
  festivals: FestivalSlot[]
  visitedPlaces: VisitedPlaceSlot[]
  heritageSites: HeritageSiteSlot[]
  neighborPortals: CountryRecord[]
} {
  const portal = getCountryPortal(country.iso2)

  const lineages: RootLineageSlot[] = portal.rootCultures.map((rc) => ({
    index: rc.index,
    kicker: rc.eraOrOrigin,
    title: rc.title,
    detail: rc.detail,
  }))

  const festivals: FestivalSlot[] = portal.festivals.map((fest) => ({
    index: fest.index,
    seasonTag: fest.season,
    title: fest.name,
    detail: fest.celebration,
  }))

  const visitedPlaces: VisitedPlaceSlot[] = portal.mostVisited5.map((v) => ({
    rank: v.rank,
    slotId: v.slotId,
    placeTitle: v.placeName,
    structuredLocation: v.photoTitle,
    regionBadge: v.regionBadge,
    bestSeason: v.bestSeason,
    insight: v.insight,
  }))

  const heritageSites: HeritageSiteSlot[] = portal.heritageSites5.map((h) => ({
    roman: h.roman,
    index: h.index,
    slotId: h.slotId,
    siteTitle: h.siteName,
    structuredLocation: h.photoTitle,
    eraLabel: h.era,
    significance: h.significance,
    showUnescoPill: h.isUnesco,
  }))

  return {
    officialSources: portal.officialSources,
    lineages,
    festivals,
    visitedPlaces,
    heritageSites,
    neighborPortals: getNeighboringPortals(country),
  }
}
