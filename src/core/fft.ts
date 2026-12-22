/** Smallest power of two that is >= n. */
export function nextPowerOfTwo(n: number): number {
  let size = 1
  while (size < n) size *= 2
  return size
}

/** In-place radix-2 FFT of a complex signal (re, im). The length must be a power of two. */
export function fft(re: Float64Array, im: Float64Array): void {
  const n = re.length
  if (n !== im.length || n === 0 || (n & (n - 1)) !== 0) {
    throw new Error('FFT length must be a power of two and equal for re and im')
  }

  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1
    for (; j & bit; bit >>= 1) j ^= bit
    j ^= bit
    if (i < j) {
      ;[re[i], re[j]] = [re[j], re[i]]
      ;[im[i], im[j]] = [im[j], im[i]]
    }
  }

  // Twiddle factors computed directly (not by recurrence) for accuracy at large sizes.
  const half = n >> 1
  const cosTable = new Float64Array(half)
  const sinTable = new Float64Array(half)
  for (let k = 0; k < half; k++) {
    cosTable[k] = Math.cos((2 * Math.PI * k) / n)
    sinTable[k] = -Math.sin((2 * Math.PI * k) / n)
  }

  for (let size = 2; size <= n; size *= 2) {
    const halfSize = size >> 1
    const step = n / size
    for (let start = 0; start < n; start += size) {
      for (let k = 0; k < halfSize; k++) {
        const wRe = cosTable[k * step]
        const wIm = sinTable[k * step]
        const a = start + k
        const b = a + halfSize
        const bRe = re[b] * wRe - im[b] * wIm
        const bIm = re[b] * wIm + im[b] * wRe
        re[b] = re[a] - bRe
        im[b] = im[a] - bIm
        re[a] += bRe
        im[a] += bIm
      }
    }
  }
}
