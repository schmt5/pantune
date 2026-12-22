import { describe, expect, it } from 'vitest'
import { STATUS_THRESHOLDS } from './config'
import { partialTargets, shiftCents } from './music'
import { classify, direction, fieldStatus, partialStatuses, targetDeviations } from './status'

describe('classify', () => {
  const thresholds = { good: 3, slight: 8 }

  it('gives the better status on a threshold', () => {
    expect(classify(3, thresholds)).toBe('good')
    expect(classify(-3, thresholds)).toBe('good')
    expect(classify(3.01, thresholds)).toBe('slight')
    expect(classify(8, thresholds)).toBe('slight')
    expect(classify(-8.01, thresholds)).toBe('bad')
  })
})

describe('direction', () => {
  it('tells sharp from flat', () => {
    expect(direction(1.2)).toBe('sharp')
    expect(direction(-0.1)).toBe('flat')
    expect(direction(0)).toBe('exact')
  })
})

describe('targetDeviations', () => {
  it('compares every partial with its own target', () => {
    const targets = partialTargets('D4')
    // F1 15 cents sharp, F2 and F3 exactly 2x and 3x the measured F1.
    const f1 = shiftCents(targets[0], 15)
    const deviations = targetDeviations([f1, 2 * f1, 3 * f1], targets)
    expect(deviations[0]).toBeCloseTo(15, 10)
    expect(deviations[1]).toBeCloseTo(15, 10)
    expect(deviations[2]).toBeCloseTo(15, 10)
  })

  it('keeps partials that were not found empty', () => {
    const targets = partialTargets('A3')
    expect(targetDeviations([targets[0], null, targets[2]], targets)).toEqual([0, null, 0])
  })
})

describe('partialStatuses', () => {
  it('uses stricter thresholds for F1 than for F2 and F3', () => {
    expect(STATUS_THRESHOLDS[0].good).toBeLessThan(STATUS_THRESHOLDS[1].good)
    expect(partialStatuses([4, 4, 4])).toEqual(['slight', 'good', 'good'])
    expect(partialStatuses([1.2, 7.4, -14])).toEqual(['good', 'slight', 'bad'])
  })
})

describe('fieldStatus', () => {
  it('takes the worst measured partial', () => {
    expect(fieldStatus(['good', 'slight', 'good'])).toBe('slight')
    expect(fieldStatus(['good', 'bad', 'slight'])).toBe('bad')
    expect(fieldStatus(['good', null, 'good'])).toBe('good')
    expect(fieldStatus([null, null, null])).toBeNull()
  })
})
