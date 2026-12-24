import { useLiveQuery } from 'dexie-react-hooks'
import { openDatabase, type Settings } from './db'
import { loadSettings, saveSetting } from './repository'

/** The app's database. Tests open their own with openDatabase(). */
export const db = openDatabase()

/** Current settings; undefined while they are loading. */
export function useSettings(): Settings | undefined {
  return useLiveQuery(() => loadSettings(db), [])
}

export function updateSetting<K extends keyof Settings>(key: K, value: Settings[K]): Promise<void> {
  return saveSetting(db, key, value)
}

let persistenceRequested = false

/**
 * Asks the browser to keep Pantune's data even when storage runs low. Browsers decide
 * on their own (e.g. Chrome grants it for installed apps), so this is a request.
 * Asks once per visit at most, because some browsers pass the question on to the user.
 */
export async function requestPersistentStorage(): Promise<boolean> {
  if (!navigator.storage?.persist) return false
  if (await navigator.storage.persisted()) return true
  if (persistenceRequested) return false
  persistenceRequested = true
  return navigator.storage.persist()
}
