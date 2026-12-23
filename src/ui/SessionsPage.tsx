import { useLiveQuery } from 'dexie-react-hooks'
import { findScale } from '../core/scales'
import type { Status } from '../core/status'
import type { Settings } from '../data/db'
import { listSessions, sessionMeasurements } from '../data/repository'
import { db } from '../data/store'
import { formatDateTime } from './format'
import { evaluateMeasurement, latestByField, measuredFieldCount } from './measurements'
import { MiniHandpan } from './MiniHandpan'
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
        <div className="page__heading">
          <a className="page__back" href={routeHref({ page: 'tune', instrumentId })}>
            {instrument.name}
          </a>
          <h1 className="page__title">Sessions</h1>
          <p className="page__subtitle">Earlier sessions can be looked at, but not changed.</p>
        </div>
        <ModeSwitch mode={settings.displayMode} />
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
            const statuses = new Map<string, Status | null>()
            for (const [field, measurement] of latestByField(measurements)) {
              statuses.set(field, evaluateMeasurement(measurement, settings.displayMode).status)
            }
            const isCurrent = index === 0
            return (
              <li key={session.id} className="card">
                <a
                  className="card__link card__link--with-picture"
                  href={routeHref(
                    isCurrent ? { page: 'tune', instrumentId } : { page: 'session', instrumentId, sessionId: session.id },
                  )}
                >
                  <MiniHandpan ding={scale.ding} fields={scale.fields} statuses={statuses} />
                  <span className="card__title">
                    {formatDateTime(session.startedAt)}
                    {isCurrent && <span className="badge">Current</span>}
                  </span>
                  <span className="card__meta">
                    {measurements.length} {measurements.length === 1 ? 'strike' : 'strikes'} ·{' '}
                    {measuredFieldCount(scale, measurements)} of {scale.fields.length + 1} fields measured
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
