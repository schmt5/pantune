import { describe, expect, it } from 'vitest'
import { cents, partialTargets } from '../core/music'
import { testStrike } from '../core/synth'
import { createAnalysisHandler } from './handler'
import type { WorkerResponse } from './protocol'

function setup() {
  const responses: WorkerResponse[] = []
  const handle = createAnalysisHandler((response) => responses.push(response))
  return { responses, handle }
}

function feed(handle: ReturnType<typeof setup>['handle'], samples: Float32Array) {
  for (let offset = 0; offset < samples.length; offset += 1024) {
    // Copies, because the page transfers each batch to the worker.
    handle({ type: 'samples', samples: samples.slice(offset, offset + 1024) })
  }
}

describe('analysis worker handler', () => {
  const targets = partialTargets('E4')
  const strike = testStrike(targets, [3, -6, 8], { sampleRate: 44100, seed: 7 })

  it('detects and analyses strikes once started, with the targets set before', () => {
    const { responses, handle } = setup()
    handle({ type: 'targets', targets })
    handle({ type: 'start', sampleRate: 44100 })
    feed(handle, strike)

    expect(responses.map((r) => r.type)).toEqual(['strike', 'result'])
    const result = responses[1]
    if (result.type !== 'result') throw new Error('expected a result')
    expect(result.targets).toEqual(targets)
    const deviations = result.analysis.partials.map((p, i) => cents(p!.frequency, targets[i]))
    ;[3, -6, 8].forEach((expected, i) => expect(deviations[i]).toBeCloseTo(expected, 0))
  })

  it('ignores samples before start and after stop', () => {
    const { responses, handle } = setup()
    handle({ type: 'targets', targets })
    feed(handle, strike)
    handle({ type: 'start', sampleRate: 44100 })
    handle({ type: 'stop' })
    feed(handle, strike)
    expect(responses).toEqual([])
  })

  it('ignores strikes while no field is selected', () => {
    const { responses, handle } = setup()
    handle({ type: 'start', sampleRate: 44100 })
    handle({ type: 'targets', targets: null })
    feed(handle, strike)
    expect(responses).toEqual([])
  })

  it('analyses simulated strikes and answers with the request id', () => {
    const { responses, handle } = setup()
    handle({ type: 'simulate', id: 42, targets, deviations: [-2, 4, -9], seed: 3 })
    expect(responses).toHaveLength(1)
    const response = responses[0]
    if (response.type !== 'simulated') throw new Error('expected a simulation result')
    expect(response.id).toBe(42)
    expect(response.analysis.matched).toBe(true)
    const deviations = response.analysis.partials.map((p, i) => cents(p!.frequency, targets[i]))
    ;[-2, 4, -9].forEach((expected, i) => expect(deviations[i]).toBeCloseTo(expected, 0))
  })
})
