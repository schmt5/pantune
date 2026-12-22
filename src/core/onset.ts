import { ANALYSIS_CONFIG, type OnsetConfig } from './config'

/** RMS level of a stretch of samples in dBFS (-Infinity for silence). */
export function levelDb(samples: ArrayLike<number>, start = 0, end = samples.length): number {
  let sum = 0
  for (let i = start; i < end; i++) sum += samples[i] * samples[i]
  const count = end - start
  return count > 0 ? 10 * Math.log10(sum / count) : -Infinity
}

/**
 * Detects strikes from a stream of frame levels: a frame that is loud enough and
 * clearly louder than the frames just before it. Usable offline and on live input.
 */
export class OnsetDetector {
  private readonly config: OnsetConfig
  private readonly recent: number[] = []
  private readonly refractoryFrames: number
  private framesSinceOnset = Infinity

  constructor(config: OnsetConfig = ANALYSIS_CONFIG.onset) {
    this.config = config
    this.refractoryFrames = Math.round(config.refractoryTime / config.frameDuration)
  }

  /** Feed the level (dBFS) of the next frame; returns true if a strike starts in it. */
  push(frameLevelDb: number): boolean {
    const quietest = this.recent.length > 0 ? Math.min(...this.recent) : -Infinity
    const hasHistory = this.recent.length > 0
    this.recent.push(frameLevelDb)
    if (this.recent.length > this.config.lookbackFrames) this.recent.shift()
    this.framesSinceOnset++

    const isOnset =
      hasHistory &&
      this.framesSinceOnset > this.refractoryFrames &&
      frameLevelDb >= this.config.minLevelDb &&
      frameLevelDb - quietest >= this.config.minRiseDb
    if (isOnset) this.framesSinceOnset = 0
    return isOnset
  }

  reset(): void {
    this.recent.length = 0
    this.framesSinceOnset = Infinity
  }
}

/** Index of the first sample of the frame in which the first strike starts, or null. */
export function findOnset(
  samples: ArrayLike<number>,
  sampleRate: number,
  config: OnsetConfig = ANALYSIS_CONFIG.onset,
): number | null {
  const frameLength = Math.max(1, Math.round(config.frameDuration * sampleRate))
  const detector = new OnsetDetector(config)
  for (let start = 0; start + frameLength <= samples.length; start += frameLength) {
    if (detector.push(levelDb(samples, start, start + frameLength))) return start
  }
  return null
}
