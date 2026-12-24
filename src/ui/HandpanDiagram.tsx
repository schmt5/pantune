import type { KeyboardEvent } from 'react'
import type { Status } from '../core/status'
import { useI18n } from '../i18n/context'
import { formatNote } from './format'
import { DING_RADIUS, layoutFields, SHELL_RADIUS } from './handpanLayout'

interface HandpanDiagramProps {
  ding: string
  /** Tone fields around the ding, from low to high. */
  fields: readonly string[]
  /** Status of every measured field; fields without entry are not measured yet. */
  statuses: ReadonlyMap<string, Status | null>
  selected: string | null
  /** The selected field is being measured right now. */
  measuring?: boolean
  onSelect(note: string): void
}

interface FieldProps {
  note: string
  x: number
  y: number
  angle: number
  rx: number
  ry: number
  status: Status | null | undefined
  selected: boolean
  measuring: boolean
  isDing?: boolean
  onSelect(note: string): void
}

function Field({ note, x, y, angle, rx, ry, status, selected, measuring, isDing, onSelect }: FieldProps) {
  const { t } = useI18n()
  const className = [
    'handpan__field',
    `handpan__field--${status ?? 'none'}`,
    selected && 'is-selected',
    selected && measuring && 'is-measuring',
  ]
    .filter(Boolean)
    .join(' ')

  function onKeyDown(event: KeyboardEvent) {
    if (event.key !== 'Enter' && event.key !== ' ') return
    event.preventDefault()
    onSelect(note)
  }

  const shape = `translate(${x} ${y}) rotate(${-angle})`
  return (
    <g
      className={className}
      role="button"
      tabIndex={0}
      aria-pressed={selected}
      aria-label={`${isDing ? 'Ding ' : ''}${formatNote(note)}, ${status ? t.statusText[status] : t.notMeasured}`}
      onClick={() => onSelect(note)}
      onKeyDown={onKeyDown}
    >
      <ellipse className="handpan__ring" transform={shape} rx={rx + 6} ry={ry + 6} />
      <ellipse className="handpan__dimple" transform={shape} rx={rx} ry={ry} />
      <text className="handpan__label" x={x} y={isDing ? y - 4 : y} dominantBaseline="central">
        {formatNote(note)}
      </text>
      {isDing && (
        <text className="handpan__sublabel" x={x} y={y + 15} dominantBaseline="central">
          Ding
        </text>
      )}
    </g>
  )
}

/** Top view of the instrument: the ding in the middle, the tone fields around it. */
export function HandpanDiagram({ ding, fields, statuses, selected, measuring = false, onSelect }: HandpanDiagramProps) {
  const { t } = useI18n()
  const extent = SHELL_RADIUS + 8
  return (
    <svg
      className="handpan"
      viewBox={`${-extent} ${-extent} ${2 * extent} ${2 * extent}`}
      role="group"
      aria-label={t.toneFields}
    >
      <defs>
        <radialGradient id="handpan-shell" cx="45%" cy="40%" r="65%">
          <stop offset="0%" className="handpan__shell-light" />
          <stop offset="100%" className="handpan__shell-dark" />
        </radialGradient>
      </defs>
      <circle className="handpan__shell" r={SHELL_RADIUS} fill="url(#handpan-shell)" />
      <circle className="handpan__shoulder" r={SHELL_RADIUS - 12} />
      {layoutFields(fields).map((placement) => (
        <Field
          key={placement.note}
          {...placement}
          status={statuses.get(placement.note)}
          selected={placement.note === selected}
          measuring={measuring}
          onSelect={onSelect}
        />
      ))}
      <Field
        note={ding}
        x={0}
        y={0}
        angle={0}
        rx={DING_RADIUS}
        ry={DING_RADIUS}
        status={statuses.get(ding)}
        selected={ding === selected}
        measuring={measuring}
        isDing
        onSelect={onSelect}
      />
    </svg>
  )
}
