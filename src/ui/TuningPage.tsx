import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useState } from 'react'
import { findScale } from '../core/scales'
import type { Settings } from '../data/db'
import { latestSession, sessionMeasurements, startSession } from '../data/repository'
import { db, updateSetting } from '../data/store'
import { formatNote, formatShortDateTime } from './format'
import { ListenBar } from './ListenBar'
import { measuredFieldCount } from './measurements'
import { ModeSwitch } from './ModeSwitch'
import { NotFound } from './NotFound'
import { routeHref } from './router'
import { SessionBoard } from './SessionBoard'
import type { Tuner } from './useTuner'

interface TuningPageProps {
  instrumentId: number
  tuner: Tuner
  settings: Settings
}

/** Live tuning of one instrument; strikes go to its latest session. */
export function TuningPage({ instrumentId, tuner, settings }: TuningPageProps) {
  const instrument = useLiveQuery(async () => (await db.instruments.get(instrumentId)) ?? null, [instrumentId])
  const session = useLiveQuery(async () => (await latestSession(db, instrumentId)) ?? null, [instrumentId])
  const measurements = useLiveQuery(
    () => (session ? sessionMeasurements(db, session.id) : []),
    [session?.id],
  )
  const [selectedField, setSelectedField] = useState<string | null>(null)
  const [startingSession, setStartingSession] = useState(false)

  const { setTarget } = tuner
  const referencePitch = instrument?.referencePitch
  useEffect(() => {
    setTarget(
      selectedField && referencePitch ? { instrumentId, field: selectedField, referencePitch } : null,
    )
  }, [setTarget, instrumentId, selectedField, referencePitch])
  useEffect(() => () => setTarget(null), [setTarget])

  useEffect(() => {
    if (instrument) void updateSetting('lastInstrumentId', instrument.id)
  }, [instrument])

  if (instrument === undefined || session === undefined || measurements === undefined) return null
  const scale = instrument && findScale(instrument.scaleId)
  if (!instrument || !scale) return <NotFound />

  const { mic, measuring, outcome } = tuner
  const latestOfField = measurements.filter((m) => m.field === selectedField).at(-1)
  const fieldOutcome =
    outcome?.target.instrumentId === instrumentId && outcome.target.field === selectedField ? outcome : null
  const noMatch =
    fieldOutcome !== null &&
    fieldOutcome.measurement === null &&
    (latestOfField === undefined || fieldOutcome.at > latestOfField.timestamp)

  async function newSession() {
    setStartingSession(true)
    await startSession(db, instrumentId)
    setSelectedField(null)
    setStartingSession(false)
  }

  return (
    <div className="page page--board page--with-bar">
      <header className="page__header">
        <div className="page__heading">
          <a className="page__back" href={routeHref({ page: 'instruments' })}>
            Instruments
          </a>
          <h1 className="page__title">{instrument.name}</h1>
          <p className="page__subtitle">
            {formatNote(scale.name)} · A4 = {instrument.referencePitch} Hz
          </p>
        </div>
        <ModeSwitch mode={settings.displayMode} />
      </header>

      <div className="session-bar">
        <p className="session-bar__text">
          {session ? (
            <>
              <span className="session-bar__label">Session</span> {formatShortDateTime(session.startedAt)} ·{' '}
              {measurements.length} {measurements.length === 1 ? 'strike' : 'strikes'} ·{' '}
              {measuredFieldCount(scale, measurements)}/{scale.fields.length + 1} fields
            </>
          ) : (
            'A new session starts with the first strike.'
          )}
        </p>
        <div className="session-bar__actions">
          {session && measurements.length > 0 && (
            <button type="button" className="link-button" onClick={newSession} disabled={startingSession}>
              New session
            </button>
          )}
          <a className="link-button" href={routeHref({ page: 'sessions', instrumentId })}>
            All sessions
          </a>
        </div>
      </div>

      <SessionBoard
        scale={scale}
        measurements={measurements}
        mode={settings.displayMode}
        developerMode={settings.developerMode}
        selectedField={selectedField}
        onSelectField={setSelectedField}
        strikeKey={outcome?.id ?? 0}
        measuring={measuring}
        noMatch={noMatch}
        placeholder={
          <div className="board__placeholder">
            <p className="board__placeholder-title">Select a tone field</p>
            <p className="board__empty">Tap the field you want to tune, start listening, then strike it and let it ring.</p>
          </div>
        }
        controls={
          <ListenBar
            mic={mic}
            field={selectedField}
            measuring={measuring}
            again={fieldOutcome !== null}
            onStart={tuner.start}
            onStop={tuner.stop}
          />
        }
      >
        {settings.developerMode && (
          <section className="dev" aria-label="Developer">
            <h3 className="dev__title">Developer</h3>
            <div className="dev__actions">
              <button type="button" className="button" onClick={tuner.simulate} disabled={!selectedField || measuring}>
                Simulate strike
              </button>
              <button
                type="button"
                className="button"
                onClick={tuner.playTestTone}
                disabled={!selectedField || mic.kind !== 'on'}
              >
                Play test tone
              </button>
            </div>
            {mic.kind === 'on' && (
              <p className="dev__info">
                {mic.sampleRate} Hz · echo cancellation {String(mic.settings.echoCancellation)} · noise suppression{' '}
                {String(mic.settings.noiseSuppression)} · auto gain {String(mic.settings.autoGainControl)}
              </p>
            )}
          </section>
        )}
      </SessionBoard>
    </div>
  )
}
