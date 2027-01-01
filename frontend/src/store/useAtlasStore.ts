import { create } from 'zustand'
import type { EmbModel } from '../types/electiq'

export type MultiverseMode = 'globe' | 'subregions' | 'clusters'
export type WipeStyle = 'origami_shoji' | 'star_iris_12' | 'jaali_diamond' | 'silk_wave'

interface AtlasStoreState {
  multiverseMode: MultiverseMode
  setMultiverseMode: (mode: MultiverseMode) => void

  activeModelFilter: EmbModel | 'ALL'
  setActiveModelFilter: (model: EmbModel | 'ALL') => void

  selectedIso: string
  setSelectedIso: (iso: string) => void

  soundEnabled: boolean
  toggleSound: () => void
  setSoundEnabled: (val: boolean) => void

  volume: number
  setVolume: (val: number) => void

  cursorLabel: string | null
  setCursorLabel: (label: string | null) => void

  activeWipe: {
    id: number
    style: WipeStyle
    color: string
    secondary: string
    label: string
  } | null
  triggerWipe: (style: WipeStyle, color: string, secondary: string, label: string) => void
  clearWipe: (id: number) => void
}

const SOUND_KEY = 'electiq-sound-enabled'
const VOLUME_KEY = 'electiq-audio-volume'

function getInitialSound(): boolean {
  if (typeof window === 'undefined') return true
  try {
    const saved = window.localStorage.getItem(SOUND_KEY)
    return saved === null ? true : saved === 'true'
  } catch {
    return true
  }
}

function getInitialVolume(): number {
  if (typeof window === 'undefined') return 0.55
  try {
    const raw = window.localStorage.getItem(VOLUME_KEY)
    if (raw === null) return 0.55
    const n = Number(raw)
    if (!Number.isFinite(n)) return 0.55
    return Math.max(0, Math.min(1, n))
  } catch {
    return 0.55
  }
}

let wipeCounter = 0

export const useAtlasStore = create<AtlasStoreState>((set) => ({
  multiverseMode: 'globe',
  setMultiverseMode: (multiverseMode) => set({ multiverseMode }),

  activeModelFilter: 'ALL',
  setActiveModelFilter: (activeModelFilter) => set({ activeModelFilter }),

  selectedIso: 'IN',
  setSelectedIso: (selectedIso) => set({ selectedIso }),

  soundEnabled: getInitialSound(),
  toggleSound: () =>
    set((s) => {
      const next = !s.soundEnabled
      try {
        window.localStorage.setItem(SOUND_KEY, String(next))
      } catch {
        // ignore storage errors
      }
      return { soundEnabled: next }
    }),
  setSoundEnabled: (soundEnabled) => {
    try {
      window.localStorage.setItem(SOUND_KEY, String(soundEnabled))
    } catch {
      // ignore storage errors
    }
    set({ soundEnabled })
  },

  volume: getInitialVolume(),
  setVolume: (val) => {
    const clamped = Math.max(0, Math.min(1, val))
    try {
      window.localStorage.setItem(VOLUME_KEY, String(clamped))
    } catch {
      // ignore storage errors
    }
    set({ volume: clamped })
  },

  cursorLabel: null,
  setCursorLabel: (cursorLabel) => set({ cursorLabel }),

  activeWipe: null,
  triggerWipe: (style, color, secondary, label) => {
    wipeCounter += 1
    set({
      activeWipe: { id: wipeCounter, style, color, secondary, label },
    })
  },
  clearWipe: (id) =>
    set((s) => (s.activeWipe?.id === id ? { activeWipe: null } : s)),
}))
