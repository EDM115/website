import type { PolychromeFieldOffsets } from "~/types"

const sin = Math.sin
const cos = Math.cos
const exp = Math.exp
const floor = Math.floor
const hypot = Math.hypot
const PI = Math.PI
const TAU = PI * 2
const STANDARD_GRID_SIZE = 144
const ALT_GRID_SIZE = 128
const CHANNELS = 4
const standardGrid = new Float32Array(STANDARD_GRID_SIZE * STANDARD_GRID_SIZE * CHANNELS)
const altGrid = new Float32Array(ALT_GRID_SIZE * ALT_GRID_SIZE * CHANNELS)

function fract(value: number) {
  return value - floor(value)
}

function clamp(value: number, min = 0, max = 1) {
  return Math.min(max, Math.max(min, value))
}

function lerp(from: number, to: number, amount: number) {
  return from + ((to - from) * amount)
}

function spectralRed(hue: number) {
  return 0.5 + (0.5 * cos(TAU * hue))
}

function spectralGreen(hue: number) {
  return 0.5 + (0.5 * cos(TAU * (hue - (1 / 3))))
}

function spectralBlue(hue: number) {
  return 0.5 + (0.5 * cos(TAU * (hue - (2 / 3))))
}

function writeGridPixel(grid: Float32Array, pointer: number, hue: number, brightness: number, white: number, alpha: number) {
  grid[pointer] = clamp(lerp(spectralRed(hue) * brightness, 1, white)) * 255
  grid[pointer + 1] = clamp(lerp(spectralGreen(hue) * brightness, 1, white)) * 255
  grid[pointer + 2] = clamp(lerp(spectralBlue(hue) * brightness, 1, white)) * 255
  grid[pointer + 3] = clamp(alpha) * 255
}

// The expensive procedural field is evaluated on a compact grid. Bilinear reconstruction keeps the final canvas full-resolution and smooth while avoiding hundreds of thousands of trigonometric calls per frame.
function rasterizeGrid(buffer: Uint8ClampedArray, width: number, height: number, grid: Float32Array, gridSize: number) {
  if (width === gridSize && height === gridSize) {
    buffer.set(grid)

    return
  }

  const gridMaximum = gridSize - 1
  const widthMaximum = Math.max(1, width - 1)
  const heightMaximum = Math.max(1, height - 1)
  let pointer = 0

  for (let y = 0; y < height; y++) {
    const gridY = (y * gridMaximum) / heightMaximum
    const y0 = floor(gridY)
    const y1 = Math.min(gridMaximum, y0 + 1)
    const blendY = gridY - y0
    const row0 = y0 * gridSize * CHANNELS
    const row1 = y1 * gridSize * CHANNELS

    for (let x = 0; x < width; x++) {
      const gridX = (x * gridMaximum) / widthMaximum
      const x0 = floor(gridX)
      const x1 = Math.min(gridMaximum, x0 + 1)
      const blendX = gridX - x0
      const topLeft = row0 + (x0 * CHANNELS)
      const topRight = row0 + (x1 * CHANNELS)
      const bottomLeft = row1 + (x0 * CHANNELS)
      const bottomRight = row1 + (x1 * CHANNELS)

      for (let channel = 0; channel < CHANNELS; channel++) {
        const top = lerp(grid[topLeft + channel] ?? 0, grid[topRight + channel] ?? 0, blendX)
        const bottom = lerp(grid[bottomLeft + channel] ?? 0, grid[bottomRight + channel] ?? 0, blendX)

        buffer[pointer++] = lerp(top, bottom, blendY)
      }
    }
  }
}

export function renderPolychromeCaustics(
  buffer: Uint8ClampedArray,
  width: number,
  height: number,
  time: number,
  intensity: number,
  _quality: number,
  pointerX: number,
  pointerY: number,
) {
  const gridMaximum = STANDARD_GRID_SIZE - 1
  const lightX = clamp(pointerX)
  const lightY = clamp(pointerY)
  const lift = 0.62 + (clamp(intensity) * 0.38)
  const tilt = (lightX * 0.78) + (lightY * 0.52)
  let pointer = 0

  // Model the broad reflected light here, the native-resolution pass adds the fixed foil grain
  for (let gridY = 0; gridY < STANDARD_GRID_SIZE; gridY++) {
    const v = gridY / gridMaximum

    for (let gridX = 0; gridX < STANDARD_GRID_SIZE; gridX++) {
      const u = gridX / gridMaximum
      // Bend across the bands so the highlight and its colours follow the same curve
      const bend = ((u - 0.5) * (v - 0.5) * 0.2) + (0.04 * sin((v * 7.5) - (u * 4.6) + tilt))
      const phase = (u * 0.87) + (v * 0.53) + bend - tilt
      const sheen = 0.5 + (0.5 * cos(phase * 11.0))
      const secondary = 0.5 + (0.5 * cos(((u - v) * 16.0) + (tilt * 6.0)))
      const reflection = exp(-(phase * phase) * 62.0)
      const hue = fract((phase * 2.45) + (tilt * 0.35) + (0.06 * secondary) + (time * 0.018) + 0.36)
      const white = (reflection * 0.18) + (sheen * secondary * 0.08)
      const brightness = 0.84 + (sheen * 0.16)
      const alpha = lift * (0.095 + (sheen * 0.36) + (reflection * 0.17) + (secondary * 0.05))

      writeGridPixel(standardGrid, pointer, hue, brightness, white, alpha)
      pointer += CHANNELS
    }
  }

  rasterizeGrid(buffer, width, height, standardGrid, STANDARD_GRID_SIZE)
}

function createFieldOffsets(time: number): PolychromeFieldOffsets {
  return {
    part1X: 50 * sin(-(time / 143.6340)),
    part1Y: 50 * cos(-(time / 99.4324)),
    part2X: 50 * cos(time / 53.1532),
    part2Y: 50 * cos(time / 61.4532),
    part3X: 50 * sin(-(time / 87.53218)),
    part3Y: 50 * sin(-(time / 49)),
  }
}

function holographicField(u: number, v: number, scale: number, offsets: PolychromeFieldOffsets) {
  const centerX = (u - 0.5) * scale
  const centerY = (v - 0.5) * scale
  const fieldPart1X = centerX + offsets.part1X
  const fieldPart1Y = centerY + offsets.part1Y
  const fieldPart2X = centerX + offsets.part2X
  const fieldPart2Y = centerY + offsets.part2Y
  const fieldPart3X = centerX + offsets.part3X
  const fieldPart3Y = centerY + offsets.part3Y
  const term1 = cos(hypot(fieldPart1X, fieldPart1Y) / 19.483)
  const term2 = sin(hypot(fieldPart2X, fieldPart2Y) / 33.155) * cos(fieldPart2Y / 15.73)
  const term3 = cos(hypot(fieldPart3X, fieldPart3Y) / 27.193) * sin(fieldPart3X / 21.92)

  return (1 + term1 + term2 + term3) * 0.5
}

export function renderPolychromeAlt(
  buffer: Uint8ClampedArray,
  width: number,
  height: number,
  timeSeconds: number,
  intensity: number,
  _quality: number,
  pointerX: number,
  pointerY: number,
) {
  const gridMaximum = ALT_GRID_SIZE - 1
  const interaction = clamp(intensity)
  const lightX = clamp(pointerX)
  const lightY = clamp(pointerY)
  // Move the centre of all three waves together, independently of the colour rotation
  const offsetX = (lightX - 0.5) * interaction * 0.42
  const offsetY = (lightY - 0.5) * interaction * 0.42
  const angle = ((lightX - 0.5) * 2.4) + ((lightY - 0.5) * 1.25) + (timeSeconds * 0.38)

  const polychromeOffsets = createFieldOffsets((timeSeconds * 1.8) + (lightY * 2.221))

  let pointer = 0

  for (let gridY = 0; gridY < ALT_GRID_SIZE; gridY++) {
    const v = gridY / gridMaximum

    for (let gridX = 0; gridX < ALT_GRID_SIZE; gridX++) {
      const u = gridX / gridMaximum
      const field = holographicField(u - offsetX, v - offsetY, 54.0, polychromeOffsets)
      const turn = 0.5 + (0.5 * cos(angle + ((field - 0.5) * PI)))
      const hue = fract(turn + (lightY * 0.04) + 0.58)
      const white = 0.11 + (turn * 0.055)
      const brightness = 0.96
      const alpha = 0.44 + (interaction * 0.28) + (turn * 0.1)

      writeGridPixel(altGrid, pointer, hue, brightness, white, alpha)
      pointer += CHANNELS
    }
  }

  rasterizeGrid(buffer, width, height, altGrid, ALT_GRID_SIZE)
}
