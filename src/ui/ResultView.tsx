import type { DisplayMode } from '../core/evaluate'
import { PARTIAL_LABELS } from '../core/music'
import type { Measurement } from '../data/db'
import { ChangeText } from './ChangeText'
import { formatCents, MODE_DESCRIPTIONS, statusLabel } from './format'
import { evaluateMeasurement, measurementTargets, strikeChanges } from './measurements'

export function NoMatchView({ field }: { field: string }) {
  return (
    <div className="result result--empty" role="status">
      <p className="result__message">No matching tone detected.</p>
      <p className="hint">Make sure you struck {field} and let it ring.</p>
    </div>
  )
}

interface ResultViewProps {
  measurement: Measurement
  /** The strike before on the same field, to show what changed. */
  previous: Measurement | undefined
  mode: DisplayMode
}

/** Deviation of each partial in cents, with its status and how it moved since the strike before. */
export function ResultView({ measurement, previous, mode }: ResultViewProps) {
  const { deviations, statuses } = evaluateMeasurement(measurement, mode)
  const changes = strikeChanges(previous, measurement, mode)

  return (
    <table className="result">
      <caption className="visually-hidden">Deviation of each partial: {MODE_DESCRIPTIONS[mode]}</caption>
      <thead>
        <tr>
          <th scope="col">
            <span className="visually-hidden">Partial</span>
          </th>
          <th scope="col">Cents</th>
          <th scope="col">
            <span className="visually-hidden">Status</span>
          </th>
          <th scope="col">Since last strike</th>
        </tr>
      </thead>
      <tbody>
        {PARTIAL_LABELS.map((label, i) => {
          const deviation = deviations[i]
          const status = statuses[i]
          const change = changes[i]
          return (
            <tr key={label}>
              <th scope="row">{label}</th>
              <td className="result__cents">{deviation === null ? '—' : formatCents(deviation)}</td>
              <td>
                {deviation === null || status === null ? (
                  <span className="status status--none">Not found</span>
                ) : (
                  <span className={`status status--${status}`}>{statusLabel(status, deviation)}</span>
                )}
              </td>
              <td>{change ? <ChangeText change={change} /> : <span className="change">—</span>}</td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

/** Developer mode: the raw numbers behind a result. */
export function DeveloperDetails({ measurement, mode }: { measurement: Measurement; mode: DisplayMode }) {
  const targets = measurementTargets(measurement)
  const { references, deviations } = evaluateMeasurement(measurement, mode)
  const expected = measurement.expectedCents
  return (
    <div className="dev-details">
      <div className="dev-table-wrap">
        <table className="dev-table">
          <thead>
            <tr>
              <th>Partial</th>
              <th>Target Hz</th>
              {mode === 'harmonic' && <th>Reference Hz</th>}
              <th>Measured Hz</th>
              <th>Cents</th>
              {expected && <th>Expected</th>}
              <th>SNR dB</th>
              <th>Level dBFS</th>
            </tr>
          </thead>
          <tbody>
            {PARTIAL_LABELS.map((label, i) => {
              const partial = measurement.partials[i]
              const deviation = deviations[i]
              return (
                <tr key={label}>
                  <th scope="row">{label}</th>
                  <td>{targets[i].toFixed(3)}</td>
                  {mode === 'harmonic' && <td>{references[i].toFixed(3)}</td>}
                  <td>{partial ? partial.frequency.toFixed(3) : '—'}</td>
                  <td>{deviation === null ? '—' : formatCents(deviation)}</td>
                  {expected && <td>{formatCents(expected[i])}</td>}
                  <td>{partial ? partial.snrDb.toFixed(0) : '—'}</td>
                  <td>{partial ? (20 * Math.log10(partial.amplitude)).toFixed(1) : '—'}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <p className="dev__info">
        Source: {measurement.source} · reference {measurement.referencePitch} Hz
        {expected && ' · Expected: deviations the test strike was built with (Target mode)'}
      </p>
    </div>
  )
}
