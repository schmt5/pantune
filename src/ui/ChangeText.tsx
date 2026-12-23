import type { Change } from '../core/change'
import { formatCents, trendLabel } from './format'

/** How far a partial moved since the strike before, and whether that helped. */
export function ChangeText({ change }: { change: Change }) {
  return (
    <span className={`change change--${change.trend ?? 'none'}`}>
      <span className="change__moved">
        <span aria-hidden="true">{change.moved > 0 ? '↑' : '↓'}</span> {formatCents(change.moved)}
      </span>{' '}
      <span className="change__trend">{trendLabel(change.trend)}</span>
    </span>
  )
}
