import { useEffect, useState } from 'react'

/**
 * Custom hook that captures the browser's beforeinstallprompt event
 * and exposes helpers to show the native install dialog.
 *
 * Returns:
 *   installable  – true when install is available
 *   installed    – true once the user accepted the install
 *   promptInstall – async fn that triggers the prompt
 *   dismiss      – hide the install banner without installing
 */
export function useInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState(null)
  const [installable, setInstallable] = useState(false)
  const [installed, setInstalled] = useState(false)
  const [dismissed, setDismissed] = useState(
    () => sessionStorage.getItem('pwa-install-dismissed') === 'true'
  )

  useEffect(() => {
    // Already installed (running as standalone PWA)
    if (window.matchMedia('(display-mode: standalone)').matches) {
      setInstalled(true)
      return
    }

    const handler = (e) => {
      e.preventDefault()
      setDeferredPrompt(e)
      if (!dismissed) setInstallable(true)
    }

    window.addEventListener('beforeinstallprompt', handler)

    window.addEventListener('appinstalled', () => {
      setInstalled(true)
      setInstallable(false)
      setDeferredPrompt(null)
    })

    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [dismissed])

  async function promptInstall() {
    if (!deferredPrompt) return
    deferredPrompt.prompt()
    const { outcome } = await deferredPrompt.userChoice
    if (outcome === 'accepted') {
      setInstalled(true)
      setInstallable(false)
    }
    setDeferredPrompt(null)
  }

  function dismiss() {
    setInstallable(false)
    setDismissed(true)
    sessionStorage.setItem('pwa-install-dismissed', 'true')
  }

  return { installable, installed, promptInstall, dismiss }
}
