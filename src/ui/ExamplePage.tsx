import { useEffect, useState } from 'react'
import { EXAMPLE_FIELD, EXAMPLE_REFERENCE_PITCH, EXAMPLE_SCALE, EXAMPLE_STRIKES } from '../core/example'
import { partialTargets } from '../core/music'
import type { Measurement, Settings } from '../data/db'
import { useI18n } from '../i18n/context'
import { routeHref } from './router'
import { SessionBoard } from './SessionBoard'
import type { Tuner } from './useTuner'

/** Time between two strikes of the example. */
const STRIKE_INTERVAL_MS = 45_000

/**
 * A made-up session that shows visitors what Pantune does, without handpan and microphone.
 * The strikes are synthetic but really analysed; nothing is stored.
 */
export function ExamplePage({ tuner, settings }: { tuner: Tuner; settings: Settings }) {
  const { t } = useI18n()
  const [measurements, setMeasurements] = useState<readonly Measurement[] | null>(null)
  const [selectedField, setSelectedField] = useState(EXAMPLE_FIELD)

  const { analyseSynthetic } = tuner
  useEffect(() => {
    let active = true
    void measureExample(analyseSynthetic).then((result) => {
      if (active) setMeasurements(result)
    })
    return () => {
      active = false
    }
  }, [analyseSynthetic])

  return (
    <div className="page page--board page--tuning page--with-bar">
      <h1 className="visually-hidden">{t.example.title}</h1>
      <SessionBoard
        scale={EXAMPLE_SCALE}
        measurements={measurements ?? []}
        mode={settings.displayMode}
        developerMode={settings.developerMode}
        selectedField={selectedField}
        onSelectField={setSelectedField}
        measuring={measurements === null}
        placeholder={null}
        controls={
          <div className="listen-bar">
            <div className="listen-bar__text">
              <span className="listen-bar__state">{t.example.simulated}</span>
              <span className="listen-bar__hint">{t.example.hint}</span>
            </div>
            <a className="button button--primary" href={routeHref({ page: 'start' })}>
              {t.example.measure}
            </a>
          </div>
        }
      />
    </div>
  )
}

async function measureExample(analyse: Tuner['analyseSynthetic']): Promise<Measurement[]> {
  const start = Date.now() - EXAMPLE_STRIKES.length * STRIKE_INTERVAL_MS
  return Promise.all(
    EXAMPLE_STRIKES.map(async ({ field, deviations }, i) => {
      const { partials, spectra, overview } = await analyse(partialTargets(field, EXAMPLE_REFERENCE_PITCH), deviations, i)
      return {
        id: i + 1,
        sessionId: 0,
        field,
        timestamp: start + i * STRIKE_INTERVAL_MS,
        referencePitch: EXAMPLE_REFERENCE_PITCH,
        partials,
        ...(spectra && { spectra }),
        ...(overview && { overview }),
        source: 'simulation' as const,
        expectedCents: deviations,
      }
    }),
  )
}
