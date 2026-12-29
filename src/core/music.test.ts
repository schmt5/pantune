import { describe, expect, it } from 'vitest'
import { cents, noteFrequency, noteToMidi, partialTargets, shiftCents } from './music'
import { findScale, type Scale, SCALES, scaleNotes } from './scales'

describe('noteFrequency', () => {
  it('uses A4 as reference pitch', () => {
    expect(noteFrequency('A4')).toBe(440)
    expect(noteFrequency('A4', 432)).toBe(432)
  })

  it('computes equal-tempered frequencies', () => {
    expect(noteFrequency('D4')).toBeCloseTo(293.665, 3)
    expect(noteFrequency('C#3')).toBeCloseTo(138.591, 3)
    expect(noteFrequency('Bb3')).toBeCloseTo(233.082, 3)
    expect(noteFrequency('C5')).toBeCloseTo(523.251, 3)
  })

  it('treats sharps and flats of the same key alike', () => {
    expect(noteToMidi('A#3')).toBe(noteToMidi('Bb3'))
  })

  it('rejects invalid note names', () => {
    expect(() => noteToMidi('H4')).toThrow()
    expect(() => noteToMidi('D')).toThrow()
  })
})

describe('partialTargets', () => {
  it('uses the exact ratio 1:2:3', () => {
    const [f1, f2, f3] = partialTargets('D4')
    expect(f1).toBeCloseTo(293.665, 3)
    expect(f2).toBeCloseTo(587.330, 3)
    expect(f3).toBeCloseTo(880.994, 3)
  })
})

describe('cents', () => {
  it('measures intervals', () => {
    expect(cents(880, 440)).toBeCloseTo(1200, 10)
    expect(cents(440, 440)).toBe(0)
    expect(cents(noteFrequency('A#4'), 440)).toBeCloseTo(100, 10)
    expect(cents(shiftCents(300, -7.5), 300)).toBeCloseTo(-7.5, 10)
  })
})

describe('SCALES', () => {
  it('has five 9-note scales whose notes rise from the ding', () => {
    expect(SCALES).toHaveLength(5)
    for (const scale of SCALES) {
      const frequencies = scaleNotes(scale).map((note) => noteFrequency(note))
      expect(frequencies).toHaveLength(9)
      for (let i = 1; i < frequencies.length; i++) {
        expect(frequencies[i]).toBeGreaterThan(frequencies[i - 1])
      }
    }
  })

  it('has the F Pygmy one semitone below the F# Pygmy', () => {
    const midi = (id: string) => scaleNotes(findScale(id) as Scale).map(noteToMidi)
    expect(midi('f-pygmy')).toEqual(midi('f-sharp-pygmy').map((note) => note - 1))
  })
})
