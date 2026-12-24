import { type Change, changesBetween } from '../core/change'
import { type DisplayMode, type Evaluation, evaluate } from '../core/evaluate'
import { mapTriple, PARTIAL_LABELS, partialTargets, type Triple } from '../core/music'
import { type Scale, scaleNotes } from '../core/scales'
import type { Measurement } from '../data/db'
import type { I18n } from '../i18n/i18n'
import { formatCents } from './format'

export function measuredFrequencies(measurement: Measurement): Triple<number | null> {
  return mapTriple(measurement.partials, (partial) => partial?.frequency ?? null)
}

export function measurementTargets(measurement: Measurement): Triple<number> {
  return partialTargets(measurement.field, measurement.referencePitch)
}

export function evaluateMeasurement(measurement: Measurement, mode: DisplayMode): Evaluation {
  return evaluate(measuredFrequencies(measurement), measurementTargets(measurement), mode)
}

/**
 * How each partial changed from one strike to the next. Strikes measured with different
 * reference pitches have different targets and cannot be compared.
 */
export function strikeChanges(
  before: Measurement | undefined,
  after: Measurement,
  mode: DisplayMode,
): Triple<Change | null> {
  if (!before || before.referencePitch !== after.referencePitch) return [null, null, null]
  return changesBetween(evaluateMeasurement(before, mode).deviations, evaluateMeasurement(after, mode).deviations)
}

/** The latest measurement of every field, from measurements sorted oldest first. */
export function latestByField(measurements: readonly Measurement[]): Map<string, Measurement> {
  const latest = new Map<string, Measurement>()
  for (const measurement of measurements) latest.set(measurement.field, measurement)
  return latest
}

/** How many fields of the scale have at least one measurement. */
export function measuredFieldCount(scale: Scale, measurements: readonly Measurement[]): number {
  const measured = new Set(measurements.map((m) => m.field))
  return scaleNotes(scale).filter((note) => measured.has(note)).length
}

/** One strike in words, for screen readers. */
export function strikeText(
  number: number,
  measurement: Measurement,
  mode: DisplayMode,
  { t, formatTime }: I18n,
): string {
  const { deviations } = evaluateMeasurement(measurement, mode)
  const values = PARTIAL_LABELS.map(
    (label, i) => `${label} ${deviations[i] === null ? t.notFound : formatCents(deviations[i])}`,
  )
  return t.history.strike(number, formatTime(measurement.timestamp), values.join(', '))
}
