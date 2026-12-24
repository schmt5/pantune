import { useId } from 'react'
import { DISPLAY_MODES, type DisplayMode } from '../core/evaluate'
import { updateSetting } from '../data/store'
import { useI18n } from '../i18n/context'

/** Switches between the two ways of comparing partials; the choice is remembered. */
export function ModeSwitch({ mode }: { mode: DisplayMode }) {
  const { t } = useI18n()
  const labelId = useId()
  return (
    <div className="mode-switch">
      <span className="mode-switch__label" id={labelId}>
        {t.mode.label}
      </span>
      <div className="segmented segmented--compact" role="radiogroup" aria-labelledby={labelId}>
        {DISPLAY_MODES.map((option) => (
          <label key={option} className="segmented__option" title={t.mode.descriptions[option]}>
            <input
              type="radio"
              name="display-mode"
              checked={mode === option}
              onChange={() => void updateSetting('displayMode', option)}
            />
            <span>{t.mode.names[option]}</span>
          </label>
        ))}
      </div>
    </div>
  )
}
