import { useEffect, useRef } from 'react'
import { STATUS_THRESHOLDS } from '../core/config'
import type { DisplayMode, Evaluation } from '../core/evaluate'
import { PARTIAL_LABELS } from '../core/music'
import type { Measurement } from '../data/db'
import { ChangeText } from './ChangeText'
import { formatCents, formatNote, formatTime } from './format'
import { evaluateMeasurement, strikeChanges } from './measurements'

/** Room for this many strikes from the start, so that the first ones do not stretch over the full width. */
const MIN_SLOTS = 5
/** Every curve covers at least this many cents from bottom to top. */
const MIN_SPAN = 20
/** Part of a curve's height kept free at the top and the bottom for the numbers at the points, in percent. */
const MARGIN = 22

interface FieldHistoryProps {
  field: string
  /** Measurements of the field in this session, oldest first; at least one. */
  measurements: readonly Measurement[]
  mode: DisplayMode
  shown: Measurement
  onShow(id: number): void
  onShowLatest(): void
}

/**
 * How the strikes on one field moved its partials: one curve per partial, a cent equally high
 * in all of them and the strikes lined up, so that the effect of a strike on F1, F2 and F3 can
 * be read from top to bottom. The numbers on the left belong to the picked strike.
 */
export function FieldHistory({ field, measurements, mode, shown, onShow, onShowLatest }: FieldHistoryProps) {
  const scroller = useRef<HTMLDivElement>(null)
  const count = measurements.length
  const slots = Math.max(count, MIN_SLOTS)
  const shownIndex = measurements.indexOf(shown)
  const evaluations = measurements.map((measurement) => evaluateMeasurement(measurement, mode))
  const { deviations, statuses } = evaluations[shownIndex]
  const changes = strikeChanges(measurements[shownIndex - 1], shown, mode)
  const extents = PARTIAL_LABELS.map((_, i) =>
    extentOf(evaluations.map((evaluation) => evaluation.deviations[i]), STATUS_THRESHOLDS[i].good),
  )
  const span = Math.max(MIN_SPAN, ...extents.map(({ low, high }) => high - low))

  // Keeps the shown strike in view when there are more than fit next to each other.
  useEffect(() => {
    const view = scroller.current
    const column = view?.querySelector('.is-shown')?.closest('li')
    if (!view || !column) return
    const reveal = () => {
      const left = column.offsetLeft
      const right = left + column.offsetWidth
      if (left < view.scrollLeft) view.scrollLeft = left
      else if (right > view.scrollLeft + view.clientWidth) view.scrollLeft = right - view.clientWidth
    }
    // Reports once right away and then whenever the width changes, e.g. when a phone is turned.
    const observer = new ResizeObserver(reveal)
    observer.observe(view)
    return () => observer.disconnect()
  }, [field, shownIndex, count])

  return (
    <section className="history" aria-label={`Strikes on ${formatNote(field)} in this session`}>
      <p className="history__shown">
        <span>
          <strong>
            Strike {shownIndex + 1} of {count}
          </strong>{' '}
          · {formatTime(shown.timestamp)}
        </span>
        {shownIndex < count - 1 && (
          <button type="button" className="link-button" onClick={onShowLatest}>
            Show latest
          </button>
        )}
        <span className="history__key">
          {count === 1 ? 'The curves start with the second strike.' : 'Up is sharp, down is flat, green zone: in tune.'}
        </span>
      </p>

      <div className="history__body">
        <dl className="history__values">
          {PARTIAL_LABELS.map((label, i) => (
            <div key={label} className="history__value">
              <dt>{label}</dt>
              <dd className={`history__cents history__tone--${statuses[i] ?? 'none'}`}>
                {deviations[i] === null ? '—' : formatCents(deviations[i])}
              </dd>
              {changes[i] && (
                <dd>
                  <ChangeText change={changes[i]} />
                </dd>
              )}
            </div>
          ))}
        </dl>

        <div className="history__scroller" ref={scroller}>
          <div className="history__plot" style={{ minWidth: `${slots * 2.9}rem` }}>
            {PARTIAL_LABELS.map((label, i) => (
              <Curve
                key={label}
                values={evaluations.map((evaluation) => evaluation.deviations[i])}
                statuses={evaluations.map((evaluation) => evaluation.statuses[i])}
                tolerance={STATUS_THRESHOLDS[i].good}
                center={(extents[i].low + extents[i].high) / 2}
                span={span}
                slots={slots}
              />
            ))}
            <ol className="history__strikes">
              {measurements.map((measurement, i) => (
                <li key={measurement.id} style={{ left: `${(i / slots) * 100}%`, width: `${100 / slots}%` }}>
                  <button
                    type="button"
                    className={`history__strike${i === shownIndex ? ' is-shown' : ''}`}
                    aria-pressed={i === shownIndex}
                    aria-label={strikeText(i + 1, measurement, evaluations[i])}
                    onClick={() => onShow(measurement.id)}
                  >
                    {i + 1}
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  )
}

/** Lowest and highest value of a curve in cents; the in-tune zone is always part of it. */
function extentOf(values: readonly (number | null)[], tolerance: number) {
  const found = values.filter((value) => value !== null)
  return { low: Math.min(-tolerance, ...found), high: Math.max(tolerance, ...found) }
}

function strikeText(number: number, measurement: Measurement, { deviations }: Evaluation): string {
  const values = PARTIAL_LABELS.map(
    (label, i) => `${label} ${deviations[i] === null ? 'not found' : formatCents(deviations[i])}`,
  )
  return `Strike ${number}, ${formatTime(measurement.timestamp)}: ${values.join(', ')}`
}

interface CurveProps {
  /** Deviation per strike in cents; null where the partial was not found. */
  values: readonly (number | null)[]
  statuses: readonly Evaluation['status'][]
  tolerance: number
  /** Value in the middle of the curve's height, and how many cents that height covers. */
  center: number
  span: number
  slots: number
}

function Curve({ values, statuses, tolerance, center, span, slots }: CurveProps) {
  const y = (value: number) => 50 - ((value - center) / span) * (100 - 2 * MARGIN)
  // A strike without this partial leaves a gap in the line.
  const line = values
    .map((value, i) => (value === null ? '' : `${i > 0 && values[i - 1] !== null ? 'L' : 'M'}${i + 0.5} ${y(value)}`))
    .join(' ')

  return (
    <div className="history__curve" aria-hidden="true">
      <svg viewBox={`0 0 ${slots} 100`} preserveAspectRatio="none">
        <rect className="history__zone" y={y(tolerance)} width={slots} height={y(-tolerance) - y(tolerance)} />
        <line className="history__target" x2={slots} y1={y(0)} y2={y(0)} vectorEffect="non-scaling-stroke" />
        <path className="history__line" d={line} vectorEffect="non-scaling-stroke" />
      </svg>
      {values.map((value, i) => (
        <span
          // Strikes are only ever added at the end.
          key={i}
          className={`history__point history__tone--${statuses[i] ?? 'none'}${
            labelBelow(values, i) ? ' history__point--below' : ''
          }`}
          style={{ left: `${((i + 0.5) / slots) * 100}%`, top: `${y(value ?? 0)}%` }}
        >
          {value === null ? '—' : formatCents(value)}
        </span>
      ))}
    </div>
  )
}

/** Puts the number on the side of the point that the line does not run through. */
function labelBelow(values: readonly (number | null)[], i: number): boolean {
  const value = values[i]
  if (value === null) return false
  const neighbours = [values[i - 1], values[i + 1]].filter((v): v is number => typeof v === 'number')
  if (neighbours.length === 0) return value < 0
  return neighbours.reduce((sum, v) => sum + v, 0) / neighbours.length > value
}
