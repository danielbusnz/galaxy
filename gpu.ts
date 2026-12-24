// Small WebGPU helpers, adapted from rallybench (MIT, see public/THIRD_PARTY_LICENSES.txt).

/** True once there is nothing left to draw with. */
export let ended = false
/** Shows the sentence in index.html instead of the picture, or another one. */
export function sorry(why: string, text?: string) {
  ended = true; document.body.className = 'off'; if (text) document.querySelector('#sorry')!.textContent = text
  return new Error(why)
}

/** Shader module; compile errors are printed with the source lines around them. */
export function shader(d: GPUDevice, label: string, code: string): GPUShaderModule {
  const m = d.createShaderModule({ code, label }), lines = code.split('\n')
  m.getCompilationInfo().then(info => {
    for (const e of info.messages) if (e.type === 'error') {
      const from = Math.max(0, e.lineNum - 3)
      console.error(`WGSL ${label}:${e.lineNum}:${e.linePos} ${e.message}\n` + lines.slice(from, e.lineNum + 2).map((l, k) => `${from + k + 1}| ${l}`).join('\n'))
    }
  })
  return m
}

/** Milliseconds the GPU spends in each pass, averaged over some frames. Does nothing if the GPU has no timestamps. */
export class Timer {
  readonly ms: Record<string, number> = {}
  private names: string[] = []; private free: GPUBuffer[] = []; private set?: GPUQuerySet; private buf?: GPUBuffer
  constructor(d: GPUDevice, private max = 32) {
    if (!d.features.has('timestamp-query')) return
    this.set = d.createQuerySet({ type: 'timestamp', count: max * 2 })
    this.buf = d.createBuffer({ size: max * 16, usage: GPUBufferUsage.QUERY_RESOLVE | GPUBufferUsage.COPY_SRC })
    for (let i = 0; i < 4; i++) this.free.push(d.createBuffer({ size: max * 16, usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST }))
  }
  begin() { this.names = [] }
  /** Goes into `timestampWrites` of a pass. */
  pass(name: string) {
    if (!this.set || this.names.length >= this.max) return undefined
    const i = this.names.push(name) - 1
    return { querySet: this.set, beginningOfPassWriteIndex: i * 2, endOfPassWriteIndex: i * 2 + 1 }
  }
  /** Call before finish(); run the returned function after submit(). */
  end(enc: GPUCommandEncoder): () => void {
    const names = this.names, b = names.length ? this.free.pop() : undefined, size = names.length * 16
    if (!b) return () => {}
    enc.resolveQuerySet(this.set!, 0, names.length * 2, this.buf!, 0); enc.copyBufferToBuffer(this.buf!, 0, b, 0, size)
    return () => {
      b.mapAsync(GPUMapMode.READ, 0, size).then(() => {
        const t = new BigInt64Array(b.getMappedRange(0, size)), sum: Record<string, number> = {}
        names.forEach((n, i) => { sum[n] = (sum[n] ?? 0) + Number(t[i * 2 + 1] - t[i * 2]) / 1e6 })
        for (const n in sum) if (sum[n] >= 0 && sum[n] < 1000) this.ms[n] = this.ms[n] === undefined ? sum[n] : this.ms[n] * .92 + sum[n] * .08
        b.unmap(); this.free.push(b)
      }).catch(() => {})
    }
  }
}
