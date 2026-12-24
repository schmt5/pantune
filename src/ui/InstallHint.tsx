import { updateSetting } from '../data/store'
import { useI18n } from '../i18n/context'
import { isIos, useInstall } from './install'

/**
 * Recommends installing Pantune: installed apps keep their data, while iPhone Safari
 * deletes the data of websites that were not used for a week.
 */
export function InstallHint() {
  const { t } = useI18n()
  const { installed, install } = useInstall()
  if (installed) return null
  const ios = isIos()
  if (!ios && !install) return null

  return (
    <div className="notice">
      <div className="notice__text">
        <p>
          <strong>{t.install.title}</strong> {t.install.benefit}
        </p>
        {ios && <p className="hint">{t.install.ios}</p>}
      </div>
      <div className="notice__actions">
        {install && (
          <button type="button" className="button button--primary" onClick={install}>
            {t.install.install}
          </button>
        )}
        <button type="button" className="button button--quiet" onClick={() => void updateSetting('installHintDismissed', true)}>
          {t.install.notNow}
        </button>
      </div>
    </div>
  )
}
