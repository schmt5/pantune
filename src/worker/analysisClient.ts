import type { StrikeAnalysis } from '../core/analysis'
import type { Triple } from '../core/music'
import type { ListenerEvent } from '../core/strikeListener'
import type { WorkerRequest, WorkerResponse } from './protocol'

/** The page's side of the analysis worker. */
export class AnalysisClient {
  private readonly worker: Worker
  private readonly pending = new Map<number, (analysis: StrikeAnalysis) => void>()
  private nextId = 1

  constructor(onEvent: (event: ListenerEvent) => void) {
    this.worker = new Worker(new URL('./analysis.worker.ts', import.meta.url), { type: 'module' })
    this.worker.onmessage = (event: MessageEvent<WorkerResponse>) => {
      const response = event.data
      if (response.type !== 'simulated') {
        onEvent(response)
        return
      }
      this.pending.get(response.id)?.(response.analysis)
      this.pending.delete(response.id)
    }
  }

  start(sampleRate: number): void {
    this.send({ type: 'start', sampleRate })
  }

  stop(): void {
    this.send({ type: 'stop' })
  }

  setTargets(targets: Triple<number> | null): void {
    this.send({ type: 'targets', targets })
  }

  /** Hands the samples over to the worker; `samples` is unusable afterwards. */
  push(samples: Float32Array): void {
    this.worker.postMessage({ type: 'samples', samples } satisfies WorkerRequest, [samples.buffer])
  }

  /** Analyses a synthetic strike; the same seed gives the same strike. */
  simulate(
    targets: Triple<number>,
    deviations: Triple<number>,
    seed = Math.floor(Math.random() * 2 ** 32),
  ): Promise<StrikeAnalysis> {
    const id = this.nextId++
    return new Promise((resolve) => {
      this.pending.set(id, resolve)
      this.send({ type: 'simulate', id, targets, deviations, seed })
    })
  }

  dispose(): void {
    this.worker.terminate()
    this.pending.clear()
  }

  private send(request: WorkerRequest): void {
    this.worker.postMessage(request)
  }
}
