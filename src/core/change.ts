import { STATUS_THRESHOLDS, TREND_MIN_CENTS } from './config'
import type { Triple } from './music'

/**
 * Whether a partial ended up nearer to its reference. Null if the difference is too small to
 * tell, or if the partial moved away but is still in tune.
 */
export type Trend = 'closer' | 'further' | null

/** What happened to one partial between two strikes. */
export interface Change {
  /** Cents the pitch moved by: up is positive, down is negative. */
  moved: number
  trend: Trend
}

/** Compares the deviations of two strikes; null where a partial is missing in either of them. */
export function changesBetween(
  before: Triple<number | null>,
  after: Triple<number | null>,
): Triple<Change | null> {
  const change = (i: 0 | 1 | 2): Change | null => {
    const from = before[i]
    const to = after[i]
    if (from === null || to === null) return null
    const gained = Math.abs(from) - Math.abs(to)
    let trend: Trend = null
    if (gained >= TREND_MIN_CENTS) trend = 'closer'
    else if (gained <= -TREND_MIN_CENTS && Math.abs(to) > STATUS_THRESHOLDS[i].good) trend = 'further'
    return { moved: to - from, trend }
  }
  return [change(0), change(1), change(2)]
}
