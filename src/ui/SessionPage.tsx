import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { findScale } from '../core/scales'
import type { Settings } from '../data/db'
import { sessionMeasurements } from '../data/repository'
import { db } from '../data/store'
import { formatDateTime, formatNote } from './format'
import { measuredFieldCount } from './measurements'
import { ModeSwitch } from './ModeSwitch'
import { NotFound } from './NotFound'
import { routeHref } from './router'
import { SessionBoard } from './SessionBoard'

interface SessionPageProps {
  instrumentId: number
  sessionId: number
  settings: Settings
}

/** A past session, read-only. */
export function SessionPage({ instrumentId, sessionId, settings }: SessionPageProps) {
  const data = useLiveQuery(async () => {
    const [instrument, session] = await Promise.all([db.instruments.get(instrumentId), db.sessions.get(sessionId)])
    if (!instrument || !session || session.instrumentId !== instrumentId) return null
    return { instrument, session, measurements: await sessionMeasurements(db, sessionId) }
  }, [instrumentId, sessionId])
  const [selectedField, setSelectedField] = useState<string | null>(null)

  if (data === undefined) return null
  const scale = data && findScale(data.instrument.scaleId)
  if (!data || !scale) return <NotFound what="session" />
  const { instrument, session, measurements } = data

  return (
    <div className="page page--board">
      <header className="page__header">
        <div className="page__heading">
          <a className="page__back" href={routeHref({ page: 'sessions', instrumentId })}>
            {instrument.name} sessions
          </a>
          <h1 className="page__title">{formatDateTime(session.startedAt)}</h1>
          <p className="page__subtitle">
            {formatNote(scale.name)} · {measurements.length} {measurements.length === 1 ? 'strike' : 'strikes'} ·{' '}
            {measuredFieldCount(scale, measurements)} of {scale.fields.length + 1} fields
            <span className="badge">Read only</span>
          </p>
        </div>
        <ModeSwitch mode={settings.displayMode} />
      </header>

      <SessionBoard
        scale={scale}
        measurements={measurements}
        mode={settings.displayMode}
        developerMode={settings.developerMode}
        selectedField={selectedField}
        onSelectField={setSelectedField}
        placeholder={
          <div className="board__placeholder">
            <p className="board__placeholder-title">Select a tone field</p>
            <p className="board__empty">Tap a field to see its strikes in this session.</p>
          </div>
        }
      />
    </div>
  )
}
