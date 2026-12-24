import Dexie, { type EntityTable } from 'dexie'
import type { PartialMeasurement } from '../core/analysis'
import type { DisplayMode } from '../core/evaluate'
import type { ReferencePitch, Triple } from '../core/music'
import type { SpectrumOverview, SpectrumWindow } from '../core/spectrum'
import { DEFAULT_LANGUAGE, type Language } from '../i18n/i18n'

export interface Instrument {
  id: number
  name: string
  /** Id of one of the scales in core/scales. */
  scaleId: string
  referencePitch: ReferencePitch
  createdAt: number
  /** Provided by the app, so that visitors can start right away; not created by the user. */
  starter?: boolean
}

/** One tuning appointment on one instrument. */
export interface TuningSession {
  id: number
  instrumentId: number
  startedAt: number
}

export type MeasurementSource = 'microphone' | 'simulation'

/**
 * One strike of one tone field. Stores what was measured (Hz), never cents: cents
 * depend on the display mode and are calculated when shown.
 */
export interface Measurement {
  id: number
  sessionId: number
  /** The struck tone field, e.g. "D4". */
  field: string
  timestamp: number
  /** Reference pitch the targets were based on at the time of the strike. */
  referencePitch: ReferencePitch
  partials: Triple<PartialMeasurement | null>
  /** Spectrum around each partial's target, for the diagram. */
  spectra?: Triple<SpectrumWindow>
  /** Spectrum of the whole tone, for the diagram; missing in strikes measured before it was kept. */
  overview?: SpectrumOverview
  source: MeasurementSource
  /** Developer test strikes only: the deviations the synthetic strike was built with. */
  expectedCents?: Triple<number>
}

export interface Settings {
  language: Language
  displayMode: DisplayMode
  developerMode: boolean
  lastInstrumentId: number | null
  /** The recommendation to install Pantune was put aside. */
  installHintDismissed: boolean
}

export const DEFAULT_SETTINGS: Settings = {
  language: DEFAULT_LANGUAGE,
  displayMode: 'target',
  developerMode: false,
  lastInstrumentId: null,
  installHintDismissed: false,
}

export interface SettingRow<K extends keyof Settings = keyof Settings> {
  key: K
  value: Settings[K]
}

export type PantuneDatabase = Dexie & {
  instruments: EntityTable<Instrument, 'id'>
  sessions: EntityTable<TuningSession, 'id'>
  measurements: EntityTable<Measurement, 'id'>
  settings: EntityTable<SettingRow, 'key'>
}

export function openDatabase(name = 'pantune'): PantuneDatabase {
  const db = new Dexie(name) as PantuneDatabase
  db.version(1).stores({
    instruments: '++id, name',
    sessions: '++id, [instrumentId+startedAt]',
    measurements: '++id, [sessionId+timestamp]',
    settings: 'key',
  })
  return db
}
