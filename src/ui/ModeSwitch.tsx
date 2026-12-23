import { useId } from 'react'
import { DISPLAY_MODES, type DisplayMode } from '../core/evaluate'
import { updateSetting } from '../data/store'
import { MODE_DESCRIPTIONS, MODE_LABELS } from './format'
import { Segmented } from './Segmented'

/** Switches between the two ways of comparing partials; the choice is remembered. */
export function ModeSwitch({ mode }: { mode: DisplayMode }) {
  const labelId = useId()
  return (
    <div className="mode-switch">
      <span className="mode-switch__label" id={labelId}>
        Compare with
      </span>
      <Segmented
        options={DISPLAY_MODES}
        labels={MODE_LABELS}
        titles={MODE_DESCRIPTIONS}
        value={mode}
        onChange={(next) => void updateSetting('displayMode', next)}
        labelledBy={labelId}
      />
    </div>
  )
}
