import { renderPolychromeCaustics } from "./softwareRenderer"
import { loadPolychromeWasm } from "./wasmLoader"
import { setupPolychromeWorker } from "./workerShared"

setupPolychromeWorker({
  loadWasm: loadPolychromeWasm,
  fallbackRenderer: renderPolychromeCaustics,
})
