import processorUrl from './capture-processor.ts?worker&url'

export type MicrophoneErrorKind =
  /** The user (or the browser settings) refused access. */
  | 'denied'
  /** No microphone found. */
  | 'unavailable'
  /** The browser cannot record here, e.g. the page is not served over HTTPS. */
  | 'unsupported'
  | 'failed'

export class MicrophoneError extends Error {
  readonly kind: MicrophoneErrorKind

  constructor(kind: MicrophoneErrorKind, cause?: unknown) {
    super(`Microphone ${kind}`, { cause })
    this.kind = kind
  }
}

export interface MicrophoneSession {
  context: AudioContext
  sampleRate: number
  /** What the browser actually applied; echo cancellation etc. should all be off. */
  settings: MediaTrackSettings
  stop(): Promise<void>
}

/**
 * Starts recording. Must be called from a user gesture (click), otherwise browsers
 * keep the audio context suspended. Every batch of raw samples goes to `onSamples`.
 */
export async function startMicrophone(
  onSamples: (samples: Float32Array) => void,
  onEnded: () => void,
): Promise<MicrophoneSession> {
  if (!navigator.mediaDevices?.getUserMedia) throw new MicrophoneError('unsupported')

  let stream: MediaStream
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        // Browser processing is made for speech and would distort level and overtones.
        echoCancellation: false,
        noiseSuppression: false,
        autoGainControl: false,
        channelCount: 1,
      },
    })
  } catch (error) {
    throw new MicrophoneError(errorKind(error), error)
  }

  try {
    const context = new AudioContext()
    await context.resume()
    await context.audioWorklet.addModule(processorUrl)

    const source = context.createMediaStreamSource(stream)
    const capture = new AudioWorkletNode(context, 'pantune-capture')
    capture.port.onmessage = (event: MessageEvent<Float32Array>) => onSamples(event.data)
    // Some browsers only run a node that leads to the output; a muted gain keeps it silent.
    const mute = context.createGain()
    mute.gain.value = 0
    source.connect(capture).connect(mute).connect(context.destination)

    const [track] = stream.getAudioTracks()
    track.addEventListener('ended', onEnded)

    return {
      context,
      sampleRate: context.sampleRate,
      settings: track.getSettings(),
      async stop() {
        track.removeEventListener('ended', onEnded)
        capture.port.onmessage = null
        stream.getTracks().forEach((t) => t.stop())
        await context.close()
      },
    }
  } catch (error) {
    stream.getTracks().forEach((t) => t.stop())
    throw new MicrophoneError('failed', error)
  }
}

function errorKind(error: unknown): MicrophoneErrorKind {
  if (error instanceof DOMException) {
    if (error.name === 'NotAllowedError' || error.name === 'SecurityError') return 'denied'
    if (error.name === 'NotFoundError' || error.name === 'OverconstrainedError') return 'unavailable'
  }
  return 'failed'
}

/** Plays samples through the speakers, e.g. a synthetic strike to test the microphone chain. */
export function playSamples(context: AudioContext, samples: Float32Array, sampleRate: number): void {
  const buffer = context.createBuffer(1, samples.length, sampleRate)
  buffer.copyToChannel(samples as Float32Array<ArrayBuffer>, 0)
  const player = context.createBufferSource()
  player.buffer = buffer
  player.connect(context.destination)
  player.start()
}
