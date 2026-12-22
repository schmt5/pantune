import { describe, expect, it } from 'vitest'
import { evaluate } from './evaluate'
import { partialTargets, shiftCents } from './music'

describe('evaluate', () => {
  const targets = partialTargets('D4')
  // F1 is 6 cents sharp; F2 and F3 are exact multiples of that sharp F1.
  const f1 = shiftCents(targets[0], 6)
  const measured = [f1, 2 * f1, 3 * f1] as const

  it('compares every partial with its own target in Target mode', () => {
    const { deviations, statuses, status } = evaluate(measured, targets, 'target')
    deviations.forEach((d) => expect(d).toBeCloseTo(6, 6))
    expect(statuses).toEqual(['slight', 'slight', 'slight'])
    expect(status).toBe('slight')
  })

  it('compares F2 and F3 with multiples of the measured F1 in Harmonic mode', () => {
    const { references, deviations, statuses, status } = evaluate(measured, targets, 'harmonic')
    expect(references).toEqual([targets[0], 2 * f1, 3 * f1])
    expect(deviations[0]).toBeCloseTo(6, 6)
    expect(deviations[1]).toBeCloseTo(0, 6)
    expect(deviations[2]).toBeCloseTo(0, 6)
    expect(statuses).toEqual(['slight', 'good', 'good'])
    expect(status).toBe('slight')
  })

  it('keeps missing partials empty', () => {
    const { deviations, statuses, status } = evaluate([targets[0], null, null], targets, 'harmonic')
    expect(deviations).toEqual([0, null, null])
    expect(statuses).toEqual(['good', null, null])
    expect(status).toBe('good')
  })

  it('falls back to the targets in Harmonic mode when F1 is missing', () => {
    const { references } = evaluate([null, targets[1], null], targets, 'harmonic')
    expect(references).toEqual(targets)
  })
})
