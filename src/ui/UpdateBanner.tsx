import { useRegisterSW } from 'virtual:pwa-register/react'

/** Offers to reload when a new version is ready; never reloads on its own, so no strike is lost. */
export function UpdateBanner() {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW()

  if (!needRefresh) return null
  return (
    <div className="update" role="status">
      <span>A new version of Pantune is ready.</span>
      <button type="button" className="button button--quiet" onClick={() => setNeedRefresh(false)}>
        Later
      </button>
      <button type="button" className="button button--primary" onClick={() => void updateServiceWorker(true)}>
        Reload
      </button>
    </div>
  )
}
