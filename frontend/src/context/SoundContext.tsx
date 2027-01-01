import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { useLocation } from 'react-router-dom'
import { useAtlasStore } from '../store/useAtlasStore'
import { getCountryAudioMeta, GLOBAL_AUDIO_META } from '../data/countryAudioMeta'
import rawAudio from '../data/culturalAudio48.json'

interface RawAudioCatalog {
  global_theme: {
    iso2: string
    fileUrl?: string
    fileName: string
    title: string
    instrument: string
    durationSec: number
  }
  countries: Array<{
    iso2: string
    fileUrl?: string
    fileName: string
    title: string
    instrument: string
    durationSec: number
  }>
}

const AUDIO_CATALOG = rawAudio as RawAudioCatalog
const AUDIO_URL_MAP = new Map<string, string>(
  AUDIO_CATALOG.countries.map((c) => [c.iso2.toUpperCase(), c.fileUrl || `/media/audio/${c.fileName}`])
)
const GLOBAL_AUDIO_URL =
  AUDIO_CATALOG.global_theme.fileUrl || `/media/audio/${AUDIO_CATALOG.global_theme.fileName}`

export interface ActiveTrack {
  slotId: string
  iso2: string
  url: string
  title: string
  instrument: string
  durationSec: number
}

export interface SoundContextValue {
  activeTrack: ActiveTrack | null
  isPlaying: boolean
  awaitingGesture: boolean
  currentTime: number
  duration: number
  soundEnabled: boolean
  volume: number
  error: string | null
  playTrack: (track: ActiveTrack) => void
  toggleTrack: (track: ActiveTrack) => void
  toggleMute: () => void
  setVolume: (nextVol: number) => void
  pause: () => void
  getTrackForGlobal: () => ActiveTrack
  getTrackForCountry: (iso2: string) => ActiveTrack
}

const SoundContext = createContext<SoundContextValue | null>(null)

const FADE_IN_MS = 1000
const FADE_OUT_MS = 280
export const DEFAULT_TARGET_VOLUME = 0.55

function parseRouteIso(pathname: string): string | null {
  const m = pathname.match(/^\/country\/([A-Za-z]{2})(?:\/|$)/)
  return m ? m[1].toUpperCase() : null
}

export function SoundProvider({ children }: { children: ReactNode }) {
  const location = useLocation()
  const soundEnabled = useAtlasStore((s) => s.soundEnabled)
  const volume = useAtlasStore((s) => s.volume)
  const setStoreVolume = useAtlasStore((s) => s.setVolume)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const fadeTimerRef = useRef<number | null>(null)
  const unlockCleanupRef = useRef<(() => void) | null>(null)
  const desiredTrackRef = useRef<ActiveTrack | null>(null)
  const userPausedRouteRef = useRef<string | null>(null)

  const [activeTrack, setActiveTrack] = useState<ActiveTrack | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [awaitingGesture, setAwaitingGesture] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [error, setError] = useState<string | null>(null)

  const clearFade = useCallback(() => {
    if (fadeTimerRef.current !== null) {
      window.clearInterval(fadeTimerRef.current)
      fadeTimerRef.current = null
    }
  }, [])

  const clearUnlockListeners = useCallback(() => {
    if (unlockCleanupRef.current) {
      unlockCleanupRef.current()
      unlockCleanupRef.current = null
    }
  }, [])

  const fadeTo = useCallback(
    (el: HTMLAudioElement, targetVol: number, ms: number, onDone?: () => void) => {
      clearFade()
      const steps = Math.max(8, Math.round(ms / 40))
      const interval = ms / steps
      const startVol = Number.isFinite(el.volume) ? el.volume : 0
      const delta = targetVol - startVol
      let step = 0
      fadeTimerRef.current = window.setInterval(() => {
        step += 1
        const eased = 1 - Math.pow(1 - step / steps, 2)
        const next = Math.max(0, Math.min(1, startVol + delta * eased))
        el.volume = next
        if (step >= steps) {
          clearFade()
          el.volume = Math.max(0, Math.min(1, targetVol))
          onDone?.()
        }
      }, interval)
    },
    [clearFade]
  )

  /**
   * Hard-stop and fully unload the current audio resource so zero bytes or
   * playback can ever bleed across routes (`/` <-> `/country/:iso2`).
   */
  const hardUnload = useCallback(
    (el: HTMLAudioElement) => {
      clearFade()
      clearUnlockListeners()
      try {
        el.pause()
        el.currentTime = 0
      } catch {
        // Safe when media element is uninitialized
      }
      el.removeAttribute('src')
      el.removeAttribute('data-track-url')
      try {
        el.load()
      } catch {
        // Safe in jsdom environments
      }
      setIsPlaying(false)
      setCurrentTime(0)
    },
    [clearFade, clearUnlockListeners]
  )

  const getTrackForGlobal = useCallback(
    (): ActiveTrack => ({
      slotId: 'GLOBAL-AUDIO-00',
      iso2: 'GLOBAL',
      url: GLOBAL_AUDIO_URL,
      title: GLOBAL_AUDIO_META.title,
      instrument: GLOBAL_AUDIO_META.instrument,
      durationSec: GLOBAL_AUDIO_META.durationSec,
    }),
    []
  )

  const getTrackForCountry = useCallback((iso2: string): ActiveTrack => {
    const upper = iso2.toUpperCase()
    const meta = getCountryAudioMeta(upper)
    return {
      slotId: `${upper}-AUDIO-01`,
      iso2: upper,
      url: AUDIO_URL_MAP.get(upper) || GLOBAL_AUDIO_URL,
      title: meta.title,
      instrument: meta.instrument,
      durationSec: meta.durationSec,
    }
  }, [])

  const attemptAutoplay = useCallback(
    (track: ActiveTrack) => {
      const el = audioRef.current
      if (!el) return
      setError(null)
      setAwaitingGesture(false)
      clearUnlockListeners()

      el.src = track.url
      el.setAttribute('data-track-url', track.url)
      el.setAttribute('data-track-iso2', track.iso2)
      el.volume = 0
      el.currentTime = 0
      setActiveTrack(track)
      setDuration(track.durationSec)
      setCurrentTime(0)

      if (!useAtlasStore.getState().soundEnabled) {
        return
      }

      const getTargetVol = () => {
        const v = useAtlasStore.getState().volume
        return Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : DEFAULT_TARGET_VOLUME
      }

      const playPromise = el.play()
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            setIsPlaying(true)
            setAwaitingGesture(false)
            fadeTo(el, getTargetVol(), FADE_IN_MS)
          })
          .catch(() => {
            // Cold-tab autoplay blocked before gesture: register ONE passive unlock listener
            setIsPlaying(false)
            setAwaitingGesture(true)

            const events: Array<keyof WindowEventMap> = [
              'wheel',
              'pointerdown',
              'touchstart',
              'keydown',
            ]
            const onUnlock = () => {
              clearUnlockListeners()
              if (!useAtlasStore.getState().soundEnabled) return
              const currentTarget = desiredTrackRef.current
              const node = audioRef.current
              if (!node || !currentTarget) return
              if (userPausedRouteRef.current === currentTarget.iso2) return
              if (node.getAttribute('data-track-url') !== currentTarget.url) {
                node.src = currentTarget.url
                node.setAttribute('data-track-url', currentTarget.url)
                node.setAttribute('data-track-iso2', currentTarget.iso2)
              }
              node.volume = 0
              const p2 = node.play()
              if (p2 && typeof p2.then === 'function') {
                p2.then(() => {
                  setIsPlaying(true)
                  setAwaitingGesture(false)
                  fadeTo(node, getTargetVol(), FADE_IN_MS)
                }).catch(() => {
                  setIsPlaying(false)
                })
              }
            }
            events.forEach((ev) => {
              window.addEventListener(ev, onUnlock, { once: true, passive: true })
            })
            unlockCleanupRef.current = () => {
              events.forEach((ev) => window.removeEventListener(ev, onUnlock))
            }
          })
      } else {
        setIsPlaying(true)
        el.volume = getTargetVol()
      }
    },
    [clearUnlockListeners, fadeTo]
  )

  // Strict route audio rule:
  // - `/` (Global Page): SILENT! Hard-stop and unload any active track immediately.
  // - `/country/:iso2`: plays ONLY that country's unique cultural track at 0.55 default volume.
  useEffect(() => {
    const el = audioRef.current
    if (!el) return

    const routeIso = parseRouteIso(location.pathname)
    if (!routeIso) {
      desiredTrackRef.current = null
      userPausedRouteRef.current = null
      setActiveTrack(null)
      setAwaitingGesture(false)
      setError(null)
      hardUnload(el)
      el.removeAttribute('data-track-iso2')
      return
    }

    const nextTrack = getTrackForCountry(routeIso)
    const prevUrl = el.getAttribute('data-track-url')
    const prevIso = el.getAttribute('data-track-iso2')

    desiredTrackRef.current = nextTrack

    // Only hard-unload and swap when route track actually changes
    if (prevUrl !== nextTrack.url || prevIso !== nextTrack.iso2) {
      userPausedRouteRef.current = null
      hardUnload(el)
      attemptAutoplay(nextTrack)
    }
  }, [location.pathname, getTrackForCountry, hardUnload, attemptAutoplay])

  const pause = useCallback(() => {
    const el = audioRef.current
    if (!el) return
    if (desiredTrackRef.current) {
      userPausedRouteRef.current = desiredTrackRef.current.iso2
    }
    fadeTo(el, 0, FADE_OUT_MS, () => {
      el.pause()
      setIsPlaying(false)
    })
  }, [fadeTo])

  const playTrack = useCallback(
    (track: ActiveTrack) => {
      userPausedRouteRef.current = null
      if (!useAtlasStore.getState().soundEnabled) {
        useAtlasStore.getState().setSoundEnabled(true)
      }
      desiredTrackRef.current = track
      const el = audioRef.current
      if (!el) return
      if (el.getAttribute('data-track-url') !== track.url) {
        hardUnload(el)
      }
      attemptAutoplay(track)
    },
    [hardUnload, attemptAutoplay]
  )

  const toggleTrack = useCallback(
    (track: ActiveTrack) => {
      if (activeTrack?.slotId === track.slotId && isPlaying) {
        pause()
      } else {
        playTrack(track)
      }
    },
    [activeTrack, isPlaying, pause, playTrack]
  )

  const toggleMute = useCallback(() => {
    const nextEnabled = !useAtlasStore.getState().soundEnabled
    useAtlasStore.getState().setSoundEnabled(nextEnabled)
    const el = audioRef.current
    if (!el) return
    if (!nextEnabled) {
      clearUnlockListeners()
      if (desiredTrackRef.current) {
        userPausedRouteRef.current = desiredTrackRef.current.iso2
      }
      fadeTo(el, 0, FADE_OUT_MS, () => {
        el.pause()
        setIsPlaying(false)
      })
    } else if (desiredTrackRef.current) {
      userPausedRouteRef.current = null
      if (useAtlasStore.getState().volume <= 0.01) {
        setStoreVolume(DEFAULT_TARGET_VOLUME)
      }
      attemptAutoplay(desiredTrackRef.current)
    }
  }, [clearUnlockListeners, fadeTo, attemptAutoplay, setStoreVolume])

  const setVolume = useCallback(
    (nextVol: number) => {
      const clamped = Math.max(0, Math.min(1, nextVol))
      setStoreVolume(clamped)
      clearFade()
      const el = audioRef.current
      if (!el) return
      if (clamped <= 0.005) {
        el.volume = 0
        if (useAtlasStore.getState().soundEnabled) {
          useAtlasStore.getState().setSoundEnabled(false)
        }
        el.pause()
        setIsPlaying(false)
      } else {
        el.volume = clamped
        if (!useAtlasStore.getState().soundEnabled) {
          useAtlasStore.getState().setSoundEnabled(true)
          if (desiredTrackRef.current) {
            userPausedRouteRef.current = null
            attemptAutoplay(desiredTrackRef.current)
          }
        }
      }
    },
    [setStoreVolume, clearFade, attemptAutoplay]
  )

  // Respect TopNav global mute/sound toggle when mutated externally
  useEffect(() => {
    const el = audioRef.current
    if (!el) return
    if (!soundEnabled && !el.paused) {
      fadeTo(el, 0, FADE_OUT_MS, () => {
        el.pause()
        setIsPlaying(false)
      })
    }
  }, [soundEnabled, fadeTo])

  // Pause cleanly when tab is hidden; unload on unmount
  useEffect(() => {
    const onVisibility = () => {
      const el = audioRef.current
      if (!el) return
      if (document.hidden && !el.paused) {
        el.pause()
        setIsPlaying(false)
      }
    }
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      document.removeEventListener('visibilitychange', onVisibility)
      clearFade()
      clearUnlockListeners()
      if (audioRef.current) {
        try {
          audioRef.current.pause()
          audioRef.current.removeAttribute('src')
          audioRef.current.load()
        } catch {
          // ignore
        }
      }
    }
  }, [clearFade, clearUnlockListeners])

  const value = useMemo<SoundContextValue>(
    () => ({
      activeTrack,
      isPlaying,
      awaitingGesture,
      currentTime,
      duration,
      soundEnabled,
      volume,
      error,
      playTrack,
      toggleTrack,
      toggleMute,
      setVolume,
      pause,
      getTrackForGlobal,
      getTrackForCountry,
    }),
    [
      activeTrack,
      isPlaying,
      awaitingGesture,
      currentTime,
      duration,
      soundEnabled,
      volume,
      error,
      playTrack,
      toggleTrack,
      toggleMute,
      setVolume,
      pause,
      getTrackForGlobal,
      getTrackForCountry,
    ]
  )

  return (
    <SoundContext.Provider value={value}>
      {/* Single shared hidden audio engine enforcing strict single-route isolation */}
      <audio
        ref={audioRef}
        loop
        preload={parseRouteIso(location.pathname) ? 'auto' : 'none'}
        data-sound-engine="true"
        data-global-silent="true"
        data-active-route-track={activeTrack?.slotId || ''}
        data-track-iso2={activeTrack?.iso2 || ''}
        data-default-volume={DEFAULT_TARGET_VOLUME}
        data-volume={volume.toFixed(2)}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => {
          if (Number.isFinite(e.currentTarget.duration) && e.currentTarget.duration > 0) {
            setDuration(e.currentTarget.duration)
          }
        }}
        onPause={() => setIsPlaying(false)}
        onPlay={() => setIsPlaying(true)}
        onError={() => {
          setIsPlaying(false)
          setError('Audio unavailable')
        }}
        style={{ display: 'none' }}
      />
      {children}
    </SoundContext.Provider>
  )
}

export function useSound(): SoundContextValue {
  const ctx = useContext(SoundContext)
  if (!ctx) {
    throw new Error('useSound must be used within SoundProvider')
  }
  return ctx
}
