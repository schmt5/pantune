export interface Scale {
  id: string
  name: string
  /** The central, lowest tone field. */
  ding: string
  /** The tone fields around the ding, from low to high. */
  fields: readonly string[]
}

/** Common 9-note layouts (ding + 8 tone fields), see docs/spec-phase-1.md. */
export const SCALES: readonly Scale[] = [
  {
    id: 'd-kurd',
    name: 'D Kurd',
    ding: 'D3',
    fields: ['A3', 'Bb3', 'C4', 'D4', 'E4', 'F4', 'G4', 'A4'],
  },
  {
    id: 'c-sharp-kurd',
    name: 'C# Kurd',
    ding: 'C#3',
    fields: ['G#3', 'A3', 'B3', 'C#4', 'D#4', 'E4', 'F#4', 'G#4'],
  },
  {
    id: 'd-celtic',
    name: 'D Celtic',
    ding: 'D3',
    fields: ['A3', 'C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'C5'],
  },
  {
    id: 'f-sharp-pygmy',
    name: 'F# Pygmy',
    ding: 'F#3',
    fields: ['G#3', 'A3', 'C#4', 'E4', 'F#4', 'G#4', 'A4', 'C#5'],
  },
  {
    id: 'f-pygmy',
    name: 'F Pygmy',
    ding: 'F3',
    fields: ['G3', 'Ab3', 'C4', 'Eb4', 'F4', 'G4', 'Ab4', 'C5'],
  },
]

/** The most common scale, preselected for new instruments. */
export const DEFAULT_SCALE = SCALES[0]

/** All notes of a scale, ding first. */
export function scaleNotes(scale: Scale): string[] {
  return [scale.ding, ...scale.fields]
}

export function findScale(id: string): Scale | undefined {
  return SCALES.find((scale) => scale.id === id)
}
