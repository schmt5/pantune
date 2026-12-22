import { updateSetting } from '../data/store'
import { isIos, useInstall } from './install'

/**
 * Recommends installing Pantune: installed apps keep their data, while iPhone Safari
 * deletes the data of websites that were not used for a week.
 */
export function InstallHint() {
  const { installed, install } = useInstall()
  if (installed) return null
  const ios = isIos()
  if (!ios && !install) return null

  return (
    <div className="notice">
      <div className="notice__text">
        <p>
          <strong>Install Pantune</strong> to keep your instruments and strikes safe and to use it offline.
        </p>
        {ios && <p className="hint">In Safari, tap Share, then “Add to Home Screen”.</p>}
      </div>
      <div className="notice__actions">
        {install && (
          <button type="button" className="button button--primary" onClick={install}>
            Install
          </button>
        )}
        <button type="button" className="button button--quiet" onClick={() => void updateSetting('installHintDismissed', true)}>
          Not now
        </button>
      </div>
    </div>
  )
}
