import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useState } from 'react'
import { findScale } from '../core/scales'
import type { Status } from '../core/status'
import type { Instrument, Settings } from '../data/db'
import {
  deleteInstrument,
  isUnusedStarter,
  latestSession,
  listInstruments,
  openStarterInstrument,
  sessionMeasurements,
  updateInstrument,
} from '../data/repository'
import { db } from '../data/store'
import { useI18n } from '../i18n/context'
import { ConfirmDialog } from './Dialog'
import { formatNote } from './format'
import { InstallHint } from './InstallHint'
import { InstrumentDialog } from './InstrumentDialog'
import { evaluateMeasurement, latestByField } from './measurements'
import { MiniHandpan } from './MiniHandpan'
import { navigate, routeHref } from './router'

type Editing = { kind: 'edit'; instrument: Instrument } | { kind: 'delete'; instrument: Instrument }

/** The user's instruments. Without any, the starter instrument opens instead, ready to be tuned. */
export function InstrumentsPage({ settings }: { settings: Settings }) {
  const { t, formatShortDateTime } = useI18n()
  const instruments = useLiveQuery(async () => {
    const all = await listInstruments(db)
    const withSessions = await Promise.all(
      all.map(async (instrument) => {
        const lastSession = await latestSession(db, instrument.id)
        const measurements = lastSession ? await sessionMeasurements(db, lastSession.id) : []
        return { instrument, lastSession, measurements }
      }),
    )
    return withSessions.filter(({ instrument, lastSession }) => !isUnusedStarter(instrument, lastSession))
  }, [])
  const [editing, setEditing] = useState<Editing | null>(null)

  const isEmpty = instruments?.length === 0
  useEffect(() => {
    if (!isEmpty) return
    let active = true
    void openStarterInstrument(db).then((instrumentId) => {
      if (active) navigate({ page: 'tune', instrumentId }, { replace: true })
    })
    return () => {
      active = false
    }
  }, [isEmpty])

  if (instruments === undefined || isEmpty) return null

  return (
    <div className="page">
      <header className="page__header">
        <div>
          <h1 className="page__title">{t.instruments.title}</h1>
          <p className="page__subtitle">{t.instruments.subtitle}</p>
        </div>
      </header>

      {!settings.installHintDismissed && <InstallHint />}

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
                  {lastSession
                    ? t.instruments.lastSession(formatShortDateTime(lastSession.startedAt))
                    : t.instruments.notTuned}
                </span>
              </a>
              <div className="card__actions">
                <button
                  type="button"
                  className="button button--quiet"
                  onClick={() => setEditing({ kind: 'edit', instrument })}
                >
                  {t.instruments.edit}
                </button>
                <button
                  type="button"
                  className="button button--quiet"
                  onClick={() => setEditing({ kind: 'delete', instrument })}
                >
                  {t.instruments.delete}
                </button>
              </div>
            </li>
          )
        })}
      </ul>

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
          title={t.instruments.deleteTitle(editing.instrument.name)}
          message={<p>{t.instruments.deleteText}</p>}
          confirmLabel={t.instruments.deleteConfirm}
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
