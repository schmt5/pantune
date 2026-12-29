import { useI18n } from '../i18n/context'
import { formatNote } from './format'
import type { MicState } from './useTuner'

interface ListenBarProps {
  mic: MicState
  field: string | null
  measuring: boolean
  /** The strike being measured cut off the one before. */
  interrupted: boolean
  onStart(): void
  onStop(): void
}

/**
 * Microphone and what to do next, in one bar at the bottom of the screen where the
 * thumb reaches it.
 */
export function ListenBar({ mic, field, measuring, interrupted, onStart, onStop }: ListenBarProps) {
  const { t } = useI18n()
  const note = field && formatNote(field)

  if (mic.kind === 'error') {
    return (
      <div className="listen-bar listen-bar--error" role="alert">
        <div className="listen-bar__text">
          <span>{t.listen.errors[mic.error]}</span>
          {mic.error === 'denied' && (
            <span className="listen-bar__hint">{t.listen.deniedHint}</span>
          )}
        </div>
        {mic.error !== 'unsupported' && (
          <button type="button" className="button button--primary" onClick={onStart}>
            {mic.error === 'denied' ? t.listen.allow : t.listen.tryAgain}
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
            {t.listen.off}
          </span>
          <span className="listen-bar__hint">{t.listen.offHint}</span>
        </div>
        <button type="button" className="button button--primary listen-bar__toggle" onClick={onStart} disabled={mic.kind === 'starting'}>
          <MicrophoneIcon />
          {mic.kind === 'starting' ? t.listen.starting : t.listen.start}
        </button>
      </div>
    )
  }

  return (
    <div className={`listen-bar listen-bar--on${measuring ? ' is-measuring' : ''}`} role="status">
      <div className="listen-bar__text">
        <span className="listen-bar__state">
          <span className="listen-bar__dot" aria-hidden="true" />
          {note === null ? t.listen.on : measuring ? t.listen.measuring(note) : t.listen.strike(note)}
        </span>
        <span className="listen-bar__hint">
          {measuring
            ? interrupted
              ? t.listen.interruptedHint
              : t.listen.measuringHint
            : note
              ? t.listen.strikeHint
              : t.listen.onHint}
        </span>
      </div>
      <button type="button" className="button button--primary listen-bar__toggle" onClick={onStop}>
        <StopIcon />
        {t.listen.stop}
      </button>
    </div>
  )
}

function MicrophoneIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor" />
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"
      />
    </svg>
  )
}

function StopIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <rect x="5" y="5" width="14" height="14" rx="3.5" fill="currentColor" />
    </svg>
  )
}
