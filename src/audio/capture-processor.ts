// Runs in the AudioWorklet scope, not in the page. It forwards the raw microphone
// samples to the page in batches, without gaps.

declare class AudioWorkletProcessor {
  readonly port: MessagePort
}
declare function registerProcessor(name: string, processor: unknown): void

const BATCH_SIZE = 1024

class CaptureProcessor extends AudioWorkletProcessor {
  private batch = new Float32Array(BATCH_SIZE)
  private fill = 0

  process(inputs: Float32Array[][]): boolean {
    const channel = inputs[0]?.[0]
    if (!channel) return true
    let offset = 0
    while (offset < channel.length) {
      const count = Math.min(BATCH_SIZE - this.fill, channel.length - offset)
      this.batch.set(channel.subarray(offset, offset + count), this.fill)
      this.fill += count
      offset += count
      if (this.fill === BATCH_SIZE) {
        this.port.postMessage(this.batch, [this.batch.buffer])
        this.batch = new Float32Array(BATCH_SIZE)
        this.fill = 0
      }
    }
    return true
  }
}

registerProcessor('pantune-capture', CaptureProcessor)
