import { cents, mapTriple, type Triple } from './music'
import { fieldStatus, partialStatuses, type Status } from './status'

/**
 * How measured partials are compared, see docs/spec-phase-1.md:
 * - target: every partial against its own target (F1, 2 × F1, 3 × F1 of the note).
 * - harmonic: F1 against its target, F2 and F3 against 2 × and 3 × the measured F1,
 *   to tell "is it the right note?" apart from "is the field in tune with itself?".
 */
export type DisplayMode = 'target' | 'harmonic'

export const DISPLAY_MODES: readonly DisplayMode[] = ['target', 'harmonic']

export interface Evaluation {
  /** What each partial is compared against, in Hz. */
  references: Triple<number>
  /** Deviation of each partial in cents; null if the partial was not found. */
  deviations: Triple<number | null>
  statuses: Triple<Status | null>
  /** Worst status of the field. */
  status: Status | null
}

export function referenceFrequencies(
  measured: Triple<number | null>,
  targets: Triple<number>,
  mode: DisplayMode,
): Triple<number> {
  const f1 = measured[0]
  if (mode === 'target' || f1 === null) return targets
  return [targets[0], 2 * f1, 3 * f1]
}

export function evaluate(
  measured: Triple<number | null>,
  targets: Triple<number>,
  mode: DisplayMode,
): Evaluation {
  const references = referenceFrequencies(measured, targets, mode)
  const deviations = mapTriple(measured, (frequency, i) =>
    frequency === null ? null : cents(frequency, references[i]),
  )
  const statuses = partialStatuses(deviations)
  return { references, deviations, statuses, status: fieldStatus(statuses) }
}
