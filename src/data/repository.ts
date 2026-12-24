import Dexie from 'dexie'
import { DEFAULT_SCALE } from '../core/scales'
import {
  DEFAULT_SETTINGS,
  type Instrument,
  type Measurement,
  type PantuneDatabase,
  type SettingRow,
  type Settings,
  type TuningSession,
} from './db'

export type NewInstrument = Pick<Instrument, 'name' | 'scaleId' | 'referencePitch'>
export type InstrumentChanges = Partial<Pick<Instrument, 'name' | 'referencePitch'>>
export type NewMeasurement = Omit<Measurement, 'id' | 'sessionId'>

/** Instruments sorted by name. */
export async function listInstruments(db: PantuneDatabase): Promise<Instrument[]> {
  const instruments = await db.instruments.toArray()
  return instruments.sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }))
}

export async function createInstrument(
  db: PantuneDatabase,
  data: NewInstrument,
  now = Date.now(),
): Promise<number> {
  return db.instruments.add({ ...data, name: data.name.trim(), createdAt: now })
}

/**
 * The instrument for users without one of their own: an unused starter instrument, created
 * if there is none. Once it was struck, it counts as an instrument of the user.
 */
export async function openStarterInstrument(db: PantuneDatabase, now = Date.now()): Promise<number> {
  return db.transaction('rw', [db.instruments, db.sessions], async () => {
    for (const instrument of await db.instruments.toArray()) {
      if (isUnusedStarter(instrument, await latestSession(db, instrument.id))) return instrument.id
    }
    return db.instruments.add({
      name: 'Handpan',
      scaleId: DEFAULT_SCALE.id,
      referencePitch: 440,
      createdAt: now,
      starter: true,
    })
  })
}

export function isUnusedStarter(instrument: Instrument, lastSession: TuningSession | null | undefined): boolean {
  return instrument.starter === true && !lastSession
}

export async function updateInstrument(
  db: PantuneDatabase,
  id: number,
  changes: InstrumentChanges,
): Promise<void> {
  await db.instruments.update(id, changes.name === undefined ? changes : { ...changes, name: changes.name.trim() })
}

/** Deletes the instrument with all its sessions and measurements. */
export async function deleteInstrument(db: PantuneDatabase, id: number): Promise<void> {
  await db.transaction('rw', [db.instruments, db.sessions, db.measurements, db.settings], async () => {
    const sessionIds = (await sessionsOf(db, id).primaryKeys()) as number[]
    for (const sessionId of sessionIds) await measurementsOf(db, sessionId).delete()
    await db.sessions.bulkDelete(sessionIds)
    await db.instruments.delete(id)
    const last = await db.settings.get('lastInstrumentId')
    if (last?.value === id) await db.settings.put({ key: 'lastInstrumentId', value: null })
  })
}

/** Sessions of an instrument, newest first. */
export async function listSessions(db: PantuneDatabase, instrumentId: number): Promise<TuningSession[]> {
  return sessionsOf(db, instrumentId).reverse().toArray()
}

/** The session that measurements of this instrument currently go to, if any. */
export async function latestSession(
  db: PantuneDatabase,
  instrumentId: number,
): Promise<TuningSession | undefined> {
  return sessionsOf(db, instrumentId).last()
}

/**
 * Starts a new session, which new measurements of the instrument then go to.
 * If the latest session has no measurements yet, it is reused instead.
 */
export async function startSession(
  db: PantuneDatabase,
  instrumentId: number,
  now = Date.now(),
): Promise<number> {
  return db.transaction('rw', [db.sessions, db.measurements], async () => {
    const latest = await latestSession(db, instrumentId)
    if (latest && (await measurementsOf(db, latest.id).count()) === 0) return latest.id
    return db.sessions.add({ instrumentId, startedAt: now })
  })
}

/** Stores a measurement in the latest session of the instrument, starting one if there is none. */
export async function recordMeasurement(
  db: PantuneDatabase,
  instrumentId: number,
  data: NewMeasurement,
): Promise<Measurement> {
  return db.transaction('rw', [db.sessions, db.measurements], async () => {
    const latest = await latestSession(db, instrumentId)
    const sessionId = latest?.id ?? (await db.sessions.add({ instrumentId, startedAt: data.timestamp }))
    const id = await db.measurements.add({ ...data, sessionId })
    return { ...data, id, sessionId }
  })
}

/** Measurements of a session, oldest first. */
export async function sessionMeasurements(
  db: PantuneDatabase,
  sessionId: number,
): Promise<Measurement[]> {
  return measurementsOf(db, sessionId).toArray()
}

export async function deleteMeasurement(db: PantuneDatabase, id: number): Promise<void> {
  await db.measurements.delete(id)
}

export async function loadSettings(db: PantuneDatabase): Promise<Settings> {
  const rows = await db.settings.toArray()
  const settings: Settings = { ...DEFAULT_SETTINGS }
  for (const row of rows) Object.assign(settings, { [row.key]: row.value })
  return settings
}

export async function saveSetting<K extends keyof Settings>(
  db: PantuneDatabase,
  key: K,
  value: Settings[K],
): Promise<void> {
  await db.settings.put({ key, value } as SettingRow)
}

function sessionsOf(db: PantuneDatabase, instrumentId: number) {
  return db.sessions
    .where('[instrumentId+startedAt]')
    .between([instrumentId, Dexie.minKey], [instrumentId, Dexie.maxKey])
}

function measurementsOf(db: PantuneDatabase, sessionId: number) {
  return db.measurements
    .where('[sessionId+timestamp]')
    .between([sessionId, Dexie.minKey], [sessionId, Dexie.maxKey])
}
