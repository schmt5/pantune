import { describe, expect, it } from 'vitest'
import { cents, partialTargets, type Triple } from './music'
import { type ListenerEvent, StrikeListener } from './strikeListener'
import { handpanTone, synthesizeStrike } from './synth'

const SAMPLE_RATE = 48000
const ATTACK = { amplitude: 0.6, decay: 0.03 }
/** Fades fast enough that a strike shortly after stands out from the ringing tone. */
const SHORT_DECAYS: Triple<number> = [0.8, 0.6, 0.5]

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

  it('keeps listening after a result and measures the next strike', () => {
    const first = synthesizeStrike({
      partials: handpanTone(targets, { deviations: [10, 10, 10] }),
      duration: 8.5,
      preSilence: 0.5,
      noiseLevel: 0.002,
      attackNoise: ATTACK,
      seed: 1,
    })
    const second = synthesizeStrike({
      partials: handpanTone(targets, { deviations: [-4, -4, -4] }),
      duration: 8.5,
      preSilence: 5,
      attackNoise: ATTACK,
      seed: 2,
    })
    const events = listen(mix(first, second), targets)
    expect(events.map((e) => e.type)).toEqual(['strike', 'result', 'strike', 'result'])
    expect(resultDeviations(events[1])[0]).toBeCloseTo(10, 0)
    // The first strike still rings faintly under the second.
    expect(Math.abs((resultDeviations(events[3])[0] as number) - -4)).toBeLessThan(1.5)
  })

  it.each([
    ['another field', handpanTone(partialTargets('A4'))],
    ['a noise', []],
  ])('does not take %s for a strike while the selected field still rings', (_, partials) => {
    const strike = synthesizeStrike({
      partials: handpanTone(targets, { decays: [4, 3, 2] }),
      duration: 8.5,
      preSilence: 0.5,
      noiseLevel: 0.002,
      attackNoise: ATTACK,
      seed: 1,
    })
    const other = synthesizeStrike({ partials, duration: 8.5, preSilence: 5, attackNoise: ATTACK, seed: 2 })
    const events = listen(mix(strike, other), targets)
    expect(events.map((e) => e.type)).toEqual(['strike', 'result', 'strike', 'result'])
    expect(events.map((e) => e.type === 'result' && e.analysis.matched)).toEqual([false, true, false, false])
  })

  it('still measures a strike when a noise follows while it rings', () => {
    const strike = synthesizeStrike({
      partials: handpanTone(targets, { deviations: [3, 3, 3] }),
      duration: 5.5,
      preSilence: 0.5,
      noiseLevel: 0.002,
      attackNoise: ATTACK,
      seed: 1,
    })
    const noise = synthesizeStrike({
      partials: [],
      duration: 5.5,
      preSilence: 1.5,
      attackNoise: { amplitude: 2, decay: 0.05 },
      seed: 2,
    })
    const events = listen(mix(strike, noise), targets)
    expect(events.map((e) => e.type)).toEqual(['strike', 'strike', 'result'])
    expect(resultDeviations(events[2])[0]).toBeCloseTo(3, 0)
  })

  it('measures every strike when they follow each other before the analysis is complete', () => {
    const strikes = [0, 1, 2, 3, 4].map((i) =>
      synthesizeStrike({
        partials: handpanTone(targets, { deviations: [4, 4, 4], decays: SHORT_DECAYS }),
        duration: 11,
        preSilence: 0.5 + i * 1.5,
        noiseLevel: i === 0 ? 0.002 : 0,
        attackNoise: ATTACK,
        seed: i + 1,
      }),
    )
    const results = listen(mix(...strikes), targets).filter((e) => e.type === 'result')
    expect(results).toHaveLength(5)
    for (const result of results) expect(Math.abs((resultDeviations(result)[0] as number) - 4)).toBeLessThan(1)
  })

  it('replaces a strike that is struck again before it has rung long enough', () => {
    const first = synthesizeStrike({
      partials: handpanTone(targets, { deviations: [10, 10, 10], decays: SHORT_DECAYS }),
      duration: 5.5,
      preSilence: 0.5,
      noiseLevel: 0.002,
      attackNoise: ATTACK,
      seed: 1,
    })
    const second = synthesizeStrike({
      partials: handpanTone(targets, { deviations: [-4, -4, -4] }),
      duration: 5.5,
      preSilence: 1.3,
      attackNoise: ATTACK,
      seed: 2,
    })
    // The first strike (+10 cents) still rings faintly under the second (-4 cents),
    // so the result is not exact, but it must clearly be the second strike's.
    const events = listen(mix(first, second), targets)
    expect(events.map((e) => e.type)).toEqual(['strike', 'strike', 'result'])
    expect(events.map((e) => e.type === 'strike' && e.interrupted)).toEqual([false, true, false])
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
