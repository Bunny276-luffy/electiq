import type { CountryRecord } from '../../types/electiq'
import rawClips from '../../data/mediaClipsManifest.json'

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

interface RawClipEntry {
  iso2: string
  title: string
  fileName: string
  fileUrl?: string
  subregion?: string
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
 * Returns the verified local scenic/architectural `.webm` ambient loop URL
 * for any country registered inside `mediaClipsManifest.json`.
 */
export function getCountryVideoClipUrl(iso2: string): string | undefined {
  const upper = iso2.toUpperCase()
  const clip = CLIP_BY_ISO.get(upper)
  if (!clip) return undefined
  return clip.fileUrl || `/media/clips/${clip.fileName}`
}

export function formatShortCredit(photo: ResolvedPhoto): string {
  const auth = photo.author.length > 34 ? photo.author.slice(0, 32).trim() + '…' : photo.author
  return `${auth} · ${photo.license}`
}
