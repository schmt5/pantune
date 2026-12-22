import { describe, expect, it } from 'vitest'
import { analyzeRecording, analyzeStrike } from './analysis'
import { fft } from './fft'
import { mapTriple, partialTargets, shiftCents, type Triple } from './music'
import { findOnset } from './onset'
import { SCALES, scaleNotes } from './scales'
import { targetDeviations } from './status'
import { createRandom, handpanTone, synthesizeStrike } from './synth'

const SAMPLE_RATE = 48000

/** Measured deviation in cents per partial, in display mode Target. */
function measuredDeviations(samples: Float32Array, targets: Triple<number>) {
  const analysis = analyzeStrike(samples, SAMPLE_RATE, targets)
  const frequencies = mapTriple(analysis.partials, (p) => p?.frequency ?? null)
  return { analysis, deviations: targetDeviations(frequencies, targets) }
}

function expectDeviations(actual: Triple<number | null>, expected: Triple<number>, tolerance: number) {
  for (let i = 0; i < 3; i++) {
    expect(actual[i], `F${i + 1}`).not.toBeNull()
    expect(Math.abs((actual[i] as number) - expected[i]), `F${i + 1}`).toBeLessThanOrEqual(tolerance)
  }
}

describe('fft', () => {
  it('finds a pure tone in the right bin', () => {
    const size = 1024
    const re = new Float64Array(size)
    const im = new Float64Array(size)
    for (let n = 0; n < size; n++) re[n] = Math.cos((2 * Math.PI * 37 * n) / size)
    fft(re, im)
    expect(Math.hypot(re[37], im[37])).toBeCloseTo(size / 2, 6)
    expect(Math.hypot(re[36], im[36])).toBeLessThan(1e-6)
  })
})

describe('analyzeStrike with clean synthetic tones', () => {
  const deviations: Triple<number> = [1.2, 7.4, -14]

  for (const scale of SCALES) {
    it(`measures every field of ${scale.name} to within 0.1 cents`, () => {
      for (const note of scaleNotes(scale)) {
        const targets = partialTargets(note)
        const samples = synthesizeStrike({ partials: handpanTone(targets, { deviations }) })
        const result = measuredDeviations(samples, targets)
        expect(result.analysis.matched, note).toBe(true)
        expectDeviations(result.deviations, deviations, 0.1)
      }
    })
  }

  it('measures deviations up to 50 cents', () => {
    const targets = partialTargets('D4')
    for (const deviation of [-50, -25, 25, 50]) {
      const tone = handpanTone(targets, { deviations: [deviation, deviation, deviation] })
      const result = measuredDeviations(synthesizeStrike({ partials: tone }), targets)
      expectDeviations(result.deviations, [deviation, deviation, deviation], 0.1)
    }
  })

  it('works with a 432 Hz reference', () => {
    const targets = partialTargets('C#3', 432)
    const samples = synthesizeStrike({ partials: handpanTone(targets, { deviations: [-3, 2, 9] }) })
    expectDeviations(measuredDeviations(samples, targets).deviations, [-3, 2, 9], 0.1)
  })
})

describe('analyzeStrike with realistic synthetic strikes', () => {
  it('stays within 1 cent with noise, strike click, untuned modes and random phases', () => {
    const random = createRandom(42)
    for (const note of ['C#3', 'D3', 'A3', 'D4', 'G#4', 'C5', 'C#5']) {
      const targets = partialTargets(note)
      const deviations: Triple<number> = [
        (random() - 0.5) * 20,
        (random() - 0.5) * 40,
        (random() - 0.5) * 40,
      ]
      const samples = synthesizeStrike({
        partials: handpanTone(targets, { deviations, otherModes: true, random }),
        noiseLevel: 0.003,
        attackNoise: { amplitude: 0.6, decay: 0.03 },
        seed: Math.floor(random() * 1e9),
      })
      const result = measuredDeviations(samples, targets)
      expect(result.analysis.matched, note).toBe(true)
      expectDeviations(result.deviations, deviations, 1)
    }
  })

  it('stays within 1 cent when the octave field rings along', () => {
    // Striking D4 also excites the D5 field, whose F1 lies close to D4's F2.
    const targets = partialTargets('D4')
    const d5 = partialTargets('D5')
    const partials = [
      ...handpanTone(targets, { deviations: [0, 3, -2] }),
      { frequency: shiftCents(d5[0], 8), amplitude: 0.02, decay: 2 },
    ]
    const result = measuredDeviations(synthesizeStrike({ partials, noiseLevel: 0.002 }), targets)
    expectDeviations(result.deviations, [0, 3, -2], 1)
  })

  it('reports a partial that does not ring as not found, but still matches', () => {
    const targets = partialTargets('A3')
    const tone = handpanTone(targets, { amplitudes: [0.5, 0.25, 0] })
    const { analysis } = measuredDeviations(synthesizeStrike({ partials: tone, noiseLevel: 0.002 }), targets)
    expect(analysis.matched).toBe(true)
    expect(analysis.partials[0]).not.toBeNull()
    expect(analysis.partials[1]).not.toBeNull()
    expect(analysis.partials[2]).toBeNull()
  })
})

describe('analyzeStrike without a matching tone', () => {
  it('does not match when another field was struck', () => {
    const selected = partialTargets('D4')
    const struck = partialTargets('A4')
    const samples = synthesizeStrike({ partials: handpanTone(struck), noiseLevel: 0.002 })
    expect(analyzeStrike(samples, SAMPLE_RATE, selected).matched).toBe(false)
  })

  it('does not match when the octave field was struck and the selected one only rings along', () => {
    // D5 struck while D4 is selected: D4 rings faintly, 40 dB below D5.
    const selected = partialTargets('D4')
    const partials = [
      ...handpanTone(partialTargets('D5')),
      ...handpanTone(selected, { amplitudes: [0.005, 0.0025, 0.0015] }),
    ]
    expect(analyzeStrike(synthesizeStrike({ partials }), SAMPLE_RATE, selected).matched).toBe(false)
  })

  it('does not match when a neighbouring semitone was struck', () => {
    const samples = synthesizeStrike({ partials: handpanTone(partialTargets('A3')), noiseLevel: 0.002 })
    expect(analyzeStrike(samples, SAMPLE_RATE, partialTargets('Bb3')).matched).toBe(false)
  })

  it('does not match when the field is far outside the search window', () => {
    const targets = partialTargets('E4')
    const tone = handpanTone(targets, { deviations: [80, 80, 80] })
    expect(analyzeStrike(synthesizeStrike({ partials: tone }), SAMPLE_RATE, targets).matched).toBe(false)
  })

  it('does not match on noise alone', () => {
    const samples = synthesizeStrike({ partials: [], noiseLevel: 0.05 })
    expect(analyzeStrike(samples, SAMPLE_RATE, partialTargets('D4')).matched).toBe(false)
  })

  it('does not match on a recording that is too short', () => {
    const targets = partialTargets('D4')
    const samples = synthesizeStrike({ partials: handpanTone(targets), duration: 0.8 })
    expect(analyzeStrike(samples, SAMPLE_RATE, targets).matched).toBe(false)
  })
})

describe('onset detection', () => {
  it('finds the strike after a stretch of background noise', () => {
    const targets = partialTargets('F4')
    const samples = synthesizeStrike({
      partials: handpanTone(targets),
      preSilence: 0.73,
      noiseLevel: 0.002,
      attackNoise: { amplitude: 0.6, decay: 0.03 },
    })
    const onset = findOnset(samples, SAMPLE_RATE)
    expect(onset).not.toBeNull()
    expect(Math.abs((onset as number) / SAMPLE_RATE - 0.73)).toBeLessThanOrEqual(0.01)
  })

  it('finds nothing in background noise', () => {
    expect(findOnset(synthesizeStrike({ partials: [], noiseLevel: 0.002 }), SAMPLE_RATE)).toBeNull()
  })

  it('analyses a whole recording end to end', () => {
    const targets = partialTargets('G4')
    const samples = synthesizeStrike({
      partials: handpanTone(targets, { deviations: [2, -4, 6], otherModes: true }),
      duration: 4.5,
      preSilence: 1,
      noiseLevel: 0.002,
      attackNoise: { amplitude: 0.6, decay: 0.03 },
    })
    const { onset, analysis } = analyzeRecording(samples, SAMPLE_RATE, targets)
    expect(onset).not.toBeNull()
    expect(analysis.matched).toBe(true)
    const frequencies = mapTriple(analysis.partials, (p) => p?.frequency ?? null)
    expectDeviations(targetDeviations(frequencies, targets), [2, -4, 6], 1)
  })
})
