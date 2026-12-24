import { ANALYSIS_CONFIG, type AnalysisConfig } from './config'
import { fft, nextPowerOfTwo } from './fft'
import { mapTriple, shiftCents, type Triple } from './music'
import { findOnset } from './onset'
import { type SpectrumOverview, spectrumOverview, type SpectrumWindow, spectrumWindow } from './spectrum'

export interface PartialMeasurement {
  /** Measured frequency in Hz. Never shown in the normal UI, only stored and converted to cents. */
  frequency: number
  /** Average amplitude of the partial over the analysed stretch (1 = full scale). */
  amplitude: number
  /** Height of the peak above the local noise floor. */
  snrDb: number
}

export interface StrikeAnalysis {
  /** True if F1 was found, i.e. the struck field matches the selected one. */
  matched: boolean
  /** One entry per partial; null if no clear peak was found within its search window. */
  partials: Triple<PartialMeasurement | null>
  /** The spectrum around each partial's target, for the diagram; empty without a match. */
  spectra: Triple<SpectrumWindow> | null
  /** The spectrum of the whole tone, for the diagram; empty without a match. */
  overview: SpectrumOverview | null
}

export const NO_MATCH: StrikeAnalysis = { matched: false, partials: [null, null, null], spectra: null, overview: null }

/**
 * Analyses one strike. `samples` must start at the onset of the strike; the first
 * `settleTime` seconds are skipped and the following `analysisDuration` seconds are used.
 */
export function analyzeStrike(
  samples: ArrayLike<number>,
  sampleRate: number,
  targets: Triple<number>,
  config: AnalysisConfig = ANALYSIS_CONFIG,
): StrikeAnalysis {
  const start = Math.round(config.settleTime * sampleRate)
  const length = Math.min(Math.round(config.analysisDuration * sampleRate), samples.length - start)
  if (length < config.minAnalysisDuration * sampleRate) return NO_MATCH

  const windowed = hannWindowed(samples, start, length)
  const spectrum = magnitudeSpectrum(windowed)
  const binWidth = sampleRate / (2 * spectrum.length)
  // Sum of the Hann window, to turn peak magnitudes into amplitudes.
  const windowGain = length / 2

  const partials = mapTriple(targets, (target) =>
    measurePartial(windowed, spectrum, binWidth, sampleRate, target, windowGain, config),
  )

  const f1 = partials[0]
  if (f1 === null) return NO_MATCH

  // If F1 is much weaker than the strongest peak, another field was most likely struck.
  const strongest = strongestAmplitude(spectrum, binWidth, targets, windowGain)
  if (20 * Math.log10(f1.amplitude / strongest) < -config.maxF1BelowStrongestDb) return NO_MATCH

  const spectra = mapTriple(targets, (target) => spectrumWindow(spectrum, binWidth, target, config.spectrum))
  const overview = spectrumOverview(spectrum, binWidth, targets[0], config.overview)
  return { matched: true, partials, spectra, overview }
}

/** Finds the onset of the first strike in a recording and analyses it. */
export function analyzeRecording(
  samples: Float32Array,
  sampleRate: number,
  targets: Triple<number>,
  config: AnalysisConfig = ANALYSIS_CONFIG,
): { onset: number | null; analysis: StrikeAnalysis } {
  const onset = findOnset(samples, sampleRate, config.onset)
  if (onset === null) return { onset, analysis: NO_MATCH }
  return { onset, analysis: analyzeStrike(samples.subarray(onset), sampleRate, targets, config) }
}

/** Amplitude of a tone of exactly this frequency within a stretch of samples. */
export function toneAmplitude(samples: ArrayLike<number>, frequency: number, sampleRate: number): number {
  const windowed = hannWindowed(samples, 0, samples.length)
  return (4 * dtftMagnitude(windowed, frequency, sampleRate)) / samples.length
}

function hannWindowed(samples: ArrayLike<number>, start: number, length: number): Float64Array {
  let mean = 0
  for (let n = 0; n < length; n++) mean += samples[start + n]
  mean /= length
  const result = new Float64Array(length)
  for (let n = 0; n < length; n++) {
    const window = 0.5 - 0.5 * Math.cos((2 * Math.PI * n) / (length - 1))
    result[n] = (samples[start + n] - mean) * window
  }
  return result
}

/** Magnitudes of the positive-frequency bins, zero-padded to at least twice the length. */
function magnitudeSpectrum(windowed: Float64Array): Float64Array {
  const size = nextPowerOfTwo(windowed.length) * 2
  const re = new Float64Array(size)
  const im = new Float64Array(size)
  re.set(windowed)
  fft(re, im)
  const magnitudes = new Float64Array(size / 2)
  for (let k = 0; k < magnitudes.length; k++) magnitudes[k] = Math.hypot(re[k], im[k])
  return magnitudes
}

function measurePartial(
  windowed: Float64Array,
  spectrum: Float64Array,
  binWidth: number,
  sampleRate: number,
  target: number,
  windowGain: number,
  config: AnalysisConfig,
): PartialMeasurement | null {
  const low = Math.ceil(shiftCents(target, -config.searchWindowCents) / binWidth)
  const high = Math.floor(shiftCents(target, config.searchWindowCents) / binWidth)
  if (low < 1 || high >= spectrum.length - 1) return null

  let peak = low
  for (let k = low + 1; k <= high; k++) if (spectrum[k] > spectrum[peak]) peak = k

  // A maximum at the edge of the window means the real peak lies outside it.
  const inner = config.searchWindowCents - config.edgeMarginCents
  const peakFrequency = peak * binWidth
  if (peakFrequency < shiftCents(target, -inner) || peakFrequency > shiftCents(target, inner)) {
    return null
  }

  const noise = noiseFloor(spectrum, binWidth, target, config.noiseBandCents)
  const snrDb = 20 * Math.log10(spectrum[peak] / Math.max(noise, Number.MIN_VALUE))
  if (snrDb < config.minSnrDb) return null

  const frequency = refinePeak(windowed, sampleRate, (peak - 1) * binWidth, (peak + 1) * binWidth)
  const amplitude = (2 * dtftMagnitude(windowed, frequency, sampleRate)) / windowGain
  return { frequency, amplitude, snrDb }
}

/** Median magnitude in a band around the target: robust against the peak itself. */
function noiseFloor(spectrum: Float64Array, binWidth: number, target: number, bandCents: number) {
  const low = Math.max(1, Math.ceil(shiftCents(target, -bandCents) / binWidth))
  const high = Math.min(spectrum.length - 1, Math.floor(shiftCents(target, bandCents) / binWidth))
  const band = Array.from(spectrum.subarray(low, high + 1)).sort((a, b) => a - b)
  return band[Math.floor(band.length / 2)]
}

function strongestAmplitude(
  spectrum: Float64Array,
  binWidth: number,
  targets: Triple<number>,
  windowGain: number,
): number {
  const low = Math.max(1, Math.floor(targets[0] / 2 / binWidth))
  const high = Math.min(spectrum.length - 1, Math.ceil((targets[2] * 1.5) / binWidth))
  let strongest = 0
  for (let k = low; k <= high; k++) strongest = Math.max(strongest, spectrum[k])
  return (2 * strongest) / windowGain
}

/**
 * Golden-section search for the maximum of the exact spectrum between two frequencies.
 * The FFT bins are too coarse for 1 cent at low notes; this refines to well below that.
 */
function refinePeak(windowed: Float64Array, sampleRate: number, low: number, high: number): number {
  const ratio = (Math.sqrt(5) - 1) / 2
  let a = low
  let b = high
  let c = b - ratio * (b - a)
  let d = a + ratio * (b - a)
  let fc = dtftMagnitude(windowed, c, sampleRate)
  let fd = dtftMagnitude(windowed, d, sampleRate)
  while (b - a > 1e-5) {
    if (fc > fd) {
      b = d
      d = c
      fd = fc
      c = b - ratio * (b - a)
      fc = dtftMagnitude(windowed, c, sampleRate)
    } else {
      a = c
      c = d
      fc = fd
      d = a + ratio * (b - a)
      fd = dtftMagnitude(windowed, d, sampleRate)
    }
  }
  return (a + b) / 2
}

/** Magnitude of the spectrum of `samples` at exactly one frequency. */
function dtftMagnitude(samples: Float64Array, frequency: number, sampleRate: number): number {
  const step = (2 * Math.PI * frequency) / sampleRate
  const stepCos = Math.cos(step)
  const stepSin = Math.sin(step)
  let cos = 1
  let sin = 0
  let re = 0
  let im = 0
  for (let n = 0; n < samples.length; n++) {
    re += samples[n] * cos
    im -= samples[n] * sin
    const nextCos = cos * stepCos - sin * stepSin
    sin = cos * stepSin + sin * stepCos
    cos = nextCos
  }
  return Math.hypot(re, im)
}
