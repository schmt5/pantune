import type { MicrophoneErrorKind } from '../audio/microphone'
import { formatNote } from './format'
import type { MicState } from './useTuner'

const ERRORS: Record<MicrophoneErrorKind, string> = {
  denied: 'Pantune needs your microphone to measure tones.',
  unavailable: 'No microphone found. Connect one and try again.',
  unsupported: 'This browser cannot record audio here. Open Pantune over HTTPS.',
  failed: 'The microphone could not be started.',
}

interface ListenBarProps {
  mic: MicState
  field: string | null
  measuring: boolean
  /** The selected field was just struck, so the next click listens for another strike. */
  again: boolean
  onStart(): void
  onStop(): void
}

/**
 * Microphone and what to do next, in one bar at the bottom of the screen where the
 * thumb reaches it.
 */
export function ListenBar({ mic, field, measuring, again, onStart, onStop }: ListenBarProps) {
  const note = field && formatNote(field)

  if (mic.kind === 'error') {
    return (
      <div className="listen-bar listen-bar--error" role="alert">
        <div className="listen-bar__text">
          <span>{ERRORS[mic.error]}</span>
          {mic.error === 'denied' && (
            <span className="listen-bar__hint">If the browser does not ask again, allow the microphone in its site settings.</span>
          )}
        </div>
        {mic.error !== 'unsupported' && (
          <button type="button" className="button button--primary" onClick={onStart}>
            {mic.error === 'denied' ? 'Allow microphone' : 'Try again'}
          </button>
        )}
      </div>
    )
  }

  if (mic.kind !== 'on') {
    return (
      <div className="listen-bar">
        <div className="listen-bar__text">
          <span className="listen-bar__state">
            <span className="listen-bar__dot" aria-hidden="true" />
            Not listening
          </span>
          <span className="listen-bar__hint">One strike at a time.</span>
        </div>
        <button type="button" className="button button--primary" onClick={onStart} disabled={mic.kind === 'starting'}>
          {mic.kind === 'starting' ? 'Starting…' : again ? 'Listen again' : 'Start listening'}
        </button>
      </div>
    )
  }

  return (
    <div className={`listen-bar listen-bar--on${measuring ? ' is-measuring' : ''}`} role="status">
      <div className="listen-bar__text">
        <span className="listen-bar__state">
          <span className="listen-bar__dot" aria-hidden="true" />
          {measuring ? `Measuring ${note}…` : note ? `Strike ${note} and let it ring` : 'Listening'}
        </span>
        <span className="listen-bar__hint">
          {measuring ? 'Keep quiet until the result appears.' : note ? 'Mute neighbouring fields for a clean reading.' : 'Select the field you want to tune.'}
        </span>
      </div>
      <button type="button" className="button button--quiet" onClick={onStop}>
        Stop
      </button>
    </div>
  )
}
