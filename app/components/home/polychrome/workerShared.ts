import type {
  PolychromeFrame,
  PolychromeWasmInstance,
  PolychromeWorkerConfig,
  PolychromeWorkerMessage,
} from "~/types"

// Only the smoothly varying colour map crosses the worker boundary. The original logo stays on the GPU.
export function createLightField(config: PolychromeWorkerConfig, baseURL: string) {
  let wasm: PolychromeWasmInstance | null = null
  let output: Uint8ClampedArray | undefined

  void config.loadWasm(baseURL)
    .then((instance) => {
      wasm = instance
    })

  return function illuminate(frame: PolychromeFrame) {
    const {
      size, pixels, seconds, intensity, pointerX, pointerY,
    } = frame

    if (wasm && wasm.getBufferCapacity() >= pixels.byteLength && wasm.render(size, size, seconds, intensity, 1, pointerX, pointerY) > 0) {
      output ??= new Uint8ClampedArray(wasm.memory.buffer, wasm.getBufferPointer(), pixels.length)
      pixels.set(output)
    } else {
      config.fallbackRenderer(pixels, size, size, seconds, intensity, 1, pointerX, pointerY)
    }

    return frame
  }
}

export function setupPolychromeWorker(config: PolychromeWorkerConfig) {
  let illuminate: ReturnType<typeof createLightField> | undefined

  addEventListener("message", (event: MessageEvent<PolychromeWorkerMessage>) => {
    const message = event.data

    if ("baseURL" in message) {
      illuminate = createLightField(config, message.baseURL)
    } else if (illuminate) {
      self.postMessage(illuminate(message), [message.pixels.buffer])
    }
  })
}
