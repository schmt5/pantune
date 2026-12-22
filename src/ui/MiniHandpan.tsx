import type { Status } from '../core/status'
import { DING_RADIUS, layoutFields, SHELL_RADIUS } from './handpanLayout'

interface MiniHandpanProps {
  ding: string
  fields: readonly string[]
  /** Status of every measured field; fields without entry are not measured yet. */
  statuses: ReadonlyMap<string, Status | null>
}

const SUMMARY: Record<Status | 'none', string> = {
  good: 'in tune',
  slight: 'slightly off',
  bad: 'off',
  none: 'not measured',
}

/** A small picture of the instrument with every field in its status colour, for lists. */
export function MiniHandpan({ ding, fields, statuses }: MiniHandpanProps) {
  const counts = new Map<Status | 'none', number>()
  for (const note of [ding, ...fields]) {
    const key = statuses.get(note) ?? 'none'
    counts.set(key, (counts.get(key) ?? 0) + 1)
  }
  const label = (['good', 'slight', 'bad', 'none'] as const)
    .filter((key) => counts.has(key))
    .map((key) => `${counts.get(key)} ${SUMMARY[key]}`)
    .join(', ')

  return (
    <svg
      className="mini-handpan"
      viewBox={`${-SHELL_RADIUS} ${-SHELL_RADIUS} ${2 * SHELL_RADIUS} ${2 * SHELL_RADIUS}`}
      role="img"
      aria-label={label}
    >
      <circle className="mini-handpan__shell" r={SHELL_RADIUS - 2} />
      {layoutFields(fields).map(({ note, x, y, angle, rx, ry }) => (
        <ellipse
          key={note}
          className={`mini-handpan__field mini-handpan__field--${statuses.get(note) ?? 'none'}`}
          transform={`translate(${x} ${y}) rotate(${-angle})`}
          rx={rx}
          ry={ry}
        />
      ))}
      <circle className={`mini-handpan__field mini-handpan__field--${statuses.get(ding) ?? 'none'}`} r={DING_RADIUS} />
    </svg>
  )
}
