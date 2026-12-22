import { shiftCents, type Triple } from './music'

/**
 * Synthetic handpan strikes with exactly known partial frequencies.
 * Used by the automated tests and later by the in-app test mode.
 */

export interface SynthPartial {
  frequency: number
  /** Peak amplitude at the moment of the strike (1 = full scale). */
  amplitude: number
  /** Time constant of the exponential decay in seconds. */
  decay: number
  /** Start phase in radians. */
  phase?: number
}

export interface SynthStrikeOptions {
  partials: readonly SynthPartial[]
  sampleRate?: number
  /** Total length in seconds, including the silence before the strike. */
  duration?: number
  /** Seconds of (noisy) silence before the strike. */
  preSilence?: number
  /** RMS level of white background noise over the whole recording. */
  noiseLevel?: number
  /** Broadband click at the moment of the strike. */
  attackNoise?: { amplitude: number; decay: number }
  /** Seed for the noise, so that tests are repeatable. */
  seed?: number
}

/** Small, seedable pseudo-random generator (mulberry32). */
export function createRandom(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function synthesizeStrike(options: SynthStrikeOptions): Float32Array {
  const {
    partials,
    sampleRate = 48000,
    duration = 4,
    preSilence = 0,
    noiseLevel = 0,
    attackNoise,
    seed = 1,
  } = options
  const random = createRandom(seed)
  const length = Math.round(duration * sampleRate)
  const strikeStart = Math.round(preSilence * sampleRate)
  const output = new Float32Array(length)
  // Uniform noise in [-1, 1] has an RMS of 1/sqrt(3).
  const noiseScale = noiseLevel * Math.sqrt(3)

  for (let n = 0; n < length; n++) {
    let value = noiseScale * (2 * random() - 1)
    if (n >= strikeStart) {
      const t = (n - strikeStart) / sampleRate
      for (const partial of partials) {
        value +=
          partial.amplitude *
          Math.exp(-t / partial.decay) *
          Math.sin(2 * Math.PI * partial.frequency * t + (partial.phase ?? 0))
      }
      if (attackNoise) {
        value += attackNoise.amplitude * Math.exp(-t / attackNoise.decay) * (2 * random() - 1)
      }
    }
    output[n] = value
  }
  return output
}

export interface HandpanToneOptions {
  /** Deviation of each partial from its target in cents. */
  deviations?: Triple<number>
  /** Amplitudes of F1, F2, F3. */
  amplitudes?: Triple<number>
  /** Decay time constants of F1, F2, F3 in seconds. */
  decays?: Triple<number>
  /** Add weak, untuned metal modes between the partials. */
  otherModes?: boolean
  /** Start phases; random if a random generator is given. */
  random?: () => number
}

/**
 * Partials of one tone field: F1, F2, F3 at the targets plus the given deviations,
 * and optionally a few weak untuned modes like a real steel shell has.
 */
export function handpanTone(targets: Triple<number>, options: HandpanToneOptions = {}): SynthPartial[] {
  const {
    deviations = [0, 0, 0],
    amplitudes = [0.5, 0.25, 0.15],
    decays = [2, 1.5, 1],
    otherModes = false,
    random,
  } = options
  const phase = () => (random ? random() * 2 * Math.PI : 0)
  const partials: SynthPartial[] = targets.map((target, i) => ({
    frequency: shiftCents(target, deviations[i]),
    amplitude: amplitudes[i],
    decay: decays[i],
    phase: phase(),
  }))
  if (otherModes) {
    for (const ratio of [1.41, 2.53, 3.62, 4.27]) {
      partials.push({ frequency: targets[0] * ratio, amplitude: 0.02, decay: 0.4, phase: phase() })
    }
  }
  return partials
}

export interface TestStrikeOptions {
  sampleRate: number
  /** Makes the strike repeatable: same seed, same noise and phases. */
  seed: number
  /**
   * A strike to play through the speakers: starts almost at once and leaves out
   * background noise, because the room adds its own.
   */
  forSpeaker?: boolean
}

/**
 * A realistic strike of one tone field for the in-app test mode: the partials with the
 * given deviations, untuned metal modes, the click of the strike and background noise.
 */
export function testStrike(
  targets: Triple<number>,
  deviations: Triple<number>,
  { sampleRate, seed, forSpeaker = false }: TestStrikeOptions,
): Float32Array {
  const random = createRandom(seed)
  return synthesizeStrike({
    partials: handpanTone(targets, { deviations, otherModes: true, random }),
    sampleRate,
    duration: forSpeaker ? 4 : 3.5,
    preSilence: forSpeaker ? 0.05 : 0.3,
    noiseLevel: forSpeaker ? 0 : 0.002,
    attackNoise: forSpeaker ? { amplitude: 0.3, decay: 0.02 } : { amplitude: 0.6, decay: 0.03 },
    seed: Math.floor(random() * 2 ** 32),
  })
}
