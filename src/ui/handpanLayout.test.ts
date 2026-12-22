import { describe, expect, it } from 'vitest'
import { layoutFields, zigzagAngle } from './handpanLayout'

describe('handpan layout', () => {
  it('puts the lowest field at the bottom and zigzags right and left upwards', () => {
    expect([0, 1, 2, 3, 4, 5, 6, 7].map((k) => zigzagAngle(k, 8))).toEqual([
      0, 45, -45, 90, -90, 135, -135, 180,
    ])
  })

  it('places fields on a ring, lower fields bigger', () => {
    const fields = layoutFields(['A3', 'Bb3', 'C4', 'D4', 'E4', 'F4', 'G4', 'A4'])
    const [lowest, second, third] = fields
    const highest = fields[7]
    expect(lowest.x).toBeCloseTo(0)
    expect(lowest.y).toBeGreaterThan(0)
    expect(second.x).toBeGreaterThan(0)
    expect(third.x).toBeLessThan(0)
    expect(highest.y).toBeLessThan(0)
    expect(highest.x).toBeCloseTo(0)
    expect(lowest.ry).toBeGreaterThan(highest.ry)
    const radii = fields.map((f) => Math.hypot(f.x, f.y))
    radii.forEach((r) => expect(r).toBeCloseTo(radii[0]))
  })

  it('keeps neighbouring fields apart', () => {
    const fields = layoutFields(['A3', 'Bb3', 'C4', 'D4', 'E4', 'F4', 'G4', 'A4'])
    const byAngle = [...fields].sort((a, b) => a.angle - b.angle)
    for (let i = 1; i < byAngle.length; i++) {
      const a = byAngle[i - 1]
      const b = byAngle[i]
      expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(a.rx + b.rx)
    }
  })
})
