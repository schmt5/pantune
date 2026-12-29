import { useCallback, useEffect, useRef, useState } from 'react'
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
import type { Measurement, MeasurementSource } from '../data/db'
import { recordMeasurement } from '../data/repository'
import { db, requestPersistentStorage } from '../data/store'
import { AnalysisClient } from '../worker/analysisClient'
import { useWakeLock } from './useWakeLock'

export type MicState =
  | { kind: 'off' }
  | { kind: 'starting' }
  | { kind: 'on'; sampleRate: number; settings: MediaTrackSettings }
  | { kind: 'error'; error: MicrophoneErrorKind }

/** The tone field strikes are currently measured for. */
export interface TuneTarget {
  instrumentId: number
  field: string
  referencePitch: ReferencePitch
}

export interface StrikeOutcome {
  /** Counts up with every strike, so that a view can tell a new outcome from one it has seen. */
  id: number
  /** When the result came in. */
  at: number
  target: TuneTarget
  /** The stored measurement; null if no matching tone was detected (nothing is stored then). */
  measurement: Measurement | null
}

function sameTarget(a: TuneTarget | null, b: TuneTarget | null): boolean {
  return (
    a === b ||
    (a !== null &&
      b !== null &&
      a.instrumentId === b.instrumentId &&
      a.field === b.field &&
      a.referencePitch === b.referencePitch)
  )
}

function targetsOf(target: TuneTarget | null): Triple<number> | null {
  return target ? partialTargets(target.field, target.referencePitch) : null
}

/** Random test deviations: F1 within ±10 cents, F2 and F3 within ±20 cents. */
function randomDeviations(): Triple<number> {
  const spread = (range: number) => Math.round((Math.random() * 2 - 1) * range * 10) / 10
  return [spread(10), spread(20), spread(20)]
}

/**
 * Microphone, strike detection and analysis. A recording measures one strike after another
 * until it is stopped. Strikes are measured for the current target and stored in its
 * instrument's latest session.
 */
export function useTuner() {
  const [mic, setMic] = useState<MicState>({ kind: 'off' })
  const [measuring, setMeasuring] = useState(false)
  /** The strike being measured came too soon after the one before, which was lost. */
  const [interrupted, setInterrupted] = useState(false)
  const [outcome, setOutcome] = useState<StrikeOutcome | null>(null)

  const session = useRef<MicrophoneSession | null>(null)
  const analysis = useRef<AnalysisClient | null>(null)
  const target = useRef<TuneTarget | null>(null)
  const expected = useRef<Triple<number> | undefined>(undefined)
  const outcomeCount = useRef(0)

  // Nobody touches the phone while playing; a locked screen would end the recording.
  useWakeLock(mic.kind === 'on')

  useEffect(() => {
    const client = new AnalysisClient((event) => handleEvent(event))
    client.setTargets(targetsOf(target.current))
    analysis.current = client
    return () => {
      void session.current?.stop()
      session.current = null
      client.dispose()
      analysis.current = null
      setMic({ kind: 'off' })
    }
    // handleEvent only reads refs and state setters, so the first one stays valid.
  }, [])

  // Stable, so that views can call it from effects without re-running them.
  const setTarget = useCallback((next: TuneTarget | null) => {
    if (sameTarget(target.current, next)) return
    target.current = next
    expected.current = undefined
    setMeasuring(false)
    analysis.current?.setTargets(targetsOf(next))
  }, [])

  /** Analyses a repeatable synthetic strike without storing it, for the example. Stable like `setTarget`. */
  const analyseSynthetic = useCallback(
    (targets: Triple<number>, deviations: Triple<number>, seed: number): Promise<StrikeAnalysis> =>
      analysis.current?.simulate(targets, deviations, seed) ?? Promise.reject(new Error('The analysis is not running')),
    [],
  )

  function handleEvent(event: ListenerEvent) {
    // The worker may still report sound that was recorded before the microphone stopped.
    if (!session.current) return
    if (event.type === 'strike') {
      setMeasuring(true)
      setInterrupted(event.interrupted)
      return
    }
    setMeasuring(false)
    void finish(event.targets, event.analysis, 'microphone', expected.current)
    expected.current = undefined
  }

  async function finish(
    targets: Triple<number>,
    result: StrikeAnalysis,
    source: MeasurementSource,
    expectedCents: Triple<number> | undefined,
  ) {
    const current = target.current
    const currentTargets = targetsOf(current)
    // The selection may have changed while the worker was still analysing.
    if (!current || !currentTargets || currentTargets.some((t, i) => t !== targets[i])) return

    const at = Date.now()
    let measurement: Measurement | null = null
    if (result.matched) {
      measurement = await recordMeasurement(db, current.instrumentId, {
        field: current.field,
        timestamp: at,
        referencePitch: current.referencePitch,
        partials: result.partials,
        ...(result.spectra && { spectra: result.spectra }),
        ...(result.overview && { overview: result.overview }),
        source,
        ...(expectedCents && { expectedCents }),
      })
      void requestPersistentStorage()
    }
    setOutcome({ id: ++outcomeCount.current, at, target: current, measurement })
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

  async function stop() {
    const current = session.current
    if (!current) return
    session.current = null
    analysis.current?.stop()
    setMeasuring(false)
    setMic({ kind: 'off' })
    await current.stop()
  }

  /** Developer mode: analyses a synthetic strike directly, without microphone. */
  async function simulate() {
    const targets = targetsOf(target.current)
    if (!targets || !analysis.current) return
    const deviations = randomDeviations()
    setMeasuring(true)
    setInterrupted(false)
    const result = await analysis.current.simulate(targets, deviations)
    setMeasuring(false)
    await finish(targets, result, 'simulation', deviations)
  }

  /** Developer mode: plays a synthetic strike through the speakers, for the microphone to pick up. */
  function playTestTone() {
    const targets = targetsOf(target.current)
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

  return { mic, start, stop, setTarget, measuring, interrupted, outcome, simulate, playTestTone, analyseSynthetic }
}

export type Tuner = ReturnType<typeof useTuner>
