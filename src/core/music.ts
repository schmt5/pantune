/** Three values, one per partial: index 0 = F1, 1 = F2, 2 = F3. */
export type Triple<T> = readonly [T, T, T]

export const PARTIAL_LABELS: Triple<string> = ['F1', 'F2', 'F3']

export function mapTriple<T, U>(values: Triple<T>, fn: (value: T, index: number) => U): Triple<U> {
  return [fn(values[0], 0), fn(values[1], 1), fn(values[2], 2)]
}

export type ReferencePitch = 440 | 432

const PITCH_CLASSES: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }

/** MIDI note number of a note name such as "D4", "C#3" or "Bb3". */
export function noteToMidi(note: string): number {
  const match = /^([A-G])([#b]?)(-?\d)$/.exec(note)
  if (!match) throw new Error(`Invalid note name: ${note}`)
  const [, letter, accidental, octave] = match
  const offset = accidental === '#' ? 1 : accidental === 'b' ? -1 : 0
  return (Number(octave) + 1) * 12 + PITCH_CLASSES[letter] + offset
}

/** Equal-tempered frequency in Hz, relative to the reference pitch of A4. */
export function noteFrequency(note: string, reference: ReferencePitch = 440): number {
  return reference * 2 ** ((noteToMidi(note) - 69) / 12)
}

/**
 * Target frequencies of the three tuned partials of a tone field.
 * The ratio is exactly 1:2:3; F3 is not the tempered note an octave and a fifth up.
 */
export function partialTargets(note: string, reference: ReferencePitch = 440): Triple<number> {
  const f1 = noteFrequency(note, reference)
  return [f1, 2 * f1, 3 * f1]
}

/** Interval from reference to measured in cents (positive = measured is higher). */
export function cents(measured: number, reference: number): number {
  return 1200 * Math.log2(measured / reference)
}

/** Shift a frequency by a number of cents. */
export function shiftCents(frequency: number, deviation: number): number {
  return frequency * 2 ** (deviation / 1200)
}
