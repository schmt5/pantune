import { ANALYSIS_CONFIG, STATUS_THRESHOLDS } from '../core/config'
import type { DisplayMode } from '../core/evaluate'
import { cents, PARTIAL_LABELS, shiftCents } from '../core/music'
import type { SpectrumOverview, SpectrumWindow } from '../core/spectrum'
import type { Status } from '../core/status'
import type { Measurement } from '../data/db'
import { formatCents } from './format'
import { evaluateMeasurement, measurementTargets } from './measurements'

/** Visible range of each zoom in cents around the target. */
const RANGE = 50
/** Lowest level drawn, in dB below the strongest point. */
const FLOOR_DB = -50
/** Drawing units: every zoom is one third of the width; all parts share this x axis. */
const THIRD = 100
const WIDTH = 3 * THIRD
const HEIGHT = 100

function levelToY(level: number): number {
  return (Math.min(0, Math.max(FLOOR_DB, level)) / FLOOR_DB) * (HEIGHT - 6) + 6
}

/** Outline of levels on an even grid as SVG paths; points outside `from`…`to` are left out. */
function outline(levels: Float32Array, start: number, step: number, from: number, to: number) {
  const points: string[] = []
  let first = 0
  let last = 0
  levels.forEach((level, i) => {
    const x = start + i * step
    if (x < from || x > to) return
    if (points.length === 0) first = x
    last = x
    points.push(`${x.toFixed(2)} ${levelToY(level).toFixed(2)}`)
  })
  if (points.length === 0) return { line: '', area: '' }
  const line = `M${points.join(' L')}`
  return { line, area: `${line} L${last.toFixed(2)} ${HEIGHT} L${first.toFixed(2)} ${HEIGHT} Z` }
}

/** Position on the overview's axis, which runs evenly over multiples of F1's target. */
function overviewX(ratio: number): number {
  const { fromRatio, toRatio } = ANALYSIS_CONFIG.overview
  return ((ratio - fromRatio) / (toRatio - fromRatio)) * WIDTH
}

/** The stretch of the overview that each zoom magnifies. */
const ZOOMED = PARTIAL_LABELS.map((_, i) => ({
  from: overviewX(shiftCents(i + 1, -RANGE)),
  to: overviewX(shiftCents(i + 1, RANGE)),
}))

interface Zoom {
  window: SpectrumWindow | null
  /** Where the comparison line sits, in cents from the target (0 in Target mode). */
  referenceCents: number
  /** Measured peak in cents from the target; null if the partial was not found. */
  peakCents: number | null
  /** Text next to the label. */
  value: string
  status: Status | null
}

const EMPTY_ZOOM: Zoom = { window: null, referenceCents: 0, peakCents: null, value: '', status: null }

function zoomsOf(measurement: Measurement | null, mode: DisplayMode): Zoom[] {
  if (!measurement?.spectra) return PARTIAL_LABELS.map(() => EMPTY_ZOOM)
  const targets = measurementTargets(measurement)
  const { references, deviations, statuses } = evaluateMeasurement(measurement, mode)
  return measurement.spectra.map((window, i) => {
    const partial = measurement.partials[i]
    const deviation = deviations[i]
    return {
      window,
      referenceCents: cents(references[i], targets[i]),
      peakCents: partial ? cents(partial.frequency, targets[i]) : null,
      value: deviation === null ? 'not found' : formatCents(deviation),
      status: statuses[i],
    }
  })
}

/** One zoom; the nested SVG has its own cents axis and cuts off what lies outside it. */
function ZoomPlot({ zoom, index }: { zoom: Zoom; index: number }) {
  const { window, referenceCents, peakCents, status } = zoom
  const path = window && outline(window.levels, window.startCents, window.stepCents, -RANGE, RANGE)
  const tolerance = STATUS_THRESHOLDS[index].good
  const shownPeak = peakCents === null ? null : Math.max(-RANGE, Math.min(RANGE, peakCents))

  return (
    <svg
      className={`spectrum__zoom spectrum__tone--${status ?? 'none'}`}
      x={index * THIRD}
      width={THIRD}
      height={HEIGHT}
      viewBox={`${-RANGE} 0 ${2 * RANGE} ${HEIGHT}`}
      preserveAspectRatio="none"
    >
      <rect className="spectrum__zone" x={referenceCents - tolerance} width={2 * tolerance} height={HEIGHT} />
      {path && (
        <>
          <path className="spectrum__area" d={path.area} />
          <path className="spectrum__line" d={path.line} vectorEffect="non-scaling-stroke" />
        </>
      )}
      <line
        className="spectrum__target"
        x1={referenceCents}
        x2={referenceCents}
        y2={HEIGHT}
        vectorEffect="non-scaling-stroke"
      />
      {shownPeak !== null && (
        <line
          className={`spectrum__peak${shownPeak === peakCents ? '' : ' is-outside'}`}
          x1={shownPeak}
          x2={shownPeak}
          y2={HEIGHT}
          vectorEffect="non-scaling-stroke"
        />
      )}
    </svg>
  )
}

/** The whole tone, tied to the zooms above by a funnel from each magnified stretch. */
function Overview({ overview }: { overview: SpectrumOverview | null }) {
  const path =
    overview &&
    outline(
      overview.levels,
      overviewX(overview.startRatio),
      overviewX(overview.startRatio + overview.stepRatio) - overviewX(overview.startRatio),
      0,
      WIDTH,
    )
  return (
    <>
      <svg
        className="spectrum__funnels"
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {ZOOMED.map(({ from, to }, i) => (
          <polygon
            key={PARTIAL_LABELS[i]}
            className="spectrum__zoomed"
            points={`${i * THIRD},0 ${(i + 1) * THIRD},0 ${to},${HEIGHT} ${from},${HEIGHT}`}
          />
        ))}
      </svg>
      <svg
        className="spectrum__overview"
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {ZOOMED.map(({ from, to }, i) => (
          <rect key={PARTIAL_LABELS[i]} className="spectrum__zoomed" x={from} width={to - from} height={HEIGHT} />
        ))}
        {path && (
          <>
            <path className="spectrum__area" d={path.area} />
            <path className="spectrum__line" d={path.line} vectorEffect="non-scaling-stroke" />
          </>
        )}
      </svg>
    </>
  )
}

interface SpectrumViewProps {
  /** The strike to show; null draws the empty chart. */
  measurement: Measurement | null
  mode: DisplayMode
  /** Shown in the chart while there is no spectrum. */
  emptyText: string
}

/**
 * One chart of the whole tone over the full width of the screen: the spectrum from below F1
 * to above F3 at the bottom, and above it each partial magnified, with the measured peak, the
 * line it is compared against and the in-tune zone around that line.
 */
export function SpectrumView({ measurement, mode, emptyText }: SpectrumViewProps) {
  const zooms = zoomsOf(measurement, mode)
  const empty = !measurement?.spectra
  const overview = measurement?.overview ?? null

  return (
    <figure className={`spectrum${empty ? ' is-empty' : ''}`}>
      <div className="spectrum__row">
        {zooms.map((zoom, i) => (
          <div key={PARTIAL_LABELS[i]} className={`spectrum__head spectrum__tone--${zoom.status ?? 'none'}`}>
            <span className="spectrum__label">{PARTIAL_LABELS[i]}</span>
            <span className="spectrum__value">{zoom.value}</span>
          </div>
        ))}
      </div>
      <svg
        className="spectrum__zooms"
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {zooms.map((zoom, i) => (
          <ZoomPlot key={PARTIAL_LABELS[i]} zoom={zoom} index={i} />
        ))}
      </svg>
      <div className="spectrum__row" aria-hidden="true">
        {PARTIAL_LABELS.map((label) => (
          <div key={label} className="spectrum__axis">
            <span>−{RANGE}</span>
            <span>0</span>
            <span>+{RANGE}</span>
          </div>
        ))}
      </div>
      {(empty || overview) && <Overview overview={overview} />}
      {empty && <p className="spectrum__empty">{emptyText}</p>}
      <figcaption className="spectrum__caption">
        {(empty || overview) && 'Bottom: the whole tone. '}Zooms: ±{RANGE} cents around each target. Line:{' '}
        {mode === 'harmonic' ? 'multiple of the measured F1 (F1: target)' : 'target'}. Green zone: in tune.
      </figcaption>
    </figure>
  )
}
