import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { RotateCcw, Settings, X } from 'lucide-react'
import type { SitePreferences } from '../context/preferencesContext'
import { useSitePreferences } from '../hooks/useSitePreferences'

const heroImages = [
  { value: '/images/hero-living-room.webp', label: 'Living room' },
  { value: '/images/modular-kitchen.webp', label: 'Kitchen' },
  { value: '/images/commercial-interior.webp', label: 'Commercial interior' },
]

export function SiteSettingsButton() {
  const { preferences, storageError, updatePreferences, resetPreferences } = useSitePreferences()
  const [open, setOpen] = useState(false)
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  const closeOnBackdrop = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === event.currentTarget) setOpen(false)
  }

  return (
    <>
      <button className="settings-trigger" onClick={() => setOpen(true)} aria-label="Open display settings"><Settings size={18} /><span>Display</span></button>
      <dialog className="settings-dialog" ref={dialogRef} aria-labelledby="settings-title" onCancel={() => setOpen(false)} onClose={() => setOpen(false)} onClick={closeOnBackdrop}>
          <section className="settings-panel">
            <div className="settings-heading">
              <div><span className="eyebrow">YOUR EXPERIENCE</span><h2 id="settings-title">Display settings</h2></div>
              <button className="icon-button" onClick={() => setOpen(false)} aria-label="Close display settings"><X size={19} /></button>
            </div>
            <label>Theme
              <select value={preferences.theme} onChange={event => updatePreferences({ theme: event.target.value as SitePreferences['theme'] })}>
                <option value="dark">Dark</option><option value="light">Light</option>
              </select>
            </label>
            <label>Animation
              <select value={preferences.motion} onChange={event => updatePreferences({ motion: event.target.value as SitePreferences['motion'] })}>
                <option value="full">Standard</option><option value="reduced">Reduced motion</option>
              </select>
            </label>
            <label className="settings-check"><input type="checkbox" checked={preferences.effects3D} onChange={event => updatePreferences({ effects3D: event.target.checked })} /> Enable 3D previews</label>
            <label className="settings-check"><input type="checkbox" checked={preferences.parallax} onChange={event => updatePreferences({ parallax: event.target.checked })} /> Enable parallax effects</label>
            <label>Hero image
              <select value={preferences.heroImage} onChange={event => updatePreferences({ heroImage: event.target.value })}>
                {heroImages.map(image => <option key={image.value} value={image.value}>{image.label}</option>)}
              </select>
            </label>
            <p className="settings-note">Background video is unavailable because no video asset has been supplied.</p>
            {storageError && <p className="settings-error" role="status">{storageError}</p>}
            <button className="settings-reset" onClick={resetPreferences}><RotateCcw size={15} /> Reset to defaults</button>
          </section>
      </dialog>
    </>
  )
}
