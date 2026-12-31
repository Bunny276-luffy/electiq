import rawAudio from './culturalAudio48.json'

export interface AudioTrackMeta {
  iso2: string
  title: string
  instrument: string
  durationSec: number
}

interface RawAudioCatalog {
  global_theme: {
    iso2: string
    title: string
    instrument: string
    durationSec: number
  }
  countries: Array<{
    iso2: string
    title: string
    instrument: string
    durationSec: number
  }>
}

const catalog = rawAudio as RawAudioCatalog

export const GLOBAL_AUDIO_META: AudioTrackMeta = {
  iso2: 'GLOBAL',
  title: catalog.global_theme.title,
  instrument: catalog.global_theme.instrument,
  durationSec: Math.round(catalog.global_theme.durationSec),
}

const AUDIO_META_MAP = new Map<string, AudioTrackMeta>(
  catalog.countries.map((c) => [
    c.iso2.toUpperCase(),
    {
      iso2: c.iso2.toUpperCase(),
      title: c.title,
      instrument: c.instrument,
      durationSec: Math.round(c.durationSec),
    },
  ])
)

export function getCountryAudioMeta(iso2: string): AudioTrackMeta {
  return (
    AUDIO_META_MAP.get(iso2.toUpperCase()) ?? {
      iso2: iso2.toUpperCase(),
      title: `Ambient Heritage of ${iso2.toUpperCase()}`,
      instrument: 'Traditional Ensemble',
      durationSec: 120,
    }
  )
}

export function formatDurationLabel(sec: number): string {
  const m = Math.floor(sec / 60)
  const s = Math.max(0, sec % 60)
  return `${m}:${String(s).padStart(2, '0')}`
}
