import { describe, expect, it } from 'vitest'
import { analyzeRecording } from './analysis'
import { type DisplayMode, evaluate } from './evaluate'
import { EXAMPLE_FIELD, EXAMPLE_REFERENCE_PITCH, EXAMPLE_SCALE, EXAMPLE_STRIKES } from './example'
import { mapTriple, partialTargets } from './music'
import { scaleNotes } from './scales'
import { testStrike } from './synth'

const SAMPLE_RATE = 48000

function statuses(mode: DisplayMode) {
  return EXAMPLE_STRIKES.map(({ field, deviations }, seed) => {
    const targets = partialTargets(field, EXAMPLE_REFERENCE_PITCH)
    const samples = testStrike(targets, deviations, { sampleRate: SAMPLE_RATE, seed })
    const { analysis } = analyzeRecording(samples, SAMPLE_RATE, targets)
    return { field, status: evaluate(mapTriple(analysis.partials, (p) => p?.frequency ?? null), targets, mode).status }
  })
}

describe('example session', () => {
  it('has a strike on every field of the scale', () => {
    expect(new Set(EXAMPLE_STRIKES.map((strike) => strike.field))).toEqual(new Set(scaleNotes(EXAMPLE_SCALE)))
  })

  it('shows every status and ends with the tuned field in tune', () => {
    const measured = statuses('target')
    const latest = new Map(measured.map(({ field, status }) => [field, status]))
    expect(Object.fromEntries(latest)).toEqual({
      D3: 'good', A3: 'good', Bb3: 'slight', C4: 'good', D4: 'good', E4: 'bad', F4: 'good', G4: 'slight', A4: 'good',
    })
    expect(measured.filter(({ field }) => field === EXAMPLE_FIELD).map(({ status }) => status)).toEqual([
      'bad', 'bad', 'slight', 'slight', 'good',
    ])
  })
})
