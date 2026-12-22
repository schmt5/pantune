import type { DisplayMode } from '../core/evaluate'
import { PARTIAL_LABELS } from '../core/music'
import type { Measurement } from '../data/db'
import { formatCents, formatNote, formatTime } from './format'
import { evaluateMeasurement } from './measurements'

interface FieldHistoryProps {
  field: string
  /** Measurements of the field in this session, oldest first. */
  measurements: readonly Measurement[]
  mode: DisplayMode
  shownId: number | null
  onShow(id: number): void
}

/** Every strike of one field in the session, one row per strike, newest on top. */
export function FieldHistory({ field, measurements, mode, shownId, onShow }: FieldHistoryProps) {
  if (measurements.length === 0) return null
  const rows = measurements.map((measurement, index) => ({ measurement, number: index + 1 })).reverse()

  return (
    <section className="history" aria-label={`Strikes on ${formatNote(field)} in this session`}>
      <h3 className="history__title">
        Strikes on {formatNote(field)} <span className="history__count">{measurements.length}</span>
      </h3>
      <ol className="history__list" reversed>
        <li className="history__head" aria-hidden="true">
          <span>#</span>
          <span>Time</span>
          {PARTIAL_LABELS.map((label) => (
            <span key={label}>{label}</span>
          ))}
        </li>
        {rows.map(({ measurement, number }) => {
          const { deviations, statuses } = evaluateMeasurement(measurement, mode)
          const shown = measurement.id === shownId
          return (
            <li key={measurement.id}>
              <button
                type="button"
                className={`history__row${shown ? ' is-shown' : ''}`}
                aria-pressed={shown}
                onClick={() => onShow(measurement.id)}
              >
                <span className="history__number">{number}</span>
                <span className="history__time">{formatTime(measurement.timestamp)}</span>
                {deviations.map((deviation, i) => (
                  <span key={PARTIAL_LABELS[i]} className={`history__cents history__cents--${statuses[i] ?? 'none'}`}>
                    <span className="visually-hidden">{PARTIAL_LABELS[i]} </span>
                    {deviation === null ? '—' : formatCents(deviation)}
                  </span>
                ))}
              </button>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
