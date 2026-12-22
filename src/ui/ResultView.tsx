import { mapTriple, PARTIAL_LABELS, type Triple } from '../core/music'
import { direction, partialStatuses, type Status, targetDeviations } from '../core/status'
import type { Measurement } from './useTuner'

/** Cents with sign and one decimal, using a real minus sign. */
function formatCents(value: number): string {
  const rounded = Math.round(value * 10) / 10
  if (rounded === 0) return '0.0'
  return `${rounded > 0 ? '+' : '−'}${Math.abs(rounded).toFixed(1)}`
}

function statusLabel(status: Status, deviation: number): string {
  if (status === 'good') return 'In tune'
  return direction(deviation) === 'sharp' ? 'Sharp' : 'Flat'
}

export function ResultView({ measurement }: { measurement: Measurement }) {
  if (!measurement.analysis.matched) {
    return (
      <div className="result result--empty">
        <p className="result__message">No matching tone detected.</p>
        <p className="hint">Make sure you struck {measurement.note} and let it ring.</p>
      </div>
    )
  }

  const deviations = targetDeviations(
    mapTriple(measurement.analysis.partials, (p) => p?.frequency ?? null),
    measurement.targets,
  )
  const statuses = partialStatuses(deviations)

  return (
    <table className="result">
      <tbody>
        {PARTIAL_LABELS.map((label, i) => {
          const deviation = deviations[i]
          const status = statuses[i]
          return (
            <tr key={label}>
              <th scope="row">{label}</th>
              {deviation === null || status === null ? (
                <>
                  <td className="result__cents">—</td>
                  <td>
                    <span className="status status--none">Not found</span>
                  </td>
                </>
              ) : (
                <>
                  <td className="result__cents">{formatCents(deviation)} cents</td>
                  <td>
                    <span className={`status status--${status}`}>{statusLabel(status, deviation)}</span>
                  </td>
                </>
              )}
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

export function DeveloperDetails({ measurement }: { measurement: Measurement }) {
  const { analysis, targets, expected } = measurement
  const deviations: Triple<number | null> = targetDeviations(
    mapTriple(analysis.partials, (p) => p?.frequency ?? null),
    targets,
  )
  return (
    <table className="dev-table">
      <thead>
        <tr>
          <th>Partial</th>
          <th>Target Hz</th>
          <th>Measured Hz</th>
          <th>Cents</th>
          {expected && <th>Expected</th>}
          <th>SNR dB</th>
          <th>Level dBFS</th>
        </tr>
      </thead>
      <tbody>
        {PARTIAL_LABELS.map((label, i) => {
          const partial = analysis.partials[i]
          const deviation = deviations[i]
          return (
            <tr key={label}>
              <th scope="row">{label}</th>
              <td>{targets[i].toFixed(3)}</td>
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
  )
}
