import 'fake-indexeddb/auto'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { openDatabase, type PantuneDatabase } from './db'
import {
  createInstrument,
  deleteInstrument,
  deleteMeasurement,
  isUnusedStarter,
  latestSession,
  listInstruments,
  listSessions,
  loadSettings,
  type NewMeasurement,
  openStarterInstrument,
  recordMeasurement,
  saveSetting,
  sessionMeasurements,
  startSession,
  updateInstrument,
} from './repository'

let db: PantuneDatabase
let databaseCount = 0

beforeEach(async () => {
  db = openDatabase(`pantune-test-${++databaseCount}`)
  await db.open()
})

afterEach(async () => {
  await db.delete()
})

function strike(field: string, timestamp: number): NewMeasurement {
  return {
    field,
    timestamp,
    referencePitch: 440,
    partials: [
      { frequency: 293.7, amplitude: 0.4, snrDb: 60 },
      { frequency: 587.3, amplitude: 0.2, snrDb: 50 },
      null,
    ],
    source: 'microphone',
  }
}

async function kurd(name = 'Kurd') {
  return createInstrument(db, { name, scaleId: 'd-kurd', referencePitch: 440 }, 1000)
}

describe('instruments', () => {
  it('are listed by name, case-insensitively', async () => {
    await kurd('zeta')
    await kurd('Alpha')
    await kurd('beta')
    expect((await listInstruments(db)).map((i) => i.name)).toEqual(['Alpha', 'beta', 'zeta'])
  })

  it('keep their scale, reference and creation time and trim the name', async () => {
    const id = await createInstrument(db, { name: '  Studio  ', scaleId: 'f-sharp-pygmy', referencePitch: 432 }, 5)
    expect(await db.instruments.get(id)).toEqual({
      id,
      name: 'Studio',
      scaleId: 'f-sharp-pygmy',
      referencePitch: 432,
      createdAt: 5,
    })
  })

  it('can be renamed and get a new reference pitch', async () => {
    const id = await kurd()
    await updateInstrument(db, id, { name: ' Renamed ', referencePitch: 432 })
    expect(await db.instruments.get(id)).toMatchObject({ name: 'Renamed', referencePitch: 432 })
  })

  it('are deleted with all their sessions and measurements, and nothing else', async () => {
    const doomed = await kurd('doomed')
    const kept = await kurd('kept')
    await recordMeasurement(db, doomed, strike('D4', 1))
    await startSession(db, doomed, 2)
    await recordMeasurement(db, doomed, strike('A3', 3))
    await recordMeasurement(db, kept, strike('D4', 4))
    await saveSetting(db, 'lastInstrumentId', doomed)

    await deleteInstrument(db, doomed)

    expect(await db.instruments.toCollection().primaryKeys()).toEqual([kept])
    expect(await db.sessions.count()).toBe(1)
    expect((await db.measurements.toArray()).map((m) => m.timestamp)).toEqual([4])
    expect((await loadSettings(db)).lastInstrumentId).toBeNull()
  })
})

describe('sessions', () => {
  it('start with the first measurement of an instrument', async () => {
    const id = await kurd()
    expect(await latestSession(db, id)).toBeUndefined()
    const measurement = await recordMeasurement(db, id, strike('D4', 100))
    const session = await latestSession(db, id)
    expect(session).toEqual({ id: measurement.sessionId, instrumentId: id, startedAt: 100 })
  })

  it('collect measurements until a new session is started', async () => {
    const id = await kurd()
    const first = await recordMeasurement(db, id, strike('D4', 100))
    const second = await recordMeasurement(db, id, strike('A3', 200))
    expect(second.sessionId).toBe(first.sessionId)

    const next = await startSession(db, id, 300)
    const third = await recordMeasurement(db, id, strike('D4', 400))
    expect(third.sessionId).toBe(next)
    expect((await sessionMeasurements(db, first.sessionId)).map((m) => m.field)).toEqual(['D4', 'A3'])
    expect((await sessionMeasurements(db, next)).map((m) => m.field)).toEqual(['D4'])
  })

  it('are not started twice while the latest one is still empty', async () => {
    const id = await kurd()
    const first = await startSession(db, id, 100)
    expect(await startSession(db, id, 200)).toBe(first)
    expect(await db.sessions.count()).toBe(1)
  })

  it('are listed newest first, per instrument', async () => {
    const id = await kurd()
    const other = await kurd('other')
    await recordMeasurement(db, id, strike('D4', 100))
    await startSession(db, id, 200)
    await recordMeasurement(db, other, strike('D4', 150))
    expect((await listSessions(db, id)).map((s) => s.startedAt)).toEqual([200, 100])
  })
})

describe('measurements', () => {
  it('are stored with their measured frequencies and listed oldest first', async () => {
    const id = await kurd()
    await recordMeasurement(db, id, strike('A3', 300))
    const first = await recordMeasurement(db, id, strike('D4', 200))
    const [a, b] = await sessionMeasurements(db, first.sessionId)
    expect([a.timestamp, b.timestamp]).toEqual([200, 300])
    expect(a).toEqual({ ...strike('D4', 200), id: first.id, sessionId: first.sessionId })
  })

  it('can be deleted one by one', async () => {
    const id = await kurd()
    const first = await recordMeasurement(db, id, strike('D4', 1))
    await recordMeasurement(db, id, strike('D4', 2))
    await deleteMeasurement(db, first.id)
    expect((await sessionMeasurements(db, first.sessionId)).map((m) => m.timestamp)).toEqual([2])
  })
})

describe('starter instrument', () => {
  it('is a D Kurd in 440 Hz and is created only once', async () => {
    const [first, second] = await Promise.all([openStarterInstrument(db, 5), openStarterInstrument(db, 6)])
    expect(second).toBe(first)
    expect(await db.instruments.toArray()).toEqual([
      { id: first, name: 'Handpan', scaleId: 'd-kurd', referencePitch: 440, createdAt: 5, starter: true },
    ])
  })

  it('counts as an instrument of the user once it was struck', async () => {
    const id = await openStarterInstrument(db)
    const instrument = (await db.instruments.get(id))!
    expect(isUnusedStarter(instrument, await latestSession(db, id))).toBe(true)
    await recordMeasurement(db, id, strike('D4', 1))
    expect(isUnusedStarter(instrument, await latestSession(db, id))).toBe(false)
    expect(await openStarterInstrument(db)).not.toBe(id)
  })

  it('is never mistaken for an instrument the user created', async () => {
    const own = await kurd()
    expect(isUnusedStarter((await db.instruments.get(own))!, undefined)).toBe(false)
    expect(await openStarterInstrument(db)).not.toBe(own)
  })
})

describe('settings', () => {
  it('have defaults and remember changes', async () => {
    expect(await loadSettings(db)).toEqual({
      language: 'de',
      displayMode: 'target',
      developerMode: false,
      lastInstrumentId: null,
      installHintDismissed: false,
    })
    await saveSetting(db, 'language', 'en')
    await saveSetting(db, 'displayMode', 'harmonic')
    await saveSetting(db, 'developerMode', true)
    await saveSetting(db, 'lastInstrumentId', 7)
    expect(await loadSettings(db)).toEqual({
      language: 'en',
      displayMode: 'harmonic',
      developerMode: true,
      lastInstrumentId: 7,
      installHintDismissed: false,
    })
  })
})
