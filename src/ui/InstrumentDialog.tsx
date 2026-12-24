import { type FormEvent, useState } from 'react'
import type { ReferencePitch } from '../core/music'
import { DEFAULT_SCALE, SCALES } from '../core/scales'
import type { Instrument } from '../data/db'
import type { NewInstrument } from '../data/repository'
import { useI18n } from '../i18n/context'
import { Dialog } from './Dialog'
import { formatNote } from './format'

interface InstrumentDialogProps {
  /** The instrument to edit; a new one is created without. */
  instrument?: Instrument
  onSave(data: NewInstrument): void
  onClose(): void
}

const REFERENCES: readonly ReferencePitch[] = [440, 432]

export function InstrumentDialog({ instrument, onSave, onClose }: InstrumentDialogProps) {
  const { t } = useI18n()
  const [name, setName] = useState(instrument?.name ?? '')
  const [scaleId, setScaleId] = useState(instrument?.scaleId ?? DEFAULT_SCALE.id)
  const [referencePitch, setReferencePitch] = useState<ReferencePitch>(instrument?.referencePitch ?? 440)

  function submit(event: FormEvent) {
    event.preventDefault()
    if (!name.trim()) return
    onSave({ name, scaleId, referencePitch })
  }

  return (
    <Dialog title={instrument ? t.instrumentForm.editTitle : t.instrumentForm.newTitle} onClose={onClose}>
      <form className="form" onSubmit={submit}>
        <label className="form__field">
          <span className="form__label">{t.instrumentForm.name}</span>
          <input
            className="input"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder={t.instrumentForm.namePlaceholder}
            required
            autoFocus
            maxLength={80}
          />
        </label>

        <label className="form__field">
          <span className="form__label">{t.instrumentForm.scale}</span>
          <select
            className="input"
            value={scaleId}
            onChange={(event) => setScaleId(event.target.value)}
            disabled={instrument !== undefined}
          >
            {SCALES.map((scale) => (
              <option key={scale.id} value={scale.id}>
                {formatNote(scale.name)} — {[scale.ding, ...scale.fields].map(formatNote).join(' ')}
              </option>
            ))}
          </select>
          {instrument && <span className="form__hint">{t.instrumentForm.scaleFixed}</span>}
        </label>

        <fieldset className="form__field">
          <legend className="form__label">{t.instrumentForm.referencePitch}</legend>
          <div className="segmented">
            {REFERENCES.map((reference) => (
              <label key={reference} className="segmented__option">
                <input
                  type="radio"
                  name="reference"
                  checked={referencePitch === reference}
                  onChange={() => setReferencePitch(reference)}
                />
                <span>A4 = {reference} Hz</span>
              </label>
            ))}
          </div>
          {instrument && instrument.referencePitch !== referencePitch && (
            <span className="form__hint">{t.instrumentForm.referenceChanged}</span>
          )}
        </fieldset>

        <div className="dialog__actions">
          <button type="button" className="button" onClick={onClose}>
            {t.cancel}
          </button>
          <button type="submit" className="button button--primary" disabled={!name.trim()}>
            {instrument ? t.instrumentForm.save : t.instrumentForm.create}
          </button>
        </div>
      </form>
    </Dialog>
  )
}
