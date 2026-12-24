import { useEffect, useState } from 'react'
import type { Settings } from '../data/db'
import { updateSetting } from '../data/store'
import { useI18n } from '../i18n/context'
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
  const { t } = useI18n()
  const persisted = usePersistentStorage()
  const { installed, install } = useInstall()

  return (
    <Dialog title={t.settings.title} onClose={onClose}>
      <div className="form">
        <label className="switch">
          <input
            type="checkbox"
            checked={settings.developerMode}
            onChange={(event) => void updateSetting('developerMode', event.target.checked)}
          />
          <span className="switch__text">
            <span className="form__label">{t.settings.developerMode}</span>
            <span className="form__hint">{t.settings.developerModeHint}</span>
          </span>
        </label>

        <div className="form__field">
          <span className="form__label">{t.settings.storage}</span>
          <span className="form__hint">
            {t.settings.storageHint}{' '}
            {persisted === true && t.settings.storageKept}
            {persisted === false && t.settings.storageAtRisk}
          </span>
          {!installed && install && (
            <button type="button" className="button" onClick={install}>
              {t.install.install}
            </button>
          )}
          {!installed && !install && isIos() && (
            <span className="form__hint">{t.install.iosSettings}</span>
          )}
        </div>
      </div>
      <div className="dialog__actions">
        <button type="button" className="button button--primary" onClick={onClose}>
          {t.settings.done}
        </button>
      </div>
    </Dialog>
  )
}
