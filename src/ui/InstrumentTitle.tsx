import { useLiveQuery } from 'dexie-react-hooks'
import type { ReferencePitch } from '../core/music'
import { findScale, type Scale } from '../core/scales'
import { db } from '../data/store'
import { formatNote } from './format'

/** Name, scale and reference pitch of the instrument being tuned, for the app's header. */
export function InstrumentTitle({ instrumentId }: { instrumentId: number }) {
  const instrument = useLiveQuery(() => db.instruments.get(instrumentId), [instrumentId])
  const scale = instrument && findScale(instrument.scaleId)
  if (!instrument || !scale) return null
  return <TopbarTitle name={instrument.name} scale={scale} referencePitch={instrument.referencePitch} />
}

interface TopbarTitleProps {
  name: string
  scale: Scale
  referencePitch: ReferencePitch
}

export function TopbarTitle({ name, scale, referencePitch }: TopbarTitleProps) {
  return (
    <div className="topbar__title">
      <p className="topbar__name">{name}</p>
      <p className="topbar__facts">
        {formatNote(scale.name)} · A4 = {referencePitch} Hz
      </p>
    </div>
  )
}
