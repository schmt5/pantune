import { describe, expect, it } from 'vitest'
import { formatCents, formatNote } from './format'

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
