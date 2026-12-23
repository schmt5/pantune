import type { DisplayMode } from '../core/evaluate'
import { PARTIAL_LABELS } from '../core/music'
import type { Measurement } from '../data/db'
import { formatCents } from './format'
import { evaluateMeasurement, measurementTargets } from './measurements'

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
