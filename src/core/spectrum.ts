import { shiftCents } from './music'

/** A slice of the spectrum around one partial's target, with a cents axis. */
export interface SpectrumWindow {
  /** Offset of the first point from the target in cents. */
  startCents: number
  /** Distance between two points in cents. */
  stepCents: number
  /** Level of each point in dB, 0 at the strongest point of the window, never below the floor. */
  levels: Float32Array
}

export interface SpectrumWindowConfig {
  /** The window spans ± this many cents around the target. */
  rangeCents: number
  stepCents: number
  /** Lowest level kept, in dB below the strongest point. */
  floorDb: number
}

/** The spectrum of the whole tone, on an even frequency axis in multiples of F1's target. */
export interface SpectrumOverview {
  /** Position of the first point, as a multiple of F1's target. */
  startRatio: number
  /** Distance between two points, as a multiple of F1's target. */
  stepRatio: number
  /** Level of each point in dB, 0 at the strongest point, never below the floor. */
  levels: Float32Array
}

export interface SpectrumOverviewConfig {
  fromRatio: number
  toRatio: number
  stepRatio: number
  /** Lowest level kept, in dB below the strongest point. */
  floorDb: number
}

/**
 * Samples the magnitude spectrum on an even cents grid around `center`. */
export function spectrumWindow(
  magnitudes: ArrayLike<number>,
  binWidth: number,
  center: number,
  { rangeCents, stepCents, floorDb }: SpectrumWindowConfig,
): SpectrumWindow {
  const count = Math.round((2 * rangeCents) / stepCents) + 1
  const binAt = (i: number) => shiftCents(center, -rangeCents + i * stepCents) / binWidth
  return { startCents: -rangeCents, stepCents, levels: sampleLevels(magnitudes, count, binAt, floorDb) }
}

/** Samples the magnitude spectrum on an even frequency grid around all three partials. */
export function spectrumOverview(
  magnitudes: ArrayLike<number>,
  binWidth: number,
  f1Target: number,
  { fromRatio, toRatio, stepRatio, floorDb }: SpectrumOverviewConfig,
): SpectrumOverview {
  const count = Math.round((toRatio - fromRatio) / stepRatio) + 1
  const binAt = (i: number) => ((fromRatio + i * stepRatio) * f1Target) / binWidth
  return { startRatio: fromRatio, stepRatio, levels: sampleLevels(magnitudes, count, binAt, floorDb) }
}

/**
 * Levels in dB at `count` grid points; `binAt` gives the (fractional) bin of a grid position.
 * Where bins are denser than the grid, each point keeps the strongest bin it covers, so that
 * narrow peaks are not lost; where they are sparser, it interpolates between bins.
 */
function sampleLevels(
  magnitudes: ArrayLike<number>,
  count: number,
  binAt: (i: number) => number,
  floorDb: number,
): Float32Array {
  const values = new Float64Array(count)
  const last = magnitudes.length - 1

  const interpolate = (bin: number) => {
    const clamped = Math.min(Math.max(bin, 0), last)
    const k = Math.min(Math.floor(clamped), last - 1)
    const t = clamped - k
    return magnitudes[k] * (1 - t) + magnitudes[k + 1] * t
  }

  for (let i = 0; i < count; i++) {
    let value = interpolate(binAt(i))
    const to = Math.min(Math.floor(binAt(i + 0.5)), last)
    for (let k = Math.max(0, Math.ceil(binAt(i - 0.5))); k <= to; k++) value = Math.max(value, magnitudes[k])
    values[i] = value
  }

  const strongest = Math.max(...values)
  const levels = new Float32Array(count)
  for (let i = 0; i < count; i++) {
    const db = strongest > 0 ? 20 * Math.log10(values[i] / strongest) : floorDb
    levels[i] = Math.max(floorDb, Number.isFinite(db) ? db : floorDb)
  }
  return levels
}

/** Position of the strongest point in cents from the target. */
export function strongestCents(window: SpectrumWindow): number {
  let best = 0
  for (let i = 1; i < window.levels.length; i++) if (window.levels[i] > window.levels[best]) best = i
  return window.startCents + best * window.stepCents
}
