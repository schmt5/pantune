import { useEffect, useState } from 'react'
import { EXAMPLE_REFERENCE_PITCH, EXAMPLE_SCALE } from './core/example'
import { createInstrument, type NewInstrument } from './data/repository'
import { db, requestPersistentStorage, useSettings } from './data/store'
import { I18nContext } from './i18n/context'
import { DEFAULT_LANGUAGE, I18N } from './i18n/i18n'
import { About } from './ui/About'
import { InstrumentDialog } from './ui/InstrumentDialog'
import { ExamplePage } from './ui/ExamplePage'
import { InstrumentTitle, TopbarTitle } from './ui/InstrumentTitle'
import { InstrumentsPage } from './ui/InstrumentsPage'
import { LanguageSelect } from './ui/LanguageSelect'
import { MakerLink } from './ui/MakerLink'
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
  const [addingInstrument, setAddingInstrument] = useState(false)
  const i18n = I18N[settings?.language ?? DEFAULT_LANGUAGE]
  const { language, t } = i18n

  // Lets the browser pronounce and hyphenate correctly, and not offer to translate the page.
  useEffect(() => {
    document.documentElement.lang = language
    document.title = t.pageTitle
  }, [language, t])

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

  async function addInstrument(data: NewInstrument) {
    const instrumentId = await createInstrument(db, data)
    setAddingInstrument(false)
    void requestPersistentStorage()
    navigate({ page: 'tune', instrumentId })
  }

  return (
    <I18nContext value={i18n}>
      <div className="app">
        <header className="topbar">
          <a className="topbar__brand" href={routeHref({ page: 'instruments' })} title={t.topbar.allInstruments}>
            <img className="topbar__logo" src="/favicon.svg" alt="" width="24" height="24" />
            <span className="topbar__app">Pantune</span>
          </a>
          {route.page === 'tune' && <InstrumentTitle instrumentId={route.instrumentId} />}
          {route.page === 'example' && (
            <TopbarTitle name={t.example.name} scale={EXAMPLE_SCALE} referencePitch={EXAMPLE_REFERENCE_PITCH} />
          )}
          <div className="topbar__actions">
            {tuner.mic.kind === 'on' && route.page !== 'tune' && (
              <span className="listening" role="status">
                <span className="listening__dot" aria-hidden="true" />
                {t.topbar.listening}
                <button type="button" className="link-button" onClick={tuner.stop}>
                  {t.topbar.stop}
                </button>
              </span>
            )}
            <button type="button" className="button button--primary topbar__new" onClick={() => setAddingInstrument(true)}>
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                <path fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" d="M12 5v14M5 12h14" />
              </svg>
              <span className="topbar__new-label">{t.topbar.newInstrument}</span>
            </button>
            <LanguageSelect />
            <button type="button" className="icon-button" onClick={() => setSettingsOpen(true)} aria-label={t.topbar.settings}>
              <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
                <path
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M10.3 3.6a1.7 1.7 0 0 1 3.4 0 1.7 1.7 0 0 0 2.6 1.1 1.7 1.7 0 0 1 2.4 2.4 1.7 1.7 0 0 0 1.1 2.6 1.7 1.7 0 0 1 0 3.4 1.7 1.7 0 0 0-1.1 2.6 1.7 1.7 0 0 1-2.4 2.4 1.7 1.7 0 0 0-2.6 1.1 1.7 1.7 0 0 1-3.4 0 1.7 1.7 0 0 0-2.6-1.1 1.7 1.7 0 0 1-2.4-2.4 1.7 1.7 0 0 0-1.1-2.6 1.7 1.7 0 0 1 0-3.4 1.7 1.7 0 0 0 1.1-2.6 1.7 1.7 0 0 1 2.4-2.4 1.7 1.7 0 0 0 2.6-1.1Z"
                />
                <circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" strokeWidth="1.7" />
              </svg>
            </button>
          </div>
        </header>

        <main className="app__main">
          {settings === undefined ? null : route.page === 'instruments' ? (
            <InstrumentsPage settings={settings} />
          ) : route.page === 'tune' ? (
            <TuningPage key={route.instrumentId} instrumentId={route.instrumentId} tuner={tuner} settings={settings} />
          ) : route.page === 'example' ? (
            <ExamplePage tuner={tuner} settings={settings} />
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

        {(route.page === 'start' || route.page === 'instruments' || route.page === 'tune') && <About />}

        <footer className="footer">
          {t.madeBy}{' '}
          <MakerLink />
        </footer>

        <UpdateBanner />
        {addingInstrument && <InstrumentDialog onSave={addInstrument} onClose={() => setAddingInstrument(false)} />}
        {settingsOpen && settings && <SettingsDialog settings={settings} onClose={() => setSettingsOpen(false)} />}
      </div>
    </I18nContext>
  )
}
