import { STATUS_THRESHOLDS } from '../core/config'
import type { DisplayMode } from '../core/evaluate'
import { cents, PARTIAL_LABELS } from '../core/music'
import type { SpectrumWindow } from '../core/spectrum'
import type { Status } from '../core/status'
import type { Measurement } from '../data/db'
import { formatCents } from './format'
import { evaluateMeasurement, measurementTargets } from './measurements'

/** Visible range of each window in cents around the target. */
const RANGE = 50
/** Lowest level drawn, in dB below the window's peak. */
const FLOOR_DB = -50
const HEIGHT = 100

function levelToY(level: number): number {
  return (Math.min(0, Math.max(FLOOR_DB, level)) / FLOOR_DB) * (HEIGHT - 6) + 6
}

/** Outline of the spectrum as an SVG path, clipped to the visible range. */
function spectrumPath(window: SpectrumWindow): { line: string; area: string } {
  const points: string[] = []
  window.levels.forEach((level, i) => {
    const x = window.startCents + i * window.stepCents
    if (x < -RANGE - window.stepCents || x > RANGE + window.stepCents) return
    points.push(`${x.toFixed(2)} ${levelToY(level).toFixed(2)}`)
  })
  if (points.length === 0) return { line: '', area: '' }
  const line = `M${points.join(' L')}`
  const first = points[0].split(' ')[0]
  const last = points[points.length - 1].split(' ')[0]
  return { line, area: `${line} L${last} ${HEIGHT} L${first} ${HEIGHT} Z` }
}

interface PanelProps {
  label: string
  window: SpectrumWindow
  /** Where the comparison line sits, in cents from the target (0 in Target mode). */
  referenceCents: number
  tolerance: number
  /** Measured peak in cents from the target; null if the partial was not found. */
  peakCents: number | null
  deviation: number | null
  status: Status | null
}

function Panel({ label, window, referenceCents, tolerance, peakCents, deviation, status }: PanelProps) {
  const { line, area } = spectrumPath(window)
  const clampedPeak = peakCents === null ? null : Math.max(-RANGE, Math.min(RANGE, peakCents))
  const outside = peakCents !== null && Math.abs(peakCents) > RANGE

  return (
    <div className={`spectrum__panel spectrum__panel--${status ?? 'none'}`}>
      <div className="spectrum__head">
        <span className="spectrum__label">{label}</span>
        <span className="spectrum__value">{deviation === null ? 'not found' : formatCents(deviation)}</span>
      </div>
      <svg
        className="spectrum__plot"
        viewBox={`${-RANGE} 0 ${2 * RANGE} ${HEIGHT}`}
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <rect className="spectrum__zone" x={referenceCents - tolerance} y={0} width={2 * tolerance} height={HEIGHT} />
        <path className="spectrum__area" d={area} />
        <path className="spectrum__line" d={line} vectorEffect="non-scaling-stroke" />
        <line
          className="spectrum__target"
          x1={referenceCents}
          x2={referenceCents}
          y1={0}
          y2={HEIGHT}
          vectorEffect="non-scaling-stroke"
        />
        {clampedPeak !== null && (
          <line
            className={`spectrum__peak${outside ? ' is-outside' : ''}`}
            x1={clampedPeak}
            x2={clampedPeak}
            y1={0}
            y2={HEIGHT}
            vectorEffect="non-scaling-stroke"
          />
        )}
      </svg>
      <div className="spectrum__axis" aria-hidden="true">
        <span>−{RANGE}</span>
        <span>0</span>
        <span>+{RANGE}</span>
      </div>
    </div>
  )
}

/**
 * Three focus windows of the spectrum, one around each partial's target, with the
 * measured peak, the line it is compared against and the in-tune zone around that line.
 */
export function SpectrumView({ measurement, mode }: { measurement: Measurement; mode: DisplayMode }) {
  const { spectra } = measurement
  if (!spectra) return null
  const targets = measurementTargets(measurement)
  const { references, deviations, statuses } = evaluateMeasurement(measurement, mode)

  return (
    <figure className="spectrum">
      <div className="spectrum__panels">
        {PARTIAL_LABELS.map((label, i) => {
          const partial = measurement.partials[i]
          return (
            <Panel
              key={label}
              label={label}
              window={spectra[i]}
              referenceCents={cents(references[i], targets[i])}
              tolerance={STATUS_THRESHOLDS[i].good}
              peakCents={partial ? cents(partial.frequency, targets[i]) : null}
              deviation={deviations[i]}
              status={statuses[i]}
            />
          )
        })}
      </div>
      <figcaption className="spectrum__caption">
        Spectrum around each target, in cents. Line: {mode === 'harmonic' ? 'multiple of the measured F1 (F1: target)' : 'target'}.
        Green zone: in tune.
      </figcaption>
    </figure>
  )
}
