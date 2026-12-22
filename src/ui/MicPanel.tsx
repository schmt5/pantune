import type { MicrophoneErrorKind } from '../audio/microphone'
import type { MicState } from './useTuner'

const MESSAGES: Record<MicrophoneErrorKind, string> = {
  denied: 'Pantune needs your microphone to measure tones.',
  unavailable: 'No microphone found. Connect one and try again.',
  unsupported: 'This browser cannot record audio here. Open Pantune over HTTPS.',
  failed: 'The microphone could not be started.',
}

/** Asks to turn the microphone on, or explains why it is not on. Hidden while it is on. */
export function MicPanel({ mic, onStart }: { mic: MicState; onStart(): void }) {
  if (mic.kind === 'on') return null

  if (mic.kind === 'error') {
    return (
      <div className="notice notice--warning" role="alert">
        <div className="notice__text">
          <p>{MESSAGES[mic.error]}</p>
          {mic.error === 'denied' && (
            <p className="hint">If your browser does not ask again, allow the microphone in its site settings.</p>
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

  return (
    <div className="notice">
      <p className="notice__text">Turn on the microphone, then strike the selected field. Pantune detects every strike by itself.</p>
      <button type="button" className="button button--primary" onClick={onStart} disabled={mic.kind === 'starting'}>
        {mic.kind === 'starting' ? 'Starting…' : 'Start listening'}
      </button>
    </div>
  )
}
