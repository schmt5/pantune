import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useState } from 'react'
import { findScale } from '../core/scales'
import type { Settings } from '../data/db'
import { latestSession, sessionMeasurements, startSession } from '../data/repository'
import { db, updateSetting } from '../data/store'
import { formatDateTime, formatNote } from './format'
import { measuredFieldCount } from './measurements'
import { MicPanel } from './MicPanel'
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
  const noMatch =
    outcome !== null &&
    outcome.measurement === null &&
    outcome.target.instrumentId === instrumentId &&
    outcome.target.field === selectedField &&
    (latestOfField === undefined || outcome.at > latestOfField.timestamp)

  const instruction = !selectedField
    ? null
    : measuring
      ? 'Measuring… let it ring.'
      : mic.kind === 'on'
        ? `Strike ${formatNote(selectedField)} and let it ring.`
        : 'Turn on the microphone to measure.'

  async function newSession() {
    setStartingSession(true)
    await startSession(db, instrumentId)
    setSelectedField(null)
    setStartingSession(false)
  }

  return (
    <div className="page page--wide">
      <header className="page__header">
        <div>
          <p className="page__eyebrow">
            <a href={routeHref({ page: 'instruments' })}>Instruments</a>
          </p>
          <h1 className="page__title">{instrument.name}</h1>
          <p className="page__subtitle">
            {formatNote(scale.name)} · A4 = {instrument.referencePitch} Hz
          </p>
        </div>
        <div className="page__actions">
          <ModeSwitch mode={settings.displayMode} />
          <a className="button button--quiet" href={routeHref({ page: 'sessions', instrumentId })}>
            Sessions
          </a>
        </div>
      </header>

      <div className="session-bar">
        <p className="session-bar__text">
          {session ? (
            <>
              Session since {formatDateTime(session.startedAt)} · {measurements.length}{' '}
              {measurements.length === 1 ? 'strike' : 'strikes'} · {measuredFieldCount(scale, measurements)} of{' '}
              {scale.fields.length + 1} fields
            </>
          ) : (
            'A new session starts with the first strike.'
          )}
        </p>
        {session && measurements.length > 0 && (
          <button type="button" className="button button--quiet" onClick={newSession} disabled={startingSession}>
            New session
          </button>
        )}
      </div>

      <MicPanel mic={mic} onStart={tuner.start} />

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
        instruction={instruction}
        placeholder={<p className="board__empty">Select the tone field you want to tune.</p>}
      >
        {selectedField && <p className="hint">Mute neighbouring fields for a clean reading.</p>}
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
              {mic.kind === 'on' && (
                <button type="button" className="button" onClick={tuner.stop}>
                  Stop microphone
                </button>
              )}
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
