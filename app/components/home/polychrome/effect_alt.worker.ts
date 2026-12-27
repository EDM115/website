import { renderPolychromeAlt } from "./softwareRenderer"
import { loadPolychromeAltWasm } from "./wasmLoader"
import { setupPolychromeWorker } from "./workerShared"

setupPolychromeWorker({
  loadWasm: loadPolychromeAltWasm,
  fallbackRenderer: renderPolychromeAlt,
})
