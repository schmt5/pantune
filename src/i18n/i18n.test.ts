import { describe, expect, it } from 'vitest'
import { I18N } from './i18n'

const { de, en } = I18N
const now = new Date(2026, 11, 22, 18, 0).getTime()

describe('formatShortDateTime', () => {
  it('leaves out the year for this year', () => {
    const today = new Date(2026, 11, 22, 16, 45).getTime()
    expect(de.formatShortDateTime(today, now)).toBe('22. Dez., 16:45')
    expect(en.formatShortDateTime(today, now)).toBe('22 Dec, 16:45')
  })

  it('shows the full date for earlier years', () => {
    const lastYear = new Date(2025, 2, 3, 9, 5).getTime()
    expect(de.formatShortDateTime(lastYear, now)).toContain('2025')
    expect(en.formatShortDateTime(lastYear, now)).toContain('2025')
  })
})

describe('formatSessionName', () => {
  it('names a session of the same day by its start time', () => {
    const today = new Date(2026, 11, 22, 8, 54).getTime()
    expect(de.formatSessionName(today, now)).toBe('Heutige Session, begonnen um 08:54')
    expect(en.formatSessionName(today, now)).toBe('Today’s session, started 08:54')
  })

  it('shows the date of a session from another day, even within 24 hours', () => {
    const yesterday = new Date(2026, 11, 21, 23, 10).getTime()
    expect(de.formatSessionName(yesterday, now)).toBe('Session vom 21. Dez., 23:10')
    expect(en.formatSessionName(yesterday, now)).toBe('Session from 21 Dec, 23:10')
  })
})

describe('counts', () => {
  it('use the singular for one strike', () => {
    expect([0, 1, 2].map(de.t.strikes)).toEqual(['0 Schläge', '1 Schlag', '2 Schläge'])
    expect([0, 1, 2].map(en.t.strikes)).toEqual(['0 strikes', '1 strike', '2 strikes'])
  })
})
