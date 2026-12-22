import { type ReactNode, useState } from 'react'
import type { DisplayMode } from '../core/evaluate'
import type { Scale } from '../core/scales'
import type { Status } from '../core/status'
import type { Measurement } from '../data/db'
import { FieldHistory } from './FieldHistory'
import { formatNote } from './format'
import { HandpanDiagram } from './HandpanDiagram'
import { evaluateMeasurement, latestByField } from './measurements'
import { DeveloperDetails, NoMatchView, ResultView } from './ResultView'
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
  /** Line under the field name, e.g. what to do next. */
  instruction?: ReactNode
  /** Shown instead of a result while no field is selected. */
  placeholder: ReactNode
  /** Extra content below the result, e.g. developer tools. */
  children?: ReactNode
}

/**
 * The instrument with every field coloured by its latest strike in the session, plus the
 * result and strike history of the selected field. Used for live tuning and past sessions.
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
  instruction,
  placeholder,
  children,
}: SessionBoardProps) {
  const [picked, setPicked] = useState<{ id: number; strikeKey: number } | null>(null)

  const statuses = new Map<string, Status | null>()
  for (const [field, measurement] of latestByField(measurements)) {
    statuses.set(field, evaluateMeasurement(measurement, mode).status)
  }

  const fieldMeasurements = measurements.filter((m) => m.field === selectedField)
  const pickedMeasurement =
    picked && picked.strikeKey === strikeKey ? fieldMeasurements.find((m) => m.id === picked.id) : undefined
  const shown = pickedMeasurement ?? (noMatch ? undefined : fieldMeasurements.at(-1))
  const isLatest = shown !== undefined && shown === fieldMeasurements.at(-1)

  function selectField(field: string) {
    setPicked(null)
    onSelectField(field)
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
      </div>

      <div className="board__detail" aria-live="polite">
        {selectedField === null ? (
          placeholder
        ) : (
          <>
            <header className="board__field">
              <h2 className="board__note">{formatNote(selectedField)}</h2>
              {selectedField === scale.ding && <span className="board__badge">Ding</span>}
            </header>
            {instruction && <p className={`board__instruction${measuring ? ' is-measuring' : ''}`}>{instruction}</p>}

            {!measuring && noMatch && !pickedMeasurement && <NoMatchView field={formatNote(selectedField)} />}
            {!measuring && shown && (
              <>
                {!isLatest && <p className="board__picked">Showing strike {fieldMeasurements.indexOf(shown) + 1} of {fieldMeasurements.length}</p>}
                <ResultView measurement={shown} mode={mode} />
                <SpectrumView measurement={shown} mode={mode} />
                {developerMode && <DeveloperDetails measurement={shown} mode={mode} />}
              </>
            )}
            {!measuring && !shown && !noMatch && (
              <p className="board__empty">No strikes on {formatNote(selectedField)} in this session yet.</p>
            )}

            <FieldHistory
              field={selectedField}
              measurements={fieldMeasurements}
              mode={mode}
              shownId={shown?.id ?? null}
              onShow={(id) => setPicked({ id, strikeKey })}
            />
          </>
        )}
        {children}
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
