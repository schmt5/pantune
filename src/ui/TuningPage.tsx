import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useState } from 'react'
import { findScale } from '../core/scales'
import type { Settings } from '../data/db'
import { isUnusedStarter, latestSession, sessionMeasurements, startSession } from '../data/repository'
import { db, updateSetting } from '../data/store'
import { useI18n } from '../i18n/context'
import { Intro } from './Intro'
import { ListenBar } from './ListenBar'
import { measuredFieldCount } from './measurements'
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
  const { t, formatSessionName } = useI18n()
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

  const { mic, measuring, interrupted, outcome } = tuner
  const showIntro = isUnusedStarter(instrument, session) && selectedField === null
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
    <div className="page page--board page--tuning page--with-bar">
      {/* The intro shows the same heading. */}
      {!showIntro && <h1 className="visually-hidden">{t.intro.title}</h1>}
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
        intro={showIntro ? <Intro /> : undefined}
        placeholder={
          <div className="board__placeholder">
            <p className="board__placeholder-title">{t.selectField}</p>
            <p className="board__empty">{showIntro ? t.intro.values : t.tuning.pickField}</p>
          </div>
        }
        controls={
          <ListenBar
            mic={mic}
            field={selectedField}
            measuring={measuring}
            interrupted={interrupted}
            onStart={tuner.start}
            onStop={tuner.stop}
          />
        }
      >
        {settings.developerMode && (
          <section className="dev" aria-label={t.developer.title}>
            <h3 className="dev__title">{t.developer.title}</h3>
            <div className="dev__actions">
              <button type="button" className="button" onClick={tuner.simulate} disabled={!selectedField || measuring}>
                {t.developer.simulate}
              </button>
              <button
                type="button"
                className="button"
                onClick={tuner.playTestTone}
                disabled={!selectedField || mic.kind !== 'on'}
              >
                {t.developer.playTone}
              </button>
            </div>
            {mic.kind === 'on' && (
              <p className="dev__info">
                {mic.sampleRate} Hz · {t.developer.echoCancellation} {String(mic.settings.echoCancellation)} ·{' '}
                {t.developer.noiseSuppression} {String(mic.settings.noiseSuppression)} · {t.developer.autoGain}{' '}
                {String(mic.settings.autoGainControl)}
              </p>
            )}
          </section>
        )}
      </SessionBoard>

      <section className="session-bar" aria-label={t.tuning.session}>
        <div className="session-bar__text">
          <p className="session-bar__name">{session ? formatSessionName(session.startedAt) : t.tuning.noSession}</p>
          <p className="session-bar__state">
            {session
              ? `${t.fieldsMeasured(measuredFieldCount(scale, measurements), scale.fields.length + 1)} · ${t.tuning.savedHere}`
              : t.tuning.startsWithStrike}
          </p>
        </div>
        {session && (
          <div className="session-bar__actions">
            <a className="link-button" href={routeHref({ page: 'sessions', instrumentId })}>
              {t.tuning.pastSessions}
            </a>
            {measurements.length > 0 && (
              <button type="button" className="button" onClick={newSession} disabled={startingSession}>
                {t.tuning.newSession}
              </button>
            )}
          </div>
        )}
      </section>
    </div>
  )
}
