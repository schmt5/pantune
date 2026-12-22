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

/**
 * Samples the magnitude spectrum on an even cents grid around `center`. Where bins are
 * denser than the grid (high notes), each point keeps the strongest bin it covers, so
 * that narrow peaks are not lost; where they are sparser, it interpolates between bins.
 */
export function spectrumWindow(
  magnitudes: ArrayLike<number>,
  binWidth: number,
  center: number,
  { rangeCents, stepCents, floorDb }: SpectrumWindowConfig,
): SpectrumWindow {
  const count = Math.round((2 * rangeCents) / stepCents) + 1
  const values = new Float64Array(count)
  const binAt = (cents: number) => shiftCents(center, cents) / binWidth
  const last = magnitudes.length - 1

  const interpolate = (bin: number) => {
    const clamped = Math.min(Math.max(bin, 0), last)
    const k = Math.min(Math.floor(clamped), last - 1)
    const t = clamped - k
    return magnitudes[k] * (1 - t) + magnitudes[k + 1] * t
  }

  for (let i = 0; i < count; i++) {
    const cents = -rangeCents + i * stepCents
    const from = binAt(cents - stepCents / 2)
    const to = binAt(cents + stepCents / 2)
    let value = interpolate(binAt(cents))
    for (let k = Math.ceil(from); k <= Math.floor(to) && k <= last; k++) value = Math.max(value, magnitudes[k])
    values[i] = value
  }

  const strongest = Math.max(...values)
  const levels = new Float32Array(count)
  for (let i = 0; i < count; i++) {
    const db = strongest > 0 ? 20 * Math.log10(values[i] / strongest) : floorDb
    levels[i] = Math.max(floorDb, Number.isFinite(db) ? db : floorDb)
  }
  return { startCents: -rangeCents, stepCents, levels }
}

/** Position of the strongest point in cents from the target. */
export function strongestCents(window: SpectrumWindow): number {
  let best = 0
  for (let i = 1; i < window.levels.length; i++) if (window.levels[i] > window.levels[best]) best = i
  return window.startCents + best * window.stepCents
}
