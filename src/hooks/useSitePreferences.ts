import { useContext } from 'react'
import { PreferencesContext } from '../context/preferencesContext'

export function useSitePreferences() {
  const context = useContext(PreferencesContext)
  if (!context) throw new Error('useSitePreferences must be used inside SitePreferencesProvider.')
  return context
}
