import { type ReactNode, useState } from 'react'
import { ANALYSIS_CONFIG } from '../core/config'
import type { DisplayMode } from '../core/evaluate'
import type { Scale } from '../core/scales'
import type { Status } from '../core/status'
import type { Measurement } from '../data/db'
import { useI18n } from '../i18n/context'
import { DeveloperDetails } from './DeveloperDetails'
import { FieldHistory } from './FieldHistory'
import { formatNote } from './format'
import { HandpanDiagram } from './HandpanDiagram'
import { evaluateMeasurement, latestByField, strikeText } from './measurements'
import { ModeSwitch } from './ModeSwitch'
import { SpectrumView } from './SpectrumView'

interface SessionBoardProps {
  scale: Scale
  /** Measurements of the session, oldest first. */
  measurements: readonly Measurement[]
  mode: DisplayMode
  developerMode: boolean
  selectedField: string | null
  onSelectField(field: string): void
  /** Changes with every new strike; a new strike replaces a strike picked from the history. */
  strikeKey?: number
  /** Live tuning: the selected field is being measured. */
  measuring?: boolean
  /** Live tuning: the last strike on the selected field matched no tone and is newer than its measurements. */
  noMatch?: boolean
  /** Shown in place of the empty chart. */
  intro?: ReactNode
  /** Shown instead of a result while no field is selected. */
  placeholder: ReactNode
  /** Controls under the instrument, e.g. the microphone. */
  controls?: ReactNode
  /** Extra content below the values, e.g. developer tools. */
  children?: ReactNode
}

/**
 * The spectrum of one strike at the top; below it the instrument with every field coloured by
 * its latest strike in the session, and next to it the strikes on the selected field. Used for
 * live tuning and past sessions.
 */
export function SessionBoard({
  scale,
  measurements,
  mode,
  developerMode,
  selectedField,
  onSelectField,
  strikeKey = 0,
  measuring = false,
  noMatch = false,
  intro,
  placeholder,
  controls,
  children,
}: SessionBoardProps) {
  const i18n = useI18n()
  const { t } = i18n
  const [picked, setPicked] = useState<{ id: number; strikeKey: number } | null>(null)

  const statuses = new Map<string, Status | null>()
  for (const [field, measurement] of latestByField(measurements)) {
    statuses.set(field, evaluateMeasurement(measurement, mode).status)
  }

  const fieldMeasurements = measurements.filter((m) => m.field === selectedField)
  const pickedMeasurement =
    picked && picked.strikeKey === strikeKey ? fieldMeasurements.find((m) => m.id === picked.id) : undefined
  const shown = pickedMeasurement ?? fieldMeasurements.at(-1)
  const shownStatus = shown && !measuring ? evaluateMeasurement(shown, mode).status : null

  function selectField(field: string) {
    setPicked(null)
    onSelectField(field)
  }

  return (
    <div className="board">
      <div className={`board__chart${intro ? ' board__chart--intro' : ''}`}>
        {intro}
        <SpectrumView
          measurement={shown ?? null}
          mode={mode}
          emptyText={
            selectedField === null
              ? t.board.selectForSpectrum
              : measuring
                ? t.measuring
                : t.board.noSpectrum
          }
        />
      </div>

      <div className="board__instrument">
        <HandpanDiagram
          ding={scale.ding}
          fields={scale.fields}
          statuses={statuses}
          selected={selectedField}
          measuring={measuring}
          onSelect={selectField}
        />
        <Legend />
        {controls}
      </div>

      <div className="board__detail">
        {selectedField === null ? (
          placeholder
        ) : (
          <>
            <header className="board__field">
              <h2 className="board__note">{formatNote(selectedField)}</h2>
              {selectedField === scale.ding && <span className="board__badge">Ding</span>}
              {shownStatus && <span className={`chip chip--${shownStatus}`}>{t.statusLabel[shownStatus]}</span>}
              {measuring && shown && <span className="chip chip--measuring">{t.measuring}</span>}
            </header>

            {!measuring && noMatch && !pickedMeasurement && <NoMatchView field={formatNote(selectedField)} />}
            {measuring && !shown && <MeasuringView />}
            {shown && (
              <FieldHistory
                field={selectedField}
                measurements={fieldMeasurements}
                mode={mode}
                shown={shown}
                onShow={(id) => setPicked({ id, strikeKey })}
                onShowLatest={() => setPicked(null)}
              />
            )}
            {!measuring && !noMatch && !shown && (
              <p className="board__empty">{t.board.noStrikes(formatNote(selectedField))}</p>
            )}
            {shown && developerMode && <DeveloperDetails measurement={shown} mode={mode} />}
          </>
        )}
        <p className="visually-hidden" aria-live="polite">
          {shown && !measuring && strikeText(fieldMeasurements.indexOf(shown) + 1, shown, mode, i18n)}
        </p>
        <footer className="board__mode">
          <ModeSwitch mode={mode} />
          <p className="hint">{t.mode.descriptions[mode]}</p>
        </footer>
      </div>

      {children && <div className="board__more">{children}</div>}
    </div>
  )
}

function NoMatchView({ field }: { field: string }) {
  const { t } = useI18n()
  return (
    <div className="no-match" role="status">
      <p className="no-match__title">{t.board.noMatch}</p>
      <p className="hint">{t.board.noMatchHint(field)}</p>
    </div>
  )
}

/** Shown while the first strike on a field rings: fills up over the time the analysis needs. */
function MeasuringView() {
  const { t } = useI18n()
  const seconds = ANALYSIS_CONFIG.settleTime + ANALYSIS_CONFIG.analysisDuration
  return (
    <div className="measuring" role="status">
      <p className="measuring__text">{t.board.letItRing}</p>
      <div className="measuring__track">
        <div className="measuring__bar" style={{ animationDuration: `${seconds}s` }} />
      </div>
    </div>
  )
}

function Legend() {
  const { t } = useI18n()
  return (
    <ul className="legend" aria-label={t.colours}>
      <li className="legend__item legend__item--good">{t.statusLabel.good}</li>
      <li className="legend__item legend__item--slight">{t.statusLabel.slight}</li>
      <li className="legend__item legend__item--bad">{t.statusLabel.bad}</li>
      <li className="legend__item legend__item--none">{t.notMeasuredLabel}</li>
    </ul>
  )
}
