import { useEffect } from 'react'

/**
 * Keeps the screen on while `active`, where the browser supports and allows it. Otherwise the
 * screen turns off as usual, e.g. when a phone saves battery.
 */
export function useWakeLock(active: boolean) {
  useEffect(() => {
    if (!active || !('wakeLock' in navigator)) return
    let lock: WakeLockSentinel | null = null
    let ended = false

    async function request() {
      if (document.visibilityState !== 'visible') return
      try {
        const next = await navigator.wakeLock.request('screen')
        void (ended ? next : lock)?.release()
        lock = next
      } catch {
        // Refused: there is nothing the user has to do about it.
      }
    }

    void request()
    // The browser drops the lock when the page is hidden, so it is needed again on return.
    document.addEventListener('visibilitychange', request)
    return () => {
      ended = true
      document.removeEventListener('visibilitychange', request)
      void lock?.release()
    }
  }, [active])
}
