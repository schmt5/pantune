import { analyzeStrike, type StrikeAnalysis } from './analysis'
import { ANALYSIS_CONFIG, type AnalysisConfig } from './config'
import type { Triple } from './music'
import { levelDb, OnsetDetector } from './onset'

export type ListenerEvent =
  /** A strike was detected; its result follows once enough of it has rung. */
  | { type: 'strike' }
  | { type: 'result'; targets: Triple<number>; analysis: StrikeAnalysis }

/**
 * Turns a continuous stream of samples (e.g. from the microphone) into strike results.
 * Independent of the browser, so it can be tested with synthetic input.
 *
 * A new strike while one is still being captured replaces it: the tuner struck again.
 */
export class StrikeListener {
  private readonly sampleRate: number
  private readonly config: AnalysisConfig
  private readonly onEvent: (event: ListenerEvent) => void
  private readonly detector: OnsetDetector
  private readonly frame: Float32Array
  private frameFill = 0
  private targets: Triple<number> | null = null
  private capture: Float32Array | null = null
  private captureFill = 0

  constructor(
    sampleRate: number,
    onEvent: (event: ListenerEvent) => void,
    config: AnalysisConfig = ANALYSIS_CONFIG,
  ) {
    this.sampleRate = sampleRate
    this.config = config
    this.onEvent = onEvent
    this.detector = new OnsetDetector(config.onset)
    this.frame = new Float32Array(Math.max(1, Math.round(config.onset.frameDuration * sampleRate)))
  }

  /** The partial targets of the selected field; null ignores all strikes. */
  setTargets(targets: Triple<number> | null): void {
    this.targets = targets
    this.capture = null
  }

  process(chunk: Float32Array): void {
    let offset = 0
    while (offset < chunk.length) {
      const count = Math.min(this.frame.length - this.frameFill, chunk.length - offset)
      this.frame.set(chunk.subarray(offset, offset + count), this.frameFill)
      this.frameFill += count
      offset += count
      if (this.frameFill === this.frame.length) {
        this.handleFrame()
        this.frameFill = 0
      }
    }
  }

  private handleFrame(): void {
    const isOnset = this.detector.push(levelDb(this.frame))
    if (isOnset && this.targets) {
      const length = Math.round(
        (this.config.settleTime + this.config.analysisDuration) * this.sampleRate,
      )
      this.capture = new Float32Array(length)
      this.captureFill = 0
      this.onEvent({ type: 'strike' })
    }
    if (!this.capture || !this.targets) return

    const count = Math.min(this.frame.length, this.capture.length - this.captureFill)
    this.capture.set(this.frame.subarray(0, count), this.captureFill)
    this.captureFill += count
    if (this.captureFill < this.capture.length) return

    const targets = this.targets
    const analysis = analyzeStrike(this.capture, this.sampleRate, targets, this.config)
    this.capture = null
    this.onEvent({ type: 'result', targets, analysis })
  }
}
