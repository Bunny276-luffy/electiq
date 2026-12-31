import type { CountryRecord, Subregion } from '../../types/electiq'
import type { CountryCultureProfile } from '../../data/countryCulture48'
import type { CountryLayoutSpec } from './countrySpecs48'
import { ALL_COUNTRIES, SUBREGIONS } from '../../data/electoralData'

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
  // Offset prime strides so consecutive alphabetical neighbors never match across sections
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
  const displayScales = ['clamp(2.35rem, 5.1vw, 4.3rem)', 'clamp(2.55rem, 5.7vw, 4.75rem)', 'clamp(2.25rem, 4.8vw, 4.05rem)', 'clamp(2.65rem, 6vw, 5.1rem)']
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
  eraLabel: string
  significance: string
  showUnescoPill: boolean
}

const ROMANS = ['I', 'II', 'III', 'IV', 'V']

const SUBREGION_LINEAGE_ROOTS: Record<Subregion, [string, string, string]> = {
  'South Asia': ['River-Valley & Classical Root', 'Highland & Coastal Exchange', 'Living Pluralistic Synthesis'],
  'East Asia': ['Imperial & Scholarly Tradition', 'Timber, Ink & Ceramic Lineage', 'Contemporary Craft Continuity'],
  'West Asia': ['Ancient Caravan & Oasis Root', 'Geometric Stone & Calligraphy', 'Maritime & Courtyard Heritage'],
  'Central Asia': ['Nomadic Steppe & Oral Epic', 'Silk Road Oasis & Glazed Brick', 'Mountain Pass Craft Tradition'],
  'Southeast Asia': ['Sacred Temple & Hydraulic Root', 'Spice-Route Maritime Exchange', 'Island Loom & Shadow Theater'],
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
  // Always span all 5 Asian subregions for rich cultural cross-navigation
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

function dedupNames(items: Array<{ title: string; detail: string; kicker: string }>): Array<{ title: string; detail: string; kicker: string }> {
  const seen = new Set<string>()
  const out: Array<{ title: string; detail: string; kicker: string }> = []
  for (const item of items) {
    const norm = item.title.trim().toLowerCase()
    if (!norm || seen.has(norm)) continue
    seen.add(norm)
    out.push(item)
  }
  return out
}

export function buildCountrySkeletonContent(
  country: CountryRecord,
  cult: CountryCultureProfile,
  localizedName: string,
  localizedCapital: string
): {
  lineages: RootLineageSlot[]
  festivals: FestivalSlot[]
  visitedPlaces: VisitedPlaceSlot[]
  heritageSites: HeritageSiteSlot[]
  neighborPortals: CountryRecord[]
} {
  const iso = country.iso2.toUpperCase()
  const [rootA, rootB, rootC] = SUBREGION_LINEAGE_ROOTS[country.subregion]

  const lineages: RootLineageSlot[] = [
    {
      index: '01',
      kicker: rootA,
      title: `Primary Mother Culture — ${cult.wonderEra}`,
      detail: `Structural lineage slot tracing the foundational civilization behind ${localizedName}'s earliest monuments, settlement geography, and sacred aesthetics (deep prose arrives in Stage 4D).`,
    },
    {
      index: '02',
      kicker: rootB,
      title: `Regional Traditions & ${cult.craftName}`,
      detail: cult.craftSummary,
    },
    {
      index: '03',
      kicker: rootC,
      title: `${cult.scripts} · ${cult.languagesLabel}`,
      detail: cult.culturalSpirit,
    },
  ]

  const primaryFest = cult.festival || `${localizedName} Heritage Season`
  const festivals: FestivalSlot[] = [
    {
      index: '01',
      seasonTag: cult.bestSeason,
      title: primaryFest,
      detail: `National signature gathering celebrating ${localizedName}'s seasonal rhythms, traditional music, and communal craft heritage.`,
    },
    {
      index: '02',
      seasonTag: 'Regional Cycle · 4D Slot',
      title: `${localizedName} Harvest & Craft Festival`,
      detail: `Structured slot reserved for Stage 4D official tourism curation covering provincial music, costume, and culinary rites.`,
    },
    {
      index: '03',
      seasonTag: 'Sacred & Civic Calendar · 4D Slot',
      title: `${localizedCapital} Heritage & Arts Week`,
      detail: `Structured slot reserved for Stage 4D verified calendar notes highlighting contemporary performing arts and lantern/procession gatherings.`,
    },
  ]

  // Build exactly 5 unique Top Most-Visited Places (2026 Ranked #01 -> #05)
  const visitedCandidates = dedupNames([
    {
      kicker: 'Signature Destination',
      title: cult.wonderName.split('&')[0].trim(),
      detail: cult.wonderSummary,
    },
    ...cult.highlights.map((h) => ({ kicker: h.kicker, title: h.title, detail: h.detail })),
    {
      kicker: 'Capital Precinct',
      title: `${localizedCapital} Historic Quarter`,
      detail: `Gateway civic district connecting ${localizedName}'s living markets, museums, and architectural corridors.`,
    },
    {
      kicker: 'Cultural Corridor',
      title: `${localizedName} Scenic Heritage Route`,
      detail: cult.regionsSummary,
    },
  ])

  const visitedPlaces: VisitedPlaceSlot[] = Array.from({ length: 5 }, (_, i) => {
    const item = visitedCandidates[i] ?? {
      kicker: `Destination ${i + 1}`,
      title: `${localizedName} Landmark ${i + 1}`,
      detail: cult.regionsSummary,
    }
    const cityGuess = i === 0 || i === 4 ? localizedCapital : `${localizedName} Region`
    return {
      rank: `#0${i + 1}`,
      slotId: `${iso}-VISITED-0${i + 1}`,
      placeTitle: item.title,
      structuredLocation: `${item.title}, ${cityGuess}, ${country.subregion}, ${localizedName}`,
      regionBadge: item.kicker,
      bestSeason: cult.bestSeason,
      insight: item.detail,
    }
  })

  // Build exactly 5 distinct Heritage & Historical Sites
  const heritageCandidates = dedupNames([
    {
      kicker: cult.wonderEra,
      title: cult.wonderName,
      detail: cult.wonderSummary,
    },
    ...cult.highlights
      .slice()
      .reverse()
      .map((h) => ({ kicker: `${cult.wonderEra} · ${h.kicker}`, title: h.title, detail: h.detail })),
    ...(country.specialty?.title
      ? [{ kicker: cult.wonderEra, title: country.specialty.title, detail: cult.wonderSummary }]
      : []),
    {
      kicker: 'Archival Site',
      title: `${localizedCapital} Historic Ensemble`,
      detail: `Preserved architectural fabric documenting ${localizedName}'s craft guilds, masonry, and ceremonial heritage.`,
    },
  ])

  const heritageSites: HeritageSiteSlot[] = Array.from({ length: 5 }, (_, i) => {
    const item = heritageCandidates[i] ?? {
      kicker: cult.wonderEra,
      title: `${localizedName} Heritage Monument ${i + 1}`,
      detail: cult.wonderSummary,
    }
    return {
      roman: ROMANS[i],
      index: `0${i + 1}`,
      slotId: `${iso}-HERITAGE-0${i + 1}`,
      siteTitle: item.title,
      eraLabel: item.kicker,
      significance: item.detail,
      showUnescoPill: cult.unescoCount > 0 && i < Math.min(cult.unescoCount, 3),
    }
  })

  return {
    lineages,
    festivals,
    visitedPlaces,
    heritageSites,
    neighborPortals: getNeighboringPortals(country),
  }
}
