import type { Triple } from './music'
import type { SpectrumOverviewConfig, SpectrumWindowConfig } from './spectrum'

/** Maximum absolute deviation in cents for each status. Anything above `slight` is bad. */
export interface StatusThresholds {
  good: number
  slight: number
}

/**
 * Traffic-light thresholds per partial (F1, F2, F3).
 * Provisional values for a professional tuner, still to be confirmed with one.
 */
export const STATUS_THRESHOLDS: Triple<StatusThresholds> = [
  { good: 3, slight: 8 },
  { good: 5, slight: 12 },
  { good: 5, slight: 12 },
]

/**
 * A partial counts as closer to or further from its target only if the distance changed by at
 * least this many cents; less is within the accuracy of a measurement. Provisional.
 */
export const TREND_MIN_CENTS = 1

export interface OnsetConfig {
  /** Length of one level frame in seconds. */
  frameDuration: number
  /** A strike must be at least this loud (dBFS, RMS of one frame). */
  minLevelDb: number
  /** ...and this much louder than the quietest of the previous frames. */
  minRiseDb: number
  /** How many previous frames the rise is measured against. */
  lookbackFrames: number
  /** Seconds after a detected strike during which no new strike is detected. */
  refractoryTime: number
}

export interface AnalysisConfig {
  /** Seconds after the onset that are skipped (strike noise). */
  settleTime: number
  /** Seconds of the ringing tone that are analysed. */
  analysisDuration: number
  /** Shortest usable stretch of ringing tone in seconds. */
  minAnalysisDuration: number
  /** A partial is searched within ± this many cents of its target. */
  searchWindowCents: number
  /** A peak this close to the edge of the search window counts as outside it. */
  edgeMarginCents: number
  /** Band (± cents around the target) used to estimate the noise floor. */
  noiseBandCents: number
  /** Minimum peak height above the noise floor. */
  minSnrDb: number
  /** F1 may be at most this much weaker than the strongest peak in the spectrum. */
  maxF1BelowStrongestDb: number
  /** Seconds of sound before and after a strike in which the level of F1 is compared. */
  riseWindow: number
  /** Spectrum slices kept for the diagram, around each partial's target. */
  spectrum: SpectrumWindowConfig
  /** Spectrum of the whole tone kept for the diagram. */
  overview: SpectrumOverviewConfig
  onset: OnsetConfig
}

export const ANALYSIS_CONFIG: AnalysisConfig = {
  settleTime: 0.5,
  analysisDuration: 2.5,
  minAnalysisDuration: 0.5,
  searchWindowCents: 60,
  edgeMarginCents: 2,
  noiseBandCents: 300,
  minSnrDb: 20,
  maxF1BelowStrongestDb: 30,
  riseWindow: 0.25,
  spectrum: { rangeCents: 60, stepCents: 0.5, floorDb: -60 },
  // Half an F1 of room on both sides puts F1, F2 and F3 in the middle of three equal thirds.
  overview: { fromRatio: 0.5, toRatio: 3.5, stepRatio: 0.0025, floorDb: -60 },
  onset: {
    frameDuration: 0.01,
    minLevelDb: -50,
    // A strike on a still-ringing field raises the level by only ~4–15 dB (synthetic
    // tests), a ringing tone alone fluctuates by ~2 dB. To be checked on a real handpan.
    minRiseDb: 6,
    lookbackFrames: 3,
    refractoryTime: 0.3,
  },
}
