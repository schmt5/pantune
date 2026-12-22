import { useState } from 'react'
import { findScale, SCALES, scaleNotes } from './core/scales'
import { DeveloperDetails, ResultView } from './ui/ResultView'
import { type MicState, useTuner } from './ui/useTuner'

const MIC_MESSAGES: Record<Extract<MicState, { kind: 'error' }>['error'], string> = {
  denied: 'Pantune needs your microphone to measure tones.',
  unavailable: 'No microphone found. Connect one and try again.',
  unsupported: 'This browser cannot record audio here. Open Pantune over HTTPS.',
  failed: 'The microphone could not be started.',
}

export default function App() {
  const tuner = useTuner()
  const [scaleId, setScaleId] = useState(SCALES[0].id)
  const [developerMode, setDeveloperMode] = useState(false)
  const scale = findScale(scaleId) ?? SCALES[0]
  const { mic, note, measurement } = tuner
  const shownMeasurement = measurement && measurement.note === note ? measurement : null

  return (
    <main className="app">
      <header className="app__header">
        <h1>Pantune</h1>
        <label className="toggle">
          <input
            type="checkbox"
            checked={developerMode}
            onChange={(event) => setDeveloperMode(event.target.checked)}
          />
          Developer mode
        </label>
      </header>

      <section className="panel" aria-label="Instrument">
        <div className="field-row">
          <label>
            Scale
            <select
              value={scaleId}
              onChange={(event) => {
                setScaleId(event.target.value)
                tuner.selectNote(null)
              }}
            >
              {SCALES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>
          <fieldset className="segmented">
            <legend>Reference</legend>
            {([440, 432] as const).map((reference) => (
              <label key={reference}>
                <input
                  type="radio"
                  name="reference"
                  checked={tuner.reference === reference}
                  onChange={() => tuner.selectReference(reference)}
                />
                {reference} Hz
              </label>
            ))}
          </fieldset>
        </div>

        <div className="notes" role="group" aria-label="Tone field">
          {scaleNotes(scale).map((n, i) => (
            <button
              key={n}
              type="button"
              className={`note${n === note ? ' note--selected' : ''}`}
              aria-pressed={n === note}
              onClick={() => tuner.selectNote(n)}
            >
              {n}
              {i === 0 && <span className="note__ding">Ding</span>}
            </button>
          ))}
        </div>
      </section>

      <section className="panel" aria-live="polite">
        {mic.kind === 'off' && (
          <div className="mic">
            <p>Pantune listens for strikes once the microphone is on.</p>
            <button type="button" className="primary" onClick={tuner.start}>
              Start listening
            </button>
          </div>
        )}
        {mic.kind === 'starting' && <p className="mic">Starting microphone…</p>}
        {mic.kind === 'error' && (
          <div className="mic">
            <p>{MIC_MESSAGES[mic.error]}</p>
            {mic.error === 'denied' && (
              <p className="hint">If your browser does not ask again, allow the microphone in its site settings.</p>
            )}
            <button type="button" className="primary" onClick={tuner.start}>
              Allow microphone
            </button>
          </div>
        )}

        <p className="state">
          {!note
            ? 'Select a tone field.'
            : tuner.measuring
              ? 'Measuring…'
              : mic.kind === 'on'
                ? `Strike ${note} and let it ring.`
                : `Selected: ${note}`}
        </p>

        {shownMeasurement && !tuner.measuring && <ResultView measurement={shownMeasurement} />}
        {note && <p className="hint">Mute neighbouring fields for a clean reading.</p>}
      </section>

      {developerMode && (
        <section className="panel dev" aria-label="Developer">
          <h2>Developer</h2>
          <div className="dev__actions">
            <button type="button" onClick={tuner.simulate} disabled={!note}>
              Simulate strike
            </button>
            <button type="button" onClick={tuner.playTestTone} disabled={!note || mic.kind !== 'on'}>
              Play test tone
            </button>
          </div>
          {mic.kind === 'on' && (
            <p className="dev__info">
              {mic.sampleRate} Hz · echo cancellation {String(mic.settings.echoCancellation)} · noise
              suppression {String(mic.settings.noiseSuppression)} · auto gain{' '}
              {String(mic.settings.autoGainControl)}
            </p>
          )}
          {shownMeasurement && (
            <>
              <p className="dev__info">Source: {shownMeasurement.source}</p>
              <DeveloperDetails measurement={shownMeasurement} />
            </>
          )}
        </section>
      )}
    </main>
  )
}
