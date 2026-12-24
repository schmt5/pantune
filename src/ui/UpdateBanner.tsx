import { useRegisterSW } from 'virtual:pwa-register/react'
import { useI18n } from '../i18n/context'

/** Offers to reload when a new version is ready; never reloads on its own, so no strike is lost. */
export function UpdateBanner() {
  const { t } = useI18n()
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW()

  if (!needRefresh) return null
  return (
    <div className="update" role="status">
      <span>{t.update.ready}</span>
      <button type="button" className="button button--quiet" onClick={() => setNeedRefresh(false)}>
        {t.update.later}
      </button>
      <button type="button" className="button button--primary" onClick={() => void updateServiceWorker(true)}>
        {t.update.reload}
      </button>
    </div>
  )
}
