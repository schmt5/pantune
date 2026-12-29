import { analyzeStrike, NO_MATCH, type StrikeAnalysis, toneAmplitude } from './analysis'
import { ANALYSIS_CONFIG, type AnalysisConfig } from './config'
import type { Triple } from './music'
import { levelDb, OnsetDetector } from './onset'

export type ListenerEvent =
  /**
   * A strike was detected; its result follows once enough of it has rung. `interrupted` if it
   * replaced a strike that had not rung long enough to be measured.
   */
  | { type: 'strike'; interrupted: boolean }
  | { type: 'result'; targets: Triple<number>; analysis: StrikeAnalysis }

/**
 * Turns a continuous stream of samples (e.g. from the microphone) into strike results.
 * Independent of the browser, so it can be tested with synthetic input.
 *
 * A new strike ends the one still being captured. That one is measured if it has rung long
 * enough, so that striking again and again gives results, and replaced otherwise.
 *
 * A field rings for seconds after its result. Any other sound in that time would find the
 * field's tone as well, so a strike only matches if it made the tone louder.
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
  /** The latest sound, without the current frame. */
  private readonly recent: Float32Array
  /** The sound just before the captured strike. */
  private beforeStrike: Float32Array | null = null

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
    // A strike is noticed up to `lookbackFrames` late; those frames may already contain it.
    this.recent = new Float32Array(
      Math.round(config.riseWindow * sampleRate) + config.onset.lookbackFrames * this.frame.length,
    )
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
        this.recent.copyWithin(0, this.frame.length)
        this.recent.set(this.frame, this.recent.length - this.frame.length)
        this.frameFill = 0
      }
    }
  }

  private handleFrame(): void {
    const isOnset = this.detector.push(levelDb(this.frame))
    if (isOnset && this.targets) this.startCapture(this.targets)
    if (!this.capture || !this.targets) return

    const count = Math.min(this.frame.length, this.capture.length - this.captureFill)
    this.capture.set(this.frame.subarray(0, count), this.captureFill)
    this.captureFill += count
    if (this.captureFill < this.capture.length) return

    const analysis = this.analyzeCapture(this.capture, this.targets)
    this.capture = null
    this.onEvent({ type: 'result', targets: this.targets, analysis })
  }

  private startCapture(targets: Triple<number>): void {
    const previous = this.capture
    let measured = false
    if (previous) {
      // The new strike is noticed up to `lookbackFrames` late; those frames may already contain it.
      const end = this.captureFill - this.config.onset.lookbackFrames * this.frame.length
      const analysis = this.analyzeCapture(previous.subarray(0, Math.max(0, end)), targets)
      measured = analysis.matched
      if (measured) this.onEvent({ type: 'result', targets, analysis })
    }
    // After a replaced strike, the time before that one is what counts.
    if (!previous || measured) {
      this.beforeStrike = this.recent.slice(0, Math.round(this.config.riseWindow * this.sampleRate))
    }
    const length = Math.round((this.config.settleTime + this.config.analysisDuration) * this.sampleRate)
    this.capture = new Float32Array(length)
    this.captureFill = 0
    this.onEvent({ type: 'strike', interrupted: previous !== null && !measured })
  }

  private analyzeCapture(capture: Float32Array, targets: Triple<number>): StrikeAnalysis {
    const analysis = analyzeStrike(capture, this.sampleRate, targets, this.config)
    return this.isLouderThanBefore(capture, analysis) ? analysis : NO_MATCH
  }

  /** Whether F1 rings louder after the strike than it did before. */
  private isLouderThanBefore(capture: Float32Array, { partials: [f1] }: StrikeAnalysis): boolean {
    if (!f1 || !this.beforeStrike) return false
    const start = Math.round(this.config.settleTime * this.sampleRate)
    const after = capture.subarray(start, start + this.beforeStrike.length)
    return (
      toneAmplitude(after, f1.frequency, this.sampleRate) >
      toneAmplitude(this.beforeStrike, f1.frequency, this.sampleRate)
    )
  }
}
