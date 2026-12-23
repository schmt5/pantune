import { describe, expect, it } from 'vitest'
import { analyzeRecording } from './analysis'
import { ANALYSIS_CONFIG } from './config'
import { partialTargets } from './music'
import { spectrumOverview, spectrumWindow, strongestCents } from './spectrum'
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
    const { analysis } = analyzeRecording(samples, 48000, targets)
    expect(analysis.spectra).toBeNull()
    expect(analysis.overview).toBeNull()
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

describe('spectrum overview', () => {
  it.each(['C#3', 'D4', 'C#5'] as const)('shows all three partials of %s at 1, 2 and 3 times F1', (note) => {
    const targets = partialTargets(note)
    const samples = testStrike(targets, [0, 0, 0], { sampleRate: 48000, seed: 5 })
    const { overview } = analyzeRecording(samples, 48000, targets).analysis
    expect(overview).not.toBeNull()
    const { startRatio, stepRatio, levels } = overview!
    expect(levels).toHaveLength(1201)
    expect(Math.max(...levels)).toBe(0)
    for (const ratio of [1, 2, 3]) {
      // The strongest point within a quarter of F1 around the partial is the partial itself.
      const from = Math.round((ratio - 0.25 - startRatio) / stepRatio)
      const part = levels.subarray(from, from + Math.round(0.5 / stepRatio) + 1)
      const strongest = part.indexOf(Math.max(...part))
      expect(Math.abs(startRatio + (from + strongest) * stepRatio - ratio)).toBeLessThanOrEqual(0.006)
    }
  })

  it('keeps a peak that falls between grid points', () => {
    const magnitudes = new Float64Array(8000).fill(0.001)
    magnitudes[4003] = 1
    const { levels } = spectrumOverview(magnitudes, 0.25, 1000, {
      fromRatio: 0.5,
      toRatio: 1.5,
      stepRatio: 0.01,
      floorDb: -40,
    })
    expect(levels.indexOf(0)).toBe(50)
    expect(Math.min(...levels)).toBe(-40)
  })
})
