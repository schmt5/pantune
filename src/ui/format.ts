import type { Trend } from '../core/change'
import type { DisplayMode } from '../core/evaluate'
import type { Direction, Status } from '../core/status'
import { direction } from '../core/status'

export const MODE_LABELS: Record<DisplayMode, string> = { target: 'Target', harmonic: 'Harmonic' }

export const MODE_DESCRIPTIONS: Record<DisplayMode, string> = {
  target: 'Every partial against its own target.',
  harmonic: 'F1 against its target, F2 and F3 against 2 × and 3 × the measured F1.',
}

/** Cents with sign and one decimal, using a real minus sign. */
export function formatCents(value: number): string {
  const rounded = Math.round(value * 10) / 10
  if (rounded === 0) return '0.0'
  return `${rounded > 0 ? '+' : '−'}${Math.abs(rounded).toFixed(1)}`
}

const DIRECTION_LABELS: Record<Direction, string> = { sharp: 'Sharp', flat: 'Flat', exact: 'In tune' }

/** Short verdict for one partial: in tune, or which way it is off. */
export function statusLabel(status: Status, deviation: number): string {
  return status === 'good' ? 'In tune' : DIRECTION_LABELS[direction(deviation)]
}

const STATUS_NAMES: Record<Status, string> = { good: 'in tune', slight: 'slightly off', bad: 'off' }
const STATUS_LABELS: Record<Status, string> = { good: 'In tune', slight: 'Slightly off', bad: 'Off' }

/** Status of a whole tone field, as a label. */
export function fieldStatusLabel(status: Status): string {
  return STATUS_LABELS[status]
}

/** Status of a whole tone field in words, for screen readers. */
export function fieldStatusText(status: Status | null | undefined): string {
  return status ? STATUS_NAMES[status] : 'not measured'
}

/** Whether a strike brought a partial nearer to its target; empty if it made no clear difference. */
export function trendLabel(trend: Trend): string {
  if (trend === null) return ''
  return trend === 'closer' ? 'closer' : 'further off'
}

const time = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
const dateTime = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

export function formatTime(timestamp: number): string {
  return time.format(timestamp)
}

export function formatDateTime(timestamp: number): string {
  return dateTime.format(timestamp)
}

const hourMinute = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' })
const shortDateTime = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })

/** Day and time, with the year only when it is not this year. */
export function formatShortDateTime(timestamp: number, now = Date.now()): string {
  const sameYear = new Date(timestamp).getFullYear() === new Date(now).getFullYear()
  return sameYear ? shortDateTime.format(timestamp) : dateTime.format(timestamp)
}

/** Names a session by when it started, so that one left over from another day stands out. */
export function formatSessionName(startedAt: number, now = Date.now()): string {
  const isToday = new Date(startedAt).toDateString() === new Date(now).toDateString()
  return isToday ? `Today’s session, started ${hourMinute.format(startedAt)}` : `Session from ${formatShortDateTime(startedAt, now)}`
}

/** Note name with proper accidentals, e.g. "Bb3" → "B♭3", "C#4" → "C♯4". */
export function formatNote(note: string): string {
  return note.replace(/^([A-G])b/, '$1♭').replace(/^([A-G])#/, '$1♯')
}
