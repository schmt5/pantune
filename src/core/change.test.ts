import { describe, expect, it } from 'vitest'
import { changesBetween } from './change'

describe('changesBetween', () => {
  it('tells how far each partial moved and whether that brought it closer', () => {
    expect(changesBetween([10, -4, 2], [4, -9, 2.5])).toEqual([
      { moved: -6, trend: 'closer' },
      { moved: -5, trend: 'further' },
      { moved: 0.5, trend: null },
    ])
  })

  it('judges a partial that crossed its target by the distance, not by the movement', () => {
    expect(changesBetween([5, 3, 6], [-2, -8, -6])).toEqual([
      { moved: -7, trend: 'closer' },
      { moved: -11, trend: 'further' },
      { moved: -12, trend: null },
    ])
  })

  it('does not call a partial further off while it is still in tune', () => {
    expect(changesBetween([0, 0, 0], [2.5, -5, 5.5]).map((change) => change?.trend)).toEqual([null, null, 'further'])
  })

  it('has no change for a partial missing in one of the strikes', () => {
    expect(changesBetween([1, null, 3], [1, 2, null])).toEqual([{ moved: 0, trend: null }, null, null])
  })
})
