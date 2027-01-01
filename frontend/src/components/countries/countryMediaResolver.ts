import type { CountryRecord } from '../../types/electiq'
import rawClips from '../../data/mediaClips48Manifest.json'

export interface ResolvedPhoto {
  key: 'LM' | 'SP' | 'V0' | 'V1' | 'V2' | 'E0' | 'E1' | 'E2' | 'E3' | 'E4'
  slotId?: string
  title: string
  url: string
  width: number
  height: number
  author: string
  license: string
  commonsPage: string
}

export interface VideoClipMeta {
  iso2: string
  title: string
  location?: string
  fileName: string
  fileUrl: string
  author: string
  license: string
  commonsUrl: string
  durationSec: number
  width: number
  height: number
  subregion?: string
  isVerifiedScenic: boolean
  fallbackMode?: string
}

interface RawClipEntry {
  iso2: string
  title: string
  location?: string
  fileName: string
  fileUrl?: string
  author?: string
  license?: string
  commonsUrl?: string
  commonsPage?: string
  durationSec?: number
  width?: number
  height?: number
  subregion?: string
  isVerifiedScenic?: boolean
  fallbackMode?: string
}

const CLIPS_LIST = ((rawClips as { clips?: RawClipEntry[] }).clips ?? [])
const CLIP_BY_ISO = new Map<string, RawClipEntry>(
  CLIPS_LIST.map((cl) => [cl.iso2.toUpperCase(), cl])
)

export function getCountryPhotoPool(country: CountryRecord): Record<string, ResolvedPhoto> {
  const lm = country.images.landmark
  const sp = country.specialty
  const pool: Record<string, ResolvedPhoto> = {
    LM: {
      key: 'LM',
      title: lm.label || `${country.name} Landmark`,
      url: lm.url,
      width: lm.width || 1920,
      height: lm.height || 1080,
      author: lm.photographer_or_author || 'Wikimedia Commons',
      license: lm.license || 'CC BY-SA',
      commonsPage: lm.commons_page_url || 'https://commons.wikimedia.org/',
    },
    SP: {
      key: 'SP',
      title: sp?.title || lm.label || country.name,
      url: sp?.photo_url || lm.url,
      width: sp?.width || 1920,
      height: sp?.height || 1080,
      author: sp?.author || 'Wikimedia Commons',
      license: sp?.license || 'CC BY-SA',
      commonsPage: sp?.commons_page_url || 'https://commons.wikimedia.org/',
    },
  }

  ;(country.media_vault ?? []).forEach((v, i) => {
    const k = `V${i}` as ResolvedPhoto['key']
    pool[k] = {
      key: k,
      title: v.title,
      url: v.url,
      width: v.width || 1920,
      height: v.height || 1080,
      author: v.author || 'Wikimedia Commons',
      license: v.license || 'CC BY-SA',
      commonsPage: v.commons_page || 'https://commons.wikimedia.org/',
    }
  })

  ;(country.extra_gallery ?? []).forEach((e, i) => {
    const k = `E${i}` as ResolvedPhoto['key']
    pool[k] = {
      key: k,
      title: e.title,
      url: e.url,
      width: e.width || 1920,
      height: e.height || 1080,
      author: e.author || 'Wikimedia Commons',
      license: e.license || 'CC BY-SA',
      commonsPage: e.commons_page || 'https://commons.wikimedia.org/',
    }
  })

  return pool
}

/**
 * Returns full video metadata for a country, including `isVerifiedScenic` so
 * off-topic fallback clips never play in `<video>` elements.
 */
export function getCountryVideoClipMeta(iso2: string): VideoClipMeta | undefined {
  const clip = CLIP_BY_ISO.get(iso2.toUpperCase())
  if (!clip) return undefined
  return {
    iso2: clip.iso2.toUpperCase(),
    title: clip.title,
    location: clip.location,
    fileName: clip.fileName,
    fileUrl: clip.fileUrl || `/media/clips/${clip.fileName}`,
    author: clip.author || 'Wikimedia Commons',
    license: clip.license || 'CC BY-SA',
    commonsUrl: clip.commonsUrl || clip.commonsPage || 'https://commons.wikimedia.org/',
    durationSec: clip.durationSec || 0,
    width: clip.width || 0,
    height: clip.height || 0,
    subregion: clip.subregion,
    isVerifiedScenic: clip.isVerifiedScenic !== false,
    fallbackMode: clip.fallbackMode,
  }
}

/**
 * Returns the local scenic `.webm` URL ONLY if `isVerifiedScenic === true`.
 * Off-topic fallback clips return `undefined` so callers show the living
 * Optical Cinema Motion Stage instead.
 */
export function getCountryVideoClipUrl(iso2: string): string | undefined {
  const meta = getCountryVideoClipMeta(iso2)
  if (!meta || !meta.isVerifiedScenic) return undefined
  return meta.fileUrl
}

export function formatShortCredit(photo: ResolvedPhoto): string {
  const auth = photo.author.length > 34 ? photo.author.slice(0, 32).trim() + '…' : photo.author
  return `${auth} · ${photo.license}`
}
