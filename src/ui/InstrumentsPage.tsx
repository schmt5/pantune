import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { findScale } from '../core/scales'
import type { Status } from '../core/status'
import type { Instrument, Settings } from '../data/db'
import {
  createInstrument,
  deleteInstrument,
  latestSession,
  listInstruments,
  sessionMeasurements,
  updateInstrument,
} from '../data/repository'
import { db, requestPersistentStorage } from '../data/store'
import { ConfirmDialog } from './Dialog'
import { formatNote, formatShortDateTime } from './format'
import { InstallHint } from './InstallHint'
import { InstrumentDialog } from './InstrumentDialog'
import { evaluateMeasurement, latestByField } from './measurements'
import { MiniHandpan } from './MiniHandpan'
import { navigate, routeHref } from './router'

type Editing = { kind: 'new' } | { kind: 'edit'; instrument: Instrument } | { kind: 'delete'; instrument: Instrument }

export function InstrumentsPage({ settings }: { settings: Settings }) {
  const instruments = useLiveQuery(async () => {
    const all = await listInstruments(db)
    return Promise.all(
      all.map(async (instrument) => {
        const lastSession = await latestSession(db, instrument.id)
        const measurements = lastSession ? await sessionMeasurements(db, lastSession.id) : []
        return { instrument, lastSession, measurements }
      }),
    )
  }, [])
  const [editing, setEditing] = useState<Editing | null>(null)

  async function create(data: Parameters<typeof createInstrument>[1]) {
    const id = await createInstrument(db, data)
    setEditing(null)
    void requestPersistentStorage()
    navigate({ page: 'tune', instrumentId: id })
  }

  if (instruments === undefined) return null

  return (
    <div className="page">
      <header className="page__header">
        <div>
          <h1 className="page__title">Instruments</h1>
          <p className="page__subtitle">Pick the handpan you are tuning.</p>
        </div>
        {instruments.length > 0 && (
          <button type="button" className="button button--primary" onClick={() => setEditing({ kind: 'new' })}>
            New instrument
          </button>
        )}
      </header>

      {!settings.installHintDismissed && <InstallHint />}

      {instruments.length === 0 ? (
        <div className="empty">
          <p className="empty__title">No instruments yet</p>
          <p className="empty__text">
            Add the handpan you are about to tune. Pantune keeps its strikes and tuning sessions on this device.
          </p>
          <button type="button" className="button button--primary" onClick={() => setEditing({ kind: 'new' })}>
            Add instrument
          </button>
        </div>
      ) : (
        <ul className="cards">
          {instruments.map(({ instrument, lastSession, measurements }) => {
            const scale = findScale(instrument.scaleId)
            const statuses = new Map<string, Status | null>()
            for (const [field, measurement] of latestByField(measurements)) {
              statuses.set(field, evaluateMeasurement(measurement, settings.displayMode).status)
            }
            return (
              <li key={instrument.id} className="card">
                <a
                  className="card__link card__link--with-picture"
                  href={routeHref({ page: 'tune', instrumentId: instrument.id })}
                >
                  {scale && <MiniHandpan ding={scale.ding} fields={scale.fields} statuses={statuses} />}
                  <span className="card__title">{instrument.name}</span>
                  <span className="card__meta">
                    {scale ? formatNote(scale.name) : instrument.scaleId} · A4 = {instrument.referencePitch} Hz
                  </span>
                  <span className="card__meta card__meta--quiet">
                    {lastSession ? `Last session ${formatShortDateTime(lastSession.startedAt)}` : 'Not tuned yet'}
                  </span>
                </a>
                <div className="card__actions">
                  <button
                    type="button"
                    className="button button--quiet"
                    onClick={() => setEditing({ kind: 'edit', instrument })}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="button button--quiet"
                    onClick={() => setEditing({ kind: 'delete', instrument })}
                  >
                    Delete
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      {editing?.kind === 'new' && <InstrumentDialog onSave={create} onClose={() => setEditing(null)} />}
      {editing?.kind === 'edit' && (
        <InstrumentDialog
          instrument={editing.instrument}
          onSave={async ({ name, referencePitch }) => {
            await updateInstrument(db, editing.instrument.id, { name, referencePitch })
            setEditing(null)
          }}
          onClose={() => setEditing(null)}
        />
      )}
      {editing?.kind === 'delete' && (
        <ConfirmDialog
          title={`Delete ${editing.instrument.name}?`}
          message={<p>All tuning sessions and strikes of this instrument will be deleted. This cannot be undone.</p>}
          confirmLabel="Delete instrument"
          onConfirm={async () => {
            await deleteInstrument(db, editing.instrument.id)
            setEditing(null)
          }}
          onCancel={() => setEditing(null)}
        />
      )}
    </div>
  )
}
