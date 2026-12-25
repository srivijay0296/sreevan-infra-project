import { createContext } from 'react'

export type SitePreferences = {
  theme: 'dark' | 'light'
  motion: 'full' | 'reduced'
  effects3D: boolean
  parallax: boolean
  heroImage: string
}

export type PreferencesContextValue = {
  preferences: SitePreferences
  storageError: string
  updatePreferences: (patch: Partial<SitePreferences>) => void
  resetPreferences: () => void
}

export const PreferencesContext = createContext<PreferencesContextValue | null>(null)
