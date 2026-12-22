import { useEffect, useRef, useState } from 'react'
import {
  type MicrophoneErrorKind,
  MicrophoneError,
  type MicrophoneSession,
  playSamples,
  startMicrophone,
} from '../audio/microphone'
import { analyzeRecording, type StrikeAnalysis } from '../core/analysis'
import { partialTargets, type ReferencePitch, type Triple } from '../core/music'
import { type ListenerEvent, StrikeListener } from '../core/strikeListener'
import { handpanTone, synthesizeStrike } from '../core/synth'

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
  const listener = useRef<StrikeListener | null>(null)
  const current = useRef(selection)
  const expected = useRef<Triple<number> | undefined>(undefined)

  useEffect(() => () => void session.current?.stop(), [])

  function updateSelection(next: Selection) {
    current.current = next
    setSelection(next)
    setMeasuring(false)
    listener.current?.setTargets(targetsOf(next))
  }

  function handleEvent(event: ListenerEvent) {
    if (event.type === 'strike') {
      setMeasuring(true)
      return
    }
    setMeasuring(false)
    const { note } = current.current
    if (!note) return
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
        (samples) => listener.current?.process(samples),
        () => {
          session.current = null
          listener.current = null
          setMic({ kind: 'error', error: 'unavailable' })
        },
      )
      const strikes = new StrikeListener(started.sampleRate, handleEvent)
      strikes.setTargets(targetsOf(current.current))
      listener.current = strikes
      session.current = started
      setMic({ kind: 'on', sampleRate: started.sampleRate, settings: started.settings })
    } catch (error) {
      setMic({ kind: 'error', error: error instanceof MicrophoneError ? error.kind : 'failed' })
    }
  }

  /** Analyses a synthetic strike directly, without microphone. */
  function simulate() {
    const { note } = current.current
    const targets = targetsOf(current.current)
    if (!note || !targets) return
    const deviations = randomDeviations()
    const sampleRate = 48000
    const samples = synthesizeStrike({
      partials: handpanTone(targets, { deviations, otherModes: true, random: Math.random }),
      sampleRate,
      duration: 3.5,
      preSilence: 0.3,
      noiseLevel: 0.002,
      attackNoise: { amplitude: 0.6, decay: 0.03 },
      seed: Math.floor(Math.random() * 2 ** 32),
    })
    const { analysis } = analyzeRecording(samples, sampleRate, targets)
    setMeasurement({ note, targets, analysis, source: 'simulation', expected: deviations })
  }

  /** Plays a synthetic strike through the speakers, to be picked up by the microphone. */
  function playTestTone() {
    const targets = targetsOf(current.current)
    if (!session.current || !targets) return
    const deviations = randomDeviations()
    const { context, sampleRate } = session.current
    const samples = synthesizeStrike({
      partials: handpanTone(targets, { deviations, otherModes: true, random: Math.random }),
      sampleRate,
      duration: 4,
      preSilence: 0.05,
      attackNoise: { amplitude: 0.3, decay: 0.02 },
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
