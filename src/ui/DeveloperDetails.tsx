import type { DisplayMode } from '../core/evaluate'
import { PARTIAL_LABELS } from '../core/music'
import type { Measurement } from '../data/db'
import { useI18n } from '../i18n/context'
import { formatCents } from './format'
import { evaluateMeasurement, measurementTargets } from './measurements'

/** Developer mode: the raw numbers behind a result. */
export function DeveloperDetails({ measurement, mode }: { measurement: Measurement; mode: DisplayMode }) {
  const { t } = useI18n()
  const targets = measurementTargets(measurement)
  const { references, deviations } = evaluateMeasurement(measurement, mode)
  const expected = measurement.expectedCents
  return (
    <div className="dev-details">
      <div className="dev-table-wrap">
        <table className="dev-table">
          <thead>
            <tr>
              <th>{t.developer.partial}</th>
              <th>{t.developer.targetHz}</th>
              {mode === 'harmonic' && <th>{t.developer.referenceHz}</th>}
              <th>{t.developer.measuredHz}</th>
              <th>{t.developer.cents}</th>
              {expected && <th>{t.developer.expected}</th>}
              <th>{t.developer.snr}</th>
              <th>{t.developer.level}</th>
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
        {t.developer.source}: {t.developer.sources[measurement.source]} · {t.developer.reference} {measurement.referencePitch} Hz
        {expected && ` · ${t.developer.expectedHint}`}
      </p>
    </div>
  )
}
