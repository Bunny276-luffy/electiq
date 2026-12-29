import { createContext, useContext, useState, type ReactNode } from 'react'

export type MotionPreference = 'full' | 'reduced'

interface MotionContextValue {
  motion: MotionPreference
  reduced: boolean
  toggleMotion: () => void
  setMotion: (m: MotionPreference) => void
}

const MotionContext = createContext<MotionContextValue | undefined>(undefined)
const STORAGE_KEY = 'electiq-motion-pref'
const USER_SET_KEY = 'electiq-motion-user-set'

function getInitialMotion(): MotionPreference {
  if (typeof window === 'undefined') return 'full'
  try {
    const userSet = window.localStorage.getItem(USER_SET_KEY)
    const saved = window.localStorage.getItem(STORAGE_KEY)
    if (userSet === 'true' && (saved === 'full' || saved === 'reduced')) {
      return saved
    }
  } catch {
    // ignore storage errors
  }
  return 'full'
}

export function MotionProvider({ children }: { children: ReactNode }) {
  const [motion, setMotionState] = useState<MotionPreference>(() => {
    const initial = getInitialMotion()
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-motion', initial)
    }
    return initial
  })

  const setMotion = (next: MotionPreference) => {
    setMotionState(next)
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-motion', next)
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, next)
      window.localStorage.setItem(USER_SET_KEY, 'true')
    } catch {
      // ignore storage errors
    }
  }

  const toggleMotion = () => setMotion(motion === 'full' ? 'reduced' : 'full')

  return (
    <MotionContext.Provider value={{ motion, reduced: motion === 'reduced', toggleMotion, setMotion }}>
      {children}
    </MotionContext.Provider>
  )
}

export function useMotion(): MotionContextValue {
  const ctx = useContext(MotionContext)
  if (!ctx) return { motion: 'full', reduced: false, toggleMotion: () => {}, setMotion: () => {} }
  return ctx
}
