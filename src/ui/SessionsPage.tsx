import { useLiveQuery } from 'dexie-react-hooks'
import { findScale, scaleNotes } from '../core/scales'
import type { Settings } from '../data/db'
import { listSessions, sessionMeasurements } from '../data/repository'
import { db } from '../data/store'
import { fieldStatusText, formatDateTime, formatNote } from './format'
import { evaluateMeasurement, latestByField, measuredFieldCount } from './measurements'
import { ModeSwitch } from './ModeSwitch'
import { NotFound } from './NotFound'
import { routeHref } from './router'

/** Past tuning sessions of one instrument, newest first. */
export function SessionsPage({ instrumentId, settings }: { instrumentId: number; settings: Settings }) {
  const instrument = useLiveQuery(async () => (await db.instruments.get(instrumentId)) ?? null, [instrumentId])
  const sessions = useLiveQuery(async () => {
    const all = await listSessions(db, instrumentId)
    return Promise.all(all.map(async (session) => ({ session, measurements: await sessionMeasurements(db, session.id) })))
  }, [instrumentId])

  if (instrument === undefined || sessions === undefined) return null
  const scale = instrument && findScale(instrument.scaleId)
  if (!instrument || !scale) return <NotFound />

  return (
    <div className="page">
      <header className="page__header">
        <div>
          <p className="page__eyebrow">
            <a href={routeHref({ page: 'tune', instrumentId })}>{instrument.name}</a>
          </p>
          <h1 className="page__title">Sessions</h1>
          <p className="page__subtitle">Earlier sessions can be looked at, but not changed.</p>
        </div>
        <div className="page__actions">
          <ModeSwitch mode={settings.displayMode} />
        </div>
      </header>

      {sessions.length === 0 ? (
        <div className="empty">
          <p className="empty__title">No sessions yet</p>
          <p className="empty__text">A session starts with the first strike on this instrument.</p>
          <a className="button button--primary" href={routeHref({ page: 'tune', instrumentId })}>
            Start tuning
          </a>
        </div>
      ) : (
        <ul className="cards">
          {sessions.map(({ session, measurements }, index) => {
            const latest = latestByField(measurements)
            const isCurrent = index === 0
            return (
              <li key={session.id} className="card">
                <a
                  className="card__link"
                  href={routeHref(
                    isCurrent ? { page: 'tune', instrumentId } : { page: 'session', instrumentId, sessionId: session.id },
                  )}
                >
                  <span className="card__title">
                    {formatDateTime(session.startedAt)}
                    {isCurrent && <span className="badge">Current</span>}
                  </span>
                  <span className="card__meta">
                    {measurements.length} {measurements.length === 1 ? 'strike' : 'strikes'} ·{' '}
                    {measuredFieldCount(scale, measurements)} of {scale.fields.length + 1} fields
                  </span>
                  <span className="dots" aria-label="Latest status of every field">
                    {scaleNotes(scale).map((note) => {
                      const measurement = latest.get(note)
                      const status = measurement ? evaluateMeasurement(measurement, settings.displayMode).status : null
                      return (
                        <span
                          key={note}
                          className={`dot dot--${status ?? 'none'}`}
                          title={`${formatNote(note)}: ${fieldStatusText(status)}`}
                          aria-label={`${formatNote(note)}: ${fieldStatusText(status)}`}
                          role="img"
                        />
                      )
                    })}
                  </span>
                </a>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
