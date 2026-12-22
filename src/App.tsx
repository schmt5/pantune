import { useEffect, useState } from 'react'
import { db, useSettings } from './data/store'
import { InstrumentsPage } from './ui/InstrumentsPage'
import { navigate, routeHref, useRoute } from './ui/router'
import { SessionPage } from './ui/SessionPage'
import { SessionsPage } from './ui/SessionsPage'
import { SettingsDialog } from './ui/SettingsDialog'
import { TuningPage } from './ui/TuningPage'
import { UpdateBanner } from './ui/UpdateBanner'
import { useTuner } from './ui/useTuner'

export default function App() {
  const route = useRoute()
  const settings = useSettings()
  const tuner = useTuner()
  const [settingsOpen, setSettingsOpen] = useState(false)

  // Opening the app without a page goes straight back to the last instrument.
  const lastInstrumentId = settings?.lastInstrumentId
  useEffect(() => {
    if (route.page !== 'start' || lastInstrumentId === undefined) return
    let active = true
    void (async () => {
      const instrument = lastInstrumentId === null ? undefined : await db.instruments.get(lastInstrumentId)
      if (!active) return
      navigate(instrument ? { page: 'tune', instrumentId: instrument.id } : { page: 'instruments' }, { replace: true })
    })()
    return () => {
      active = false
    }
  }, [route.page, lastInstrumentId])

  return (
    <div className="app">
      <header className="topbar">
        <a className="topbar__brand" href={routeHref({ page: 'instruments' })}>
          Pantune
        </a>
        <div className="topbar__actions">
          {tuner.mic.kind === 'on' && (
            <span className="listening" role="status">
              <span className="listening__dot" aria-hidden="true" />
              Listening
            </span>
          )}
          <button type="button" className="button button--quiet" onClick={() => setSettingsOpen(true)}>
            Settings
          </button>
        </div>
      </header>

      <main className="app__main">
        {settings === undefined ? null : route.page === 'instruments' ? (
          <InstrumentsPage settings={settings} />
        ) : route.page === 'tune' ? (
          <TuningPage key={route.instrumentId} instrumentId={route.instrumentId} tuner={tuner} settings={settings} />
        ) : route.page === 'sessions' ? (
          <SessionsPage instrumentId={route.instrumentId} settings={settings} />
        ) : route.page === 'session' ? (
          <SessionPage
            key={route.sessionId}
            instrumentId={route.instrumentId}
            sessionId={route.sessionId}
            settings={settings}
          />
        ) : null}
      </main>

      <UpdateBanner />
      {settingsOpen && settings && <SettingsDialog settings={settings} onClose={() => setSettingsOpen(false)} />}
    </div>
  )
}
