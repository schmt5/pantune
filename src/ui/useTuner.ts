import { useEffect, useRef, useState } from 'react'
import {
  type MicrophoneErrorKind,
  MicrophoneError,
  type MicrophoneSession,
  playSamples,
  startMicrophone,
} from '../audio/microphone'
import type { StrikeAnalysis } from '../core/analysis'
import { partialTargets, type ReferencePitch, type Triple } from '../core/music'
import type { ListenerEvent } from '../core/strikeListener'
import { testStrike } from '../core/synth'
import { AnalysisClient } from '../worker/analysisClient'

export type MicState =
  | { kind: 'off' }
  | { kind: 'starting' }
  | { kind: 'on'; sampleRate: number; settings: MediaTrackSettings }
  | { kind: 'error'; error: MicrophoneErrorKind }

export interface Measurement {
  note: string
  targets: Triple<number>
  analysis: StrikeAnalysis
  source: 'microphone' | 'simulation'
  /** Deviations a synthetic test strike was built with, to compare against. */
  expected?: Triple<number>
}

interface Selection {
  note: string | null
  reference: ReferencePitch
}

function targetsOf({ note, reference }: Selection): Triple<number> | null {
  return note ? partialTargets(note, reference) : null
}

/** Random test deviations: F1 within ±10 cents, F2 and F3 within ±20 cents. */
function randomDeviations(): Triple<number> {
  const spread = (range: number) => Math.round((Math.random() * 2 - 1) * range * 10) / 10
  return [spread(10), spread(20), spread(20)]
}

/** Microphone, strike detection and analysis for the selected tone field. */
export function useTuner() {
  const [selection, setSelection] = useState<Selection>({ note: null, reference: 440 })
  const [mic, setMic] = useState<MicState>({ kind: 'off' })
  const [measuring, setMeasuring] = useState(false)
  const [measurement, setMeasurement] = useState<Measurement | null>(null)

  const session = useRef<MicrophoneSession | null>(null)
  const analysis = useRef<AnalysisClient | null>(null)
  const current = useRef(selection)
  const expected = useRef<Triple<number> | undefined>(undefined)

  useEffect(() => {
    const client = new AnalysisClient((event) => handleEvent(event))
    client.setTargets(targetsOf(current.current))
    analysis.current = client
    return () => {
      void session.current?.stop()
      session.current = null
      client.dispose()
      analysis.current = null
    }
    // handleEvent only reads refs and state setters, so the first one stays valid.
  }, [])

  function updateSelection(next: Selection) {
    current.current = next
    setSelection(next)
    setMeasuring(false)
    analysis.current?.setTargets(targetsOf(next))
  }

  function handleEvent(event: ListenerEvent) {
    if (event.type === 'strike') {
      setMeasuring(true)
      return
    }
    setMeasuring(false)
    const { note } = current.current
    const targets = targetsOf(current.current)
    // The selection may have changed while the worker was still analysing.
    if (!note || !targets || targets.some((t, i) => t !== event.targets[i])) return
    setMeasurement({
      note,
      targets: event.targets,
      analysis: event.analysis,
      source: 'microphone',
      expected: expected.current,
    })
    expected.current = undefined
  }

  async function start() {
    if (session.current) return
    setMic({ kind: 'starting' })
    try {
      const started = await startMicrophone(
        (samples) => analysis.current?.push(samples),
        () => {
          session.current = null
          analysis.current?.stop()
          setMeasuring(false)
          setMic({ kind: 'error', error: 'unavailable' })
        },
      )
      analysis.current?.start(started.sampleRate)
      session.current = started
      setMic({ kind: 'on', sampleRate: started.sampleRate, settings: started.settings })
    } catch (error) {
      setMic({ kind: 'error', error: error instanceof MicrophoneError ? error.kind : 'failed' })
    }
  }

  /** Analyses a synthetic strike directly, without microphone. */
  async function simulate() {
    const { note } = current.current
    const targets = targetsOf(current.current)
    if (!note || !targets || !analysis.current) return
    const deviations = randomDeviations()
    const result = await analysis.current.simulate(targets, deviations)
    if (current.current.note !== note) return
    setMeasurement({ note, targets, analysis: result, source: 'simulation', expected: deviations })
  }

  /** Plays a synthetic strike through the speakers, to be picked up by the microphone. */
  function playTestTone() {
    const targets = targetsOf(current.current)
    if (!session.current || !targets) return
    const deviations = randomDeviations()
    const { context, sampleRate } = session.current
    const samples = testStrike(targets, deviations, {
      sampleRate,
      seed: Math.floor(Math.random() * 2 ** 32),
      forSpeaker: true,
    })
    expected.current = deviations
    playSamples(context, samples, sampleRate)
  }

  return {
    note: selection.note,
    reference: selection.reference,
    selectNote: (note: string | null) => updateSelection({ ...current.current, note }),
    selectReference: (reference: ReferencePitch) =>
      updateSelection({ ...current.current, reference }),
    mic,
    start,
    measuring,
    measurement,
    simulate,
    playTestTone,
  }
}
