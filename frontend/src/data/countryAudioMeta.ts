import { GLOBAL_PORTAL_AUDIO, getCountryPortal } from './countryCulturalPortals48'

export interface AudioTrackMeta {
  iso2: string
  title: string
  instrument: string
  durationSec: number
}

export const GLOBAL_AUDIO_META: AudioTrackMeta = {
  iso2: 'GLOBAL',
  title: GLOBAL_PORTAL_AUDIO.title,
  instrument: GLOBAL_PORTAL_AUDIO.instrument,
  durationSec: Math.round(GLOBAL_PORTAL_AUDIO.durationSec),
}

export function getCountryAudioMeta(iso2: string): AudioTrackMeta {
  try {
    const portal = getCountryPortal(iso2)
    return {
      iso2: portal.iso2,
      title: portal.heroMedia.audioTitle,
      instrument: portal.heroMedia.audioInstrument,
      durationSec: Math.round(portal.heroMedia.audioDurationSec),
    }
  } catch {
    const upper = iso2.toUpperCase()
    return {
      iso2: upper,
      title: `Traditional Ensemble — Heritage Soundscape, ${upper}`,
      instrument: 'Traditional Ensemble',
      durationSec: 120,
    }
  }
}

export function formatDurationLabel(sec: number): string {
  const m = Math.floor(sec / 60)
  const s = Math.max(0, sec % 60)
  return `${m}:${String(s).padStart(2, '0')}`
}
