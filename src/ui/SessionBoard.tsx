import { type ReactNode, useRef, useState } from 'react'
import { ANALYSIS_CONFIG } from '../core/config'
import type { DisplayMode } from '../core/evaluate'
import type { Scale } from '../core/scales'
import type { Status } from '../core/status'
import type { Measurement } from '../data/db'
import { FieldHistory } from './FieldHistory'
import { fieldStatusLabel, formatNote, MODE_DESCRIPTIONS } from './format'
import { HandpanDiagram } from './HandpanDiagram'
import { evaluateMeasurement, latestByField } from './measurements'
import { ModeSwitch } from './ModeSwitch'
import { DeveloperDetails, NoMatchView, ResultView } from './ResultView'
import { Segmented } from './Segmented'
import { SpectrumView } from './SpectrumView'

type FieldView = 'latest' | 'history'
const FIELD_VIEWS: readonly FieldView[] = ['latest', 'history']
const FIELD_VIEW_LABELS: Record<FieldView, string> = { latest: 'Latest', history: 'History' }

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
  /** Shown instead of a result while no field is selected. */
  placeholder: ReactNode
  /** Controls under the instrument, e.g. the microphone. */
  controls?: ReactNode
  /** Extra content below the values, e.g. developer tools. */
  children?: ReactNode
}

/**
 * The instrument with every field coloured by its latest strike in the session, next to it the
 * latest values or the history of the selected field, and the spectrum at the bottom. Used for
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
  placeholder,
  controls,
  children,
}: SessionBoardProps) {
  const [picked, setPicked] = useState<{ id: number; strikeKey: number } | null>(null)
  const [view, setView] = useState<FieldView>('latest')
  const detail = useRef<HTMLDivElement>(null)

  const statuses = new Map<string, Status | null>()
  for (const [field, measurement] of latestByField(measurements)) {
    statuses.set(field, evaluateMeasurement(measurement, mode).status)
  }

  const fieldMeasurements = measurements.filter((m) => m.field === selectedField)
  const pickedMeasurement =
    picked && picked.strikeKey === strikeKey ? fieldMeasurements.find((m) => m.id === picked.id) : undefined
  const shown = pickedMeasurement ?? (noMatch ? undefined : fieldMeasurements.at(-1))
  // The history stays in view while a strike is measured or was not recognised.
  const historyShown = shown ?? fieldMeasurements.at(-1)
  const shownStatus = shown && !measuring ? evaluateMeasurement(shown, mode).status : null

  function selectField(field: string) {
    setPicked(null)
    onSelectField(field)
    requestAnimationFrame(() => revealDetail(detail.current))
  }

  function changeView(next: FieldView) {
    if (next === 'latest') setPicked(null)
    setView(next)
  }

  return (
    <div className="board">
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

      <div className="board__detail" ref={detail}>
        {selectedField === null ? (
          placeholder
        ) : (
          <>
            <header className="board__field">
              <h2 className="board__note">{formatNote(selectedField)}</h2>
              {selectedField === scale.ding && <span className="board__badge">Ding</span>}
              {shownStatus && <span className={`chip chip--${shownStatus}`}>{fieldStatusLabel(shownStatus)}</span>}
              <Segmented
                options={FIELD_VIEWS}
                labels={FIELD_VIEW_LABELS}
                value={view}
                onChange={changeView}
                label="Values to show"
              />
            </header>

            {!measuring && noMatch && !pickedMeasurement && <NoMatchView field={formatNote(selectedField)} />}
            {view === 'latest' ? (
              <div className="board__result" aria-live="polite">
                {measuring && <MeasuringView />}
                {!measuring && shown && (
                  <ResultView measurement={shown} previous={fieldMeasurements.at(-2)} mode={mode} />
                )}
              </div>
            ) : (
              historyShown && (
                <FieldHistory
                  field={selectedField}
                  measurements={fieldMeasurements}
                  mode={mode}
                  shown={historyShown}
                  onShow={(id) => setPicked({ id, strikeKey })}
                  onShowLatest={() => setPicked(null)}
                />
              )
            )}
            {!measuring && !noMatch && fieldMeasurements.length === 0 && (
              <p className="board__empty">No strikes on {formatNote(selectedField)} in this session yet.</p>
            )}
            {!measuring && shown && developerMode && <DeveloperDetails measurement={shown} mode={mode} />}
          </>
        )}
        <footer className="board__mode">
          <ModeSwitch mode={mode} />
          <p className="hint">{MODE_DESCRIPTIONS[mode]}</p>
        </footer>
      </div>

      {children && <div className="board__more">{children}</div>}

      <div className="board__chart">
        <SpectrumView
          measurement={measuring ? null : (shown ?? null)}
          mode={mode}
          emptyText={
            selectedField === null
              ? 'Select a tone field to see its spectrum.'
              : measuring
                ? 'Measuring…'
                : 'No spectrum to show yet.'
          }
        />
      </div>
    </div>
  )
}

/** Instrument and values side by side; matches the breakpoint in styles.css. */
function isWide(): boolean {
  return window.matchMedia('(min-width: 56rem)').matches
}

/**
 * On phones the result sits below the instrument: after a field is picked, scroll just far
 * enough that the top of the result is in view above the listen bar.
 */
function revealDetail(detail: HTMLElement | null) {
  if (!detail || isWide()) return
  const visibleBottom = window.innerHeight - 110
  const wanted = 280
  const top = detail.getBoundingClientRect().top
  if (top <= visibleBottom - wanted) return
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollBy({ top: top - (visibleBottom - wanted), behavior: reduceMotion ? 'auto' : 'smooth' })
}

/** Shown while a strike rings: fills up over the time the analysis needs. */
function MeasuringView() {
  const seconds = ANALYSIS_CONFIG.settleTime + ANALYSIS_CONFIG.analysisDuration
  return (
    <div className="measuring" role="status">
      <p className="measuring__text">Measuring… let it ring.</p>
      <div className="measuring__track">
        <div className="measuring__bar" style={{ animationDuration: `${seconds}s` }} />
      </div>
    </div>
  )
}

function Legend() {
  return (
    <ul className="legend" aria-label="Colours">
      <li className="legend__item legend__item--good">In tune</li>
      <li className="legend__item legend__item--slight">Slightly off</li>
      <li className="legend__item legend__item--bad">Off</li>
      <li className="legend__item legend__item--none">Not measured</li>
    </ul>
  )
}
