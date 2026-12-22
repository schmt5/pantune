import { STATUS_THRESHOLDS, type StatusThresholds } from './config'
import { cents, mapTriple, type Triple } from './music'

export type Status = 'good' | 'slight' | 'bad'

export type Direction = 'sharp' | 'flat' | 'exact'

const SEVERITY: Record<Status, number> = { good: 0, slight: 1, bad: 2 }

/** A value exactly on a threshold gets the better status. */
export function classify(deviationCents: number, thresholds: StatusThresholds): Status {
  const distance = Math.abs(deviationCents)
  if (distance <= thresholds.good) return 'good'
  if (distance <= thresholds.slight) return 'slight'
  return 'bad'
}

export function direction(deviationCents: number): Direction {
  if (deviationCents > 0) return 'sharp'
  if (deviationCents < 0) return 'flat'
  return 'exact'
}

/**
 * Display mode "Target": every partial against its own target frequency.
 * A partial that was not found stays null.
 */
export function targetDeviations(
  measured: Triple<number | null>,
  targets: Triple<number>,
): Triple<number | null> {
  return mapTriple(measured, (frequency, i) =>
    frequency === null ? null : cents(frequency, targets[i]),
  )
}

export function partialStatuses(
  deviations: Triple<number | null>,
  thresholds: Triple<StatusThresholds> = STATUS_THRESHOLDS,
): Triple<Status | null> {
  return mapTriple(deviations, (deviation, i) =>
    deviation === null ? null : classify(deviation, thresholds[i]),
  )
}

/** Status of a whole tone field: the worst of its measured partials, null if none. */
export function fieldStatus(statuses: readonly (Status | null)[]): Status | null {
  let worst: Status | null = null
  for (const status of statuses) {
    if (status !== null && (worst === null || SEVERITY[status] > SEVERITY[worst])) worst = status
  }
  return worst
}
