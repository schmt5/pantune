export interface FieldPlacement {
  note: string
  /** Centre in diagram units; (0, 0) is the middle of the ding, y grows towards the player. */
  x: number
  y: number
  /** Angle from the bottom of the instrument in degrees; positive is to the player's right. */
  angle: number
  /** Half width across and half length along the radius. */
  rx: number
  ry: number
}

export const SHELL_RADIUS = 150
export const DING_RADIUS = 44
const RING_RADIUS = 103
const FIELD_RX = 27
const FIELD_RY = 33
/** The highest field is this much smaller than the lowest. */
const SIZE_FALLOFF = 0.28

/**
 * Angle of the k-th tone field from the bottom: the lowest at the bottom on the player's
 * side, then alternating right and left upwards (zigzag).
 */
export function zigzagAngle(k: number, count: number): number {
  const step = 360 / count
  if (k === 0) return 0
  const side = k % 2 === 1 ? 1 : -1
  return side * Math.ceil(k / 2) * step
}

/** Positions of the tone fields around the ding, from low to high. */
export function layoutFields(fields: readonly string[]): FieldPlacement[] {
  const count = fields.length
  return fields.map((note, k) => {
    const angle = zigzagAngle(k, count)
    const radians = (angle * Math.PI) / 180
    const size = 1 - (SIZE_FALLOFF * k) / Math.max(1, count - 1)
    return {
      note,
      x: RING_RADIUS * Math.sin(radians),
      y: RING_RADIUS * Math.cos(radians),
      angle,
      rx: FIELD_RX * size,
      ry: FIELD_RY * size,
    }
  })
}
