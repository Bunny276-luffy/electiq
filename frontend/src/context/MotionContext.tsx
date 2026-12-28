import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

export type MotionPreference = 'full' | 'reduced'

interface MotionContextValue {
  motion: MotionPreference
  reduced: boolean
  toggleMotion: () => void
  setMotion: (m: MotionPreference) => void
}

const MotionContext = createContext<MotionContextValue | undefined>(undefined)
const STORAGE_KEY = 'electiq-motion-pref'

function getInitialMotion(): MotionPreference {
  if (typeof window === 'undefined') return 'full'
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    if (saved === 'full' || saved === 'reduced') return saved
  } catch {
    // ignore storage errors
  }
  if (typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return 'reduced'
  }
  return 'full'
}

export function MotionProvider({ children }: { children: ReactNode }) {
  const [motion, setMotion] = useState<MotionPreference>(getInitialMotion)

  useEffect(() => {
    document.documentElement.setAttribute('data-motion', motion)
    try {
      window.localStorage.setItem(STORAGE_KEY, motion)
    } catch {
      // ignore storage errors
    }
  }, [motion])

  const toggleMotion = () => setMotion((prev) => (prev === 'full' ? 'reduced' : 'full'))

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
