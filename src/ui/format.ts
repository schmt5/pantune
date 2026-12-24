/** Cents with sign and one decimal, using a real minus sign. */
export function formatCents(value: number): string {
  const rounded = Math.round(value * 10) / 10
  if (rounded === 0) return '0.0'
  return `${rounded > 0 ? '+' : '−'}${Math.abs(rounded).toFixed(1)}`
}

/** Note name with proper accidentals, e.g. "Bb3" → "B♭3", "C#4" → "C♯4". */
export function formatNote(note: string): string {
  return note.replace(/^([A-G])b/, '$1♭').replace(/^([A-G])#/, '$1♯')
}
