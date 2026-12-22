import { useEffect, useState } from 'react'
import type { Settings } from '../data/db'
import { updateSetting } from '../data/store'
import { Dialog } from './Dialog'
import { isIos, useInstall } from './install'

function usePersistentStorage(): boolean | null {
  const [persisted, setPersisted] = useState<boolean | null>(null)
  useEffect(() => {
    let active = true
    navigator.storage?.persisted?.().then((value) => active && setPersisted(value))
    return () => {
      active = false
    }
  }, [])
  return persisted
}

export function SettingsDialog({ settings, onClose }: { settings: Settings; onClose(): void }) {
  const persisted = usePersistentStorage()
  const { installed, install } = useInstall()

  return (
    <Dialog title="Settings" onClose={onClose}>
      <div className="form">
        <label className="switch">
          <input
            type="checkbox"
            checked={settings.developerMode}
            onChange={(event) => void updateSetting('developerMode', event.target.checked)}
          />
          <span className="switch__text">
            <span className="form__label">Developer mode</span>
            <span className="form__hint">Shows frequencies in Hz, raw data and test strikes.</span>
          </span>
        </label>

        <div className="form__field">
          <span className="form__label">Storage</span>
          <span className="form__hint">
            Instruments and strikes are stored on this device only.{' '}
            {persisted === true && 'The browser keeps them permanently.'}
            {persisted === false &&
              'The browser may delete them when space runs low, or on iPhone after a week without use. Installing Pantune on the home screen prevents that.'}
          </span>
          {!installed && install && (
            <button type="button" className="button" onClick={install}>
              Install Pantune
            </button>
          )}
          {!installed && !install && isIos() && (
            <span className="form__hint">To install on iPhone or iPad: in Safari, tap Share, then “Add to Home Screen”.</span>
          )}
        </div>
      </div>
      <div className="dialog__actions">
        <button type="button" className="button button--primary" onClick={onClose}>
          Done
        </button>
      </div>
    </Dialog>
  )
}
