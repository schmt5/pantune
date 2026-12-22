import { analyzeRecording } from '../core/analysis'
import type { Triple } from '../core/music'
import { StrikeListener } from '../core/strikeListener'
import { testStrike } from '../core/synth'
import type { WorkerRequest, WorkerResponse } from './protocol'

/** Sample rate of simulated strikes; the analysis works the same at any common rate. */
export const SIMULATION_SAMPLE_RATE = 48000

/**
 * The analysis worker's logic without the worker around it, so that it can be tested
 * directly: takes requests, sends responses through `post`.
 */
export function createAnalysisHandler(post: (response: WorkerResponse) => void) {
  let listener: StrikeListener | null = null
  let targets: Triple<number> | null = null

  return (request: WorkerRequest): void => {
    switch (request.type) {
      case 'start':
        listener = new StrikeListener(request.sampleRate, post)
        listener.setTargets(targets)
        break
      case 'stop':
        listener = null
        break
      case 'targets':
        targets = request.targets
        listener?.setTargets(targets)
        break
      case 'samples':
        listener?.process(request.samples)
        break
      case 'simulate': {
        const samples = testStrike(request.targets, request.deviations, {
          sampleRate: SIMULATION_SAMPLE_RATE,
          seed: request.seed,
        })
        const { analysis } = analyzeRecording(samples, SIMULATION_SAMPLE_RATE, request.targets)
        post({ type: 'simulated', id: request.id, analysis })
        break
      }
    }
  }
}
