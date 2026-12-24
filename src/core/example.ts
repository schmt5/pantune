import type { ReferencePitch, Triple } from './music'
import { DEFAULT_SCALE, type Scale } from './scales'

export interface ExampleStrike {
  field: string
  /** Cents by which F1, F2 and F3 of the synthetic strike are off. */
  deviations: Triple<number>
}

export const EXAMPLE_SCALE: Scale = DEFAULT_SCALE
export const EXAMPLE_REFERENCE_PITCH: ReferencePitch = 440

/** The field whose strikes show how tuning brings the partials to their targets. */
export const EXAMPLE_FIELD = 'D4'

/** Made-up tuning session for visitors without a handpan at hand, in the order of the strikes. */
export const EXAMPLE_STRIKES: readonly ExampleStrike[] = [
  { field: 'D3', deviations: [1, -2, 3] },
  { field: 'A3', deviations: [-1.5, 2, -3] },
  { field: 'Bb3', deviations: [5.5, 8, -2] },
  { field: 'C4', deviations: [0.5, 3, 1] },
  { field: 'E4', deviations: [-11, -17, 8] },
  { field: 'F4', deviations: [-1, -3, 2] },
  { field: 'G4', deviations: [-2, -8.5, -6.5] },
  { field: 'A4', deviations: [1.5, 1, -2.5] },
  { field: EXAMPLE_FIELD, deviations: [-14, -21, -16] },
  { field: EXAMPLE_FIELD, deviations: [-9.5, -16, -18] },
  { field: EXAMPLE_FIELD, deviations: [-5, -9, -12] },
  { field: EXAMPLE_FIELD, deviations: [-1.5, -6.5, -5.5] },
  { field: EXAMPLE_FIELD, deviations: [-0.5, -2, -2.5] },
]
