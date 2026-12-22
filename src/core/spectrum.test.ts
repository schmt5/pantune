import { describe, expect, it } from 'vitest'
import { analyzeRecording } from './analysis'
import { ANALYSIS_CONFIG } from './config'
import { partialTargets } from './music'
import { spectrumWindow, strongestCents } from './spectrum'
import { testStrike } from './synth'

describe('spectrum windows', () => {
  it.each([
    ['C#3', [4, -7, 11]],
    ['D4', [-2.5, 6, -9]],
    ['C#5', [1, 3, -4]],
  ] as const)('peak where the partial is: %s', (note, deviations) => {
    const targets = partialTargets(note)
    const samples = testStrike(targets, deviations, { sampleRate: 48000, seed: 5 })
    const { analysis } = analyzeRecording(samples, 48000, targets)
    expect(analysis.spectra).not.toBeNull()
    analysis.spectra!.forEach((window, i) => {
      expect(window.levels).toHaveLength(241)
      expect(window.startCents).toBe(-60)
      expect(Math.max(...window.levels)).toBe(0)
      expect(Math.min(...window.levels)).toBeGreaterThanOrEqual(ANALYSIS_CONFIG.spectrum.floorDb)
      expect(Math.abs(strongestCents(window) - deviations[i])).toBeLessThanOrEqual(1)
    })
  })

  it('has no spectra without a match', () => {
    const targets = partialTargets('D4')
    const samples = testStrike(partialTargets('A3'), [0, 0, 0], { sampleRate: 48000, seed: 2 })
    expect(analyzeRecording(samples, 48000, targets).analysis.spectra).toBeNull()
  })

  it('keeps a peak that falls between grid points where bins are dense', () => {
    // 4 bins per grid step; a single strong bin must survive the sampling.
    const magnitudes = new Float64Array(8000).fill(0.001)
    const binWidth = 0.25
    const center = 1000
    magnitudes[Math.round(center / binWidth) + 3] = 1
    const window = spectrumWindow(magnitudes, binWidth, center, { rangeCents: 10, stepCents: 1, floorDb: -40 })
    expect(Math.max(...window.levels)).toBe(0)
    expect(Math.min(...window.levels)).toBe(-40)
  })
})
