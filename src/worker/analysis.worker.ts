// Runs in a Web Worker: strike detection and analysis take tens of milliseconds,
// which would otherwise stall the page.
import { createAnalysisHandler } from './handler'
import type { WorkerRequest, WorkerResponse } from './protocol'

const scope = self as unknown as {
  onmessage: ((event: MessageEvent<WorkerRequest>) => void) | null
  postMessage(message: WorkerResponse): void
}

const handle = createAnalysisHandler((response) => scope.postMessage(response))
scope.onmessage = (event) => handle(event.data)
