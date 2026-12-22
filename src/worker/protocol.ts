import type { StrikeAnalysis } from '../core/analysis'
import type { Triple } from '../core/music'
import type { ListenerEvent } from '../core/strikeListener'

/** Messages from the page to the analysis worker. */
export type WorkerRequest =
  /** The microphone started; strikes are detected from now on. */
  | { type: 'start'; sampleRate: number }
  | { type: 'stop' }
  /** Partial targets of the selected tone field; null ignores all strikes. */
  | { type: 'targets'; targets: Triple<number> | null }
  | { type: 'samples'; samples: Float32Array }
  /** Analyse a synthetic strike with known deviations, without microphone. */
  | { type: 'simulate'; id: number; targets: Triple<number>; deviations: Triple<number>; seed: number }

/** Messages from the analysis worker to the page. */
export type WorkerResponse = ListenerEvent | { type: 'simulated'; id: number; analysis: StrikeAnalysis }
