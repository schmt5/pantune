import { type DisplayMode, type Evaluation, evaluate } from '../core/evaluate'
import { mapTriple, partialTargets, type Triple } from '../core/music'
import { type Scale, scaleNotes } from '../core/scales'
import type { Measurement } from '../data/db'

export function measuredFrequencies(measurement: Measurement): Triple<number | null> {
  return mapTriple(measurement.partials, (partial) => partial?.frequency ?? null)
}

export function measurementTargets(measurement: Measurement): Triple<number> {
  return partialTargets(measurement.field, measurement.referencePitch)
}

export function evaluateMeasurement(measurement: Measurement, mode: DisplayMode): Evaluation {
  return evaluate(measuredFrequencies(measurement), measurementTargets(measurement), mode)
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
