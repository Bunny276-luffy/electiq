import rawPortals from './asiaCulturalPortals48.json'

export interface OfficialSource {
  authority: string
  url: string
}

export interface RootCultureLineage {
  index: string
  eraOrOrigin: string
  title: string
  detail: string
}

export interface NationalFestival {
  index: string
  name: string
  season: string
  celebration: string
  photoUrl?: string
  width?: number
  height?: number
  author?: string
  license?: string
  commonsPage?: string
  sourceTitle?: string
  credit?: string
}

export interface MostVisitedPlace {
  rank: string
  slotId: string
  photoKey: string
  photoTitle: string
  placeName: string
  regionBadge: string
  bestSeason: string
  insight: string
}

export interface HeritageLandmark {
  roman: string
  index: string
  slotId: string
  photoKey: string
  photoTitle: string
  siteName: string
  era: string
  significance: string
  isUnesco: boolean
}

export interface HeroMediaBinding {
  imageSlotId: string
  imageKey: string
  imageTitle: string
  videoSlotId: string
  videoTitle: string
  videoMeta: string
  hasLocalClip: boolean
  clipFileName: string | null
  audioSlotId: string
  audioTitle: string
  audioInstrument: string
  audioDurationSec: number
}

export interface CuisineItem {
  name: string
  regionOrOrigin: string
  description: string
  photoUrl: string
  width: number
  height: number
  author: string
  license: string
  commonsPage: string
  sourceTitle?: string
  credit: string
}

export interface CapitalPhotoBinding {
  title: string
  url: string
  width: number
  height: number
  author: string
  license: string
  commonsPage: string
  sourceTitle?: string
  credit: string
}

export interface CountryCulturalPortal {
  iso2: string
  name: string
  nativeName: string
  capital: string
  subregion: string
  languagesLabel: string
  scripts: string
  bestSeason: string
  unescoCount: number
  officialSources: OfficialSource[]
  tagline: string
  overview: string
  capitalStory: string
  capitalPhoto?: CapitalPhotoBinding
  destTajPhoto?: CapitalPhotoBinding
  rootCultures: RootCultureLineage[]
  livingCrafts: { name: string; summary: string }
  literaryVoice: string
  festivals: NationalFestival[]
  mostVisited5: MostVisitedPlace[]
  heritageSites5: HeritageLandmark[]
  cuisines?: CuisineItem[]
  conclusion: { quote: string; reflection: string }
  heroMedia: HeroMediaBinding
}

interface RawPortalsCatalog {
  schemaVersion: string
  generatedAt: string
  sourcePolicy: string
  totalCountries: number
  totalSlots: number
  globalAudio: {
    slotId: string
    title: string
    instrument: string
    durationSec: number
  }
  countries: Record<string, CountryCulturalPortal>
}

const CATALOG = rawPortals as unknown as RawPortalsCatalog

export const GLOBAL_PORTAL_AUDIO = CATALOG.globalAudio
export const ALL_PORTAL_COUNTRIES = CATALOG.countries
export const TOTAL_PORTAL_SLOTS = CATALOG.totalSlots

export function getCountryPortal(iso2: string): CountryCulturalPortal {
  const upper = iso2.toUpperCase()
  const portal = CATALOG.countries[upper]
  if (!portal) {
    throw new Error(`Missing Stage 4D cultural portal for ISO2: ${upper}`)
  }
  return portal
}

export function getAllSlotBindings(): Record<string, { kind: 'audio' | 'video' | 'image'; label: string }> {
  const map: Record<string, { kind: 'audio' | 'video' | 'image'; label: string }> = {
    [CATALOG.globalAudio.slotId]: {
      kind: 'audio',
      label: CATALOG.globalAudio.title,
    },
  }
  for (const portal of Object.values(CATALOG.countries)) {
    const hm = portal.heroMedia
    map[hm.audioSlotId] = { kind: 'audio', label: hm.audioTitle }
    map[hm.imageSlotId] = { kind: 'image', label: hm.imageTitle }
    map[hm.videoSlotId] = { kind: 'video', label: hm.videoTitle }
    for (const v of portal.mostVisited5) {
      map[v.slotId] = { kind: 'image', label: v.photoTitle }
    }
    for (const h of portal.heritageSites5) {
      map[h.slotId] = { kind: 'image', label: h.photoTitle }
    }
  }
  return map
}
