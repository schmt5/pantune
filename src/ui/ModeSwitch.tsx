import { useId } from 'react'
import { DISPLAY_MODES, type DisplayMode } from '../core/evaluate'
import { updateSetting } from '../data/store'
import { MODE_DESCRIPTIONS, MODE_LABELS } from './format'

/** Switches between the two ways of comparing partials; the choice is remembered. */
export function ModeSwitch({ mode }: { mode: DisplayMode }) {
  const labelId = useId()
  return (
    <div className="mode-switch">
      <span className="mode-switch__label" id={labelId}>
        Compare with
      </span>
      <div className="segmented segmented--compact" role="radiogroup" aria-labelledby={labelId}>
        {DISPLAY_MODES.map((option) => (
          <label key={option} className="segmented__option" title={MODE_DESCRIPTIONS[option]}>
            <input
              type="radio"
              name="display-mode"
              checked={mode === option}
              onChange={() => void updateSetting('displayMode', option)}
            />
            <span>{MODE_LABELS[option]}</span>
          </label>
        ))}
      </div>
    </div>
  )
}
