import { describe, expect, it } from 'vitest'
import { cents, partialTargets, type Triple } from './music'
import { type ListenerEvent, StrikeListener } from './strikeListener'
import { handpanTone, synthesizeStrike } from './synth'

const SAMPLE_RATE = 48000
const ATTACK = { amplitude: 0.6, decay: 0.03 }

/** Feeds samples in chunks of the size a microphone worklet delivers. */
function listen(samples: Float32Array, targets: Triple<number> | null, chunkSize = 1024) {
  const events: ListenerEvent[] = []
  const listener = new StrikeListener(SAMPLE_RATE, (event) => events.push(event))
  listener.setTargets(targets)
  for (let offset = 0; offset < samples.length; offset += chunkSize) {
    listener.process(samples.subarray(offset, offset + chunkSize))
  }
  return events
}

function mix(...signals: Float32Array[]): Float32Array {
  const result = new Float32Array(Math.max(...signals.map((s) => s.length)))
  for (const signal of signals) for (let i = 0; i < signal.length; i++) result[i] += signal[i]
  return result
}

function resultDeviations(event: ListenerEvent | undefined) {
  if (event?.type !== 'result') throw new Error('expected a result event')
  return event.analysis.partials.map((p, i) => (p ? cents(p.frequency, event.targets[i]) : null))
}

describe('StrikeListener', () => {
  const targets = partialTargets('D4')

  it('reports a strike and then its result', () => {
    const samples = synthesizeStrike({
      partials: handpanTone(targets, { deviations: [2, -5, 9], otherModes: true }),
      duration: 4,
      preSilence: 0.6,
      noiseLevel: 0.002,
      attackNoise: ATTACK,
    })
    const events = listen(samples, targets, 128)
    expect(events.map((e) => e.type)).toEqual(['strike', 'result'])
    const deviations = resultDeviations(events[1])
    ;[2, -5, 9].forEach((expected, i) => expect(deviations[i]).toBeCloseTo(expected, 0))
  })

  it('replaces a strike that is struck again while it is still being measured', () => {
    const first = synthesizeStrike({
      partials: handpanTone(targets, { deviations: [10, 10, 10] }),
      duration: 5.5,
      preSilence: 0.5,
      noiseLevel: 0.002,
      attackNoise: ATTACK,
      seed: 1,
    })
    const second = synthesizeStrike({
      partials: handpanTone(targets, { deviations: [-4, -4, -4] }),
      duration: 5.5,
      preSilence: 2,
      attackNoise: ATTACK,
      seed: 2,
    })
    // The first strike (+10 cents) still rings faintly under the second (-4 cents),
    // so the result is not exact, but it must clearly be the second strike's.
    const events = listen(mix(first, second), targets)
    expect(events.map((e) => e.type)).toEqual(['strike', 'strike', 'result'])
    const [f1] = resultDeviations(events[2])
    expect(Math.abs((f1 as number) - -4)).toBeLessThan(1.5)
  })

  it('ignores strikes while no field is selected', () => {
    const samples = synthesizeStrike({
      partials: handpanTone(targets),
      preSilence: 0.5,
      noiseLevel: 0.002,
      attackNoise: ATTACK,
    })
    expect(listen(samples, null)).toEqual([])
  })

  it('stays quiet on background noise', () => {
    expect(listen(synthesizeStrike({ partials: [], noiseLevel: 0.002 }), targets)).toEqual([])
  })

  it('reports a strike on another field as not matching', () => {
    const samples = synthesizeStrike({
      partials: handpanTone(partialTargets('A4')),
      preSilence: 0.5,
      noiseLevel: 0.002,
      attackNoise: ATTACK,
    })
    const events = listen(samples, targets)
    expect(events.map((e) => e.type)).toEqual(['strike', 'result'])
    expect(events[1].type === 'result' && events[1].analysis.matched).toBe(false)
  })
})
