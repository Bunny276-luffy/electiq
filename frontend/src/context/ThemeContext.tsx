import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { ThemeMode } from '../types/electiq'

interface ThemeContextValue {
  mode: ThemeMode
  manualVersion: number
  toggleMode: () => void
  setMode: (mode: ThemeMode) => void
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined)

const STORAGE_KEY = 'electiq-theme-mode'

function getInitialMode(): ThemeMode {
  return 'dark'
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode] = useState<ThemeMode>(getInitialMode)
  const [manualVersion] = useState<number>(0)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', 'dark')
    try {
      window.localStorage.setItem(STORAGE_KEY, 'dark')
    } catch {
      // ignore storage access issues
    }
  }, [mode])

  const setMode = () => {
    // Global hub theme is permanently locked to dark cinema mode
  }

  const toggleMode = () => {
    // Global hub theme is permanently locked to dark cinema mode
  }

  return (
    <ThemeContext.Provider value={{ mode, manualVersion, toggleMode, setMode }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider')
  return ctx
}
