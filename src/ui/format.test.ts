import { describe, expect, it } from 'vitest'
import { fieldStatusLabel, formatCents, formatNote, formatShortDateTime } from './format'

describe('formatCents', () => {
  it('signs every value and uses a real minus sign', () => {
    expect(formatCents(6.14)).toBe('+6.1')
    expect(formatCents(-0.46)).toBe('−0.5')
  })
})

describe('formatNote', () => {
  it('shows flats and sharps as music signs', () => {
    expect(formatNote('Bb3')).toBe('B♭3')
    expect(formatNote('F#4')).toBe('F♯4')
    expect(formatNote('D Kurd')).toBe('D Kurd')
  })
})

describe('formatShortDateTime', () => {
  const now = new Date(2026, 11, 22, 18, 0).getTime()

  it('leaves out the year for this year', () => {
    expect(formatShortDateTime(new Date(2026, 11, 22, 16, 45).getTime(), now)).toBe('22 Dec, 16:45')
  })

  it('shows the full date for earlier years', () => {
    expect(formatShortDateTime(new Date(2025, 2, 3, 9, 5).getTime(), now)).toContain('2025')
  })
})

describe('fieldStatusLabel', () => {
  it('names every status', () => {
    expect(fieldStatusLabel('good')).toBe('In tune')
    expect(fieldStatusLabel('slight')).toBe('Slightly off')
    expect(fieldStatusLabel('bad')).toBe('Off')
  })
})
