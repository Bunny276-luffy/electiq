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

function getInitialSound(): boolean {
  if (typeof window === 'undefined') return false
  try {
    return window.localStorage.getItem(SOUND_KEY) === 'true'
  } catch {
    return false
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
