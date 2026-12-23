import { useLiveQuery } from 'dexie-react-hooks'
import { findScale } from '../core/scales'
import { db } from '../data/store'
import { formatNote } from './format'

/** Name, scale and reference pitch of the instrument being tuned, for the app's header. */
export function InstrumentTitle({ instrumentId }: { instrumentId: number }) {
  const instrument = useLiveQuery(() => db.instruments.get(instrumentId), [instrumentId])
  const scale = instrument && findScale(instrument.scaleId)
  if (!instrument || !scale) return null
  return (
    <div className="topbar__title">
      <h1 className="topbar__name">{instrument.name}</h1>
      <p className="topbar__facts">
        {formatNote(scale.name)} · A4 = {instrument.referencePitch} Hz
      </p>
    </div>
  )
}
