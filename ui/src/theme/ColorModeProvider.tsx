'use client'

import React, { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

export type ColorMode = 'light' | 'dark'

const STORAGE_KEY = 'ui-color-mode'

interface ColorModeContextValue {
  mode: ColorMode
  toggleMode: () => void
}

const ColorModeContext = createContext<ColorModeContextValue>({
  mode: 'light',
  toggleMode: () => {},
})

export function useColorMode(): ColorModeContextValue {
  return useContext(ColorModeContext)
}

interface ColorModeProviderProps {
  children: ReactNode
  /** Used for the very first render, before localStorage has been read on the client. */
  defaultMode?: ColorMode
}

/**
 * Wrap your app with ColorModeProvider to enable the light/dark toggle used by
 * DashboardLayout's account panel. Sets data-theme on <html> and persists to
 * localStorage — matches the [data-theme="dark"] selectors already defined
 * throughout admin-layout.css.
 */
export function ColorModeProvider({ children, defaultMode = 'light' }: ColorModeProviderProps) {
  const [mode, setMode] = useState<ColorMode>(defaultMode)

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'dark' || saved === 'light') setMode(saved)
  }, [])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', mode)
    localStorage.setItem(STORAGE_KEY, mode)
  }, [mode])

  const toggleMode = () => setMode((m) => (m === 'dark' ? 'light' : 'dark'))

  return (
    <ColorModeContext.Provider value={{ mode, toggleMode }}>
      {children}
    </ColorModeContext.Provider>
  )
}
