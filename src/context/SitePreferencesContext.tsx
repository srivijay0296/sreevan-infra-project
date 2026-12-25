import { useState, type ReactNode } from 'react'
import { siteConfig } from '../config/siteConfig'
import { PreferencesContext, type SitePreferences } from './preferencesContext'

const storageKey = 'sreevan-site-preferences'
const heroImages = ['/images/hero-living-room.webp', '/images/modular-kitchen.webp', '/images/commercial-interior.webp']
const defaults: SitePreferences = { ...siteConfig.preferences, heroImage: siteConfig.hero.image }

function readPreferences(): SitePreferences {
  const stored = localStorage.getItem(storageKey)
  if (!stored) return defaults
  const value: unknown = JSON.parse(stored)
  if (typeof value !== 'object' || value === null) return defaults
  const parsed = value as Partial<SitePreferences>
  return {
    theme: parsed.theme === 'light' ? 'light' : defaults.theme,
    motion: parsed.motion === 'reduced' ? 'reduced' : defaults.motion,
    effects3D: typeof parsed.effects3D === 'boolean' ? parsed.effects3D : defaults.effects3D,
    parallax: typeof parsed.parallax === 'boolean' ? parsed.parallax : defaults.parallax,
    heroImage: heroImages.includes(parsed.heroImage ?? '') ? parsed.heroImage! : defaults.heroImage,
  }
}

function loadInitialPreferences() {
  try {
    return { preferences: readPreferences(), error: '' }
  } catch (error) {
    console.error('Could not read saved site preferences.', error)
    return { preferences: defaults, error: 'Saved display settings could not be read.' }
  }
}

export function SitePreferencesProvider({ children }: { children: ReactNode }) {
  const [initial] = useState(loadInitialPreferences)
  const [preferences, setPreferences] = useState(initial.preferences)
  const [storageError, setStorageError] = useState(initial.error)

  const updatePreferences = (patch: Partial<SitePreferences>) => {
    const next = { ...preferences, ...patch }
    setPreferences(next)
    try {
      localStorage.setItem(storageKey, JSON.stringify(next))
      setStorageError('')
    } catch (error) {
      console.error('Could not save site preferences.', error)
      setStorageError('Display settings could not be saved on this device.')
    }
  }

  const resetPreferences = () => {
    setPreferences(defaults)
    try {
      localStorage.removeItem(storageKey)
      setStorageError('')
    } catch (error) {
      console.error('Could not reset site preferences.', error)
      setStorageError('Display settings could not be reset on this device.')
    }
  }

  return <PreferencesContext.Provider value={{ preferences, storageError, updatePreferences, resetPreferences }}>{children}</PreferencesContext.Provider>
}
