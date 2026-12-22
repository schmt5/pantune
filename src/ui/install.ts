import { useEffect, useState } from 'react'

/** Chrome's install prompt event, not in the DOM typings. */
interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

/** True when Pantune runs as an installed app rather than in a browser tab. */
export function isInstalled(): boolean {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  )
}

/** iPhone and iPad, where installing works through the share menu only. */
export function isIos(): boolean {
  return (
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.userAgent.includes('Macintosh') && navigator.maxTouchPoints > 1)
  )
}

let deferredPrompt: BeforeInstallPromptEvent | null = null
const listeners = new Set<() => void>()

// Registered at load, because the browser may fire the event before any view is shown.
window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault()
  deferredPrompt = event as BeforeInstallPromptEvent
  listeners.forEach((listener) => listener())
})
window.addEventListener('appinstalled', () => {
  deferredPrompt = null
  listeners.forEach((listener) => listener())
})

/** Install support: `install` is set where the browser offers its own install dialog. */
export function useInstall(): { installed: boolean; install: (() => Promise<void>) | null } {
  const [, setVersion] = useState(0)
  useEffect(() => {
    const listener = () => setVersion((v) => v + 1)
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  }, [])

  const prompt = deferredPrompt
  return {
    installed: isInstalled(),
    install: prompt
      ? async () => {
          await prompt.prompt()
          await prompt.userChoice
          deferredPrompt = null
          listeners.forEach((listener) => listener())
        }
      : null,
  }
}
