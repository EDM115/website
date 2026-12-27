/* oxlint-disable typescript-eslint/no-unnecessary-type-assertion */

const BUFFER_CAPACITY: i32 = 4 * 1024 * 1024
const GRID_SIZE: i32 = 144
const CHANNELS: i32 = 4
const outputBuffer = new StaticArray<u8>(BUFFER_CAPACITY)
const fieldGrid = new StaticArray<f32>(GRID_SIZE * GRID_SIZE * CHANNELS)
const TAU: f32 = Mathf.PI * 2.0

function fract(value: f32): f32 {
  return value - Mathf.floor(value)
}

function clamp(value: f32, minimum: f32 = 0.0, maximum: f32 = 1.0): f32 {
  return Mathf.min(maximum, Mathf.max(minimum, value))
}

function lerp(from: f32, to: f32, amount: f32): f32 {
  return from + ((to - from) * amount)
}

function spectralRed(hue: f32): f32 {
  return 0.5 + (0.5 * Mathf.cos(TAU * hue))
}

function spectralGreen(hue: f32): f32 {
  return 0.5 + (0.5 * Mathf.cos(TAU * (hue - (1.0 / 3.0))))
}

function spectralBlue(hue: f32): f32 {
  return 0.5 + (0.5 * Mathf.cos(TAU * (hue - (2.0 / 3.0))))
}

function writeGridPixel(pointer: i32, hue: f32, brightness: f32, white: f32, alpha: f32): void {
  unchecked(fieldGrid[pointer] = clamp(lerp(spectralRed(hue) * brightness, 1.0, white)) * 255.0)
  unchecked(fieldGrid[pointer + 1] = clamp(lerp(spectralGreen(hue) * brightness, 1.0, white)) * 255.0)
  unchecked(fieldGrid[pointer + 2] = clamp(lerp(spectralBlue(hue) * brightness, 1.0, white)) * 255.0)
  unchecked(fieldGrid[pointer + 3] = clamp(alpha) * 255.0)
}

function rasterizeGrid(width: i32, height: i32): void {
  // The GPU consumes the field at its native size, so there is no need to interpolate it
  if (width === GRID_SIZE && height === GRID_SIZE) {
    for (let i = 0; i < GRID_SIZE * GRID_SIZE * CHANNELS; i++) {
      unchecked(outputBuffer[i] = <u8>Mathf.floor(fieldGrid[i] + 0.5))
    }

    return
  }

  const gridMaximum: i32 = GRID_SIZE - 1
  const widthMaximum: f32 = f32(Math.max(1, width - 1))
  const heightMaximum: f32 = f32(Math.max(1, height - 1))
  let pointer = 0

  for (let y = 0; y < height; y++) {
    const gridY: f32 = (f32(y) * f32(gridMaximum)) / heightMaximum
    const y0: i32 = i32(Mathf.floor(gridY))
    const y1: i32 = y0 < gridMaximum
      ? y0 + 1
      : gridMaximum
    const blendY: f32 = gridY - f32(y0)
    const row0: i32 = y0 * GRID_SIZE * CHANNELS
    const row1: i32 = y1 * GRID_SIZE * CHANNELS

    for (let x = 0; x < width; x++) {
      const gridX: f32 = (f32(x) * f32(gridMaximum)) / widthMaximum
      const x0: i32 = i32(Mathf.floor(gridX))
      const x1: i32 = x0 < gridMaximum
        ? x0 + 1
        : gridMaximum
      const blendX: f32 = gridX - f32(x0)
      const topLeft: i32 = row0 + (x0 * CHANNELS)
      const topRight: i32 = row0 + (x1 * CHANNELS)
      const bottomLeft: i32 = row1 + (x0 * CHANNELS)
      const bottomRight: i32 = row1 + (x1 * CHANNELS)

      for (let channel = 0; channel < CHANNELS; channel++) {
        const top: f32 = lerp(unchecked(fieldGrid[topLeft + channel]), unchecked(fieldGrid[topRight + channel]), blendX)
        const bottom: f32 = lerp(unchecked(fieldGrid[bottomLeft + channel]), unchecked(fieldGrid[bottomRight + channel]), blendX)
        const value: f32 = lerp(top, bottom, blendY)

        unchecked(outputBuffer[pointer++] = <u8>Mathf.floor(value + 0.5))
      }
    }
  }
}

export function getBufferPointer(): i32 {
  return changetype<i32>(outputBuffer)
}

export function getBufferCapacity(): i32 {
  return BUFFER_CAPACITY
}

export function render(width: i32, height: i32, time: f32, intensity: f32, quality: f32, pointerX: f32, pointerY: f32): i32 {
  if (width <= 0 || height <= 0) {
    return 0
  }

  const total = width * height * CHANNELS

  if (total > BUFFER_CAPACITY) {
    return -1
  }

  const gridMaximum: f32 = f32(GRID_SIZE - 1)
  const lightX: f32 = clamp(pointerX)
  const lightY: f32 = clamp(pointerY)
  const lift: f32 = 0.62 + (clamp(intensity) * 0.38)
  const tilt: f32 = (lightX * 0.78) + (lightY * 0.52)
  let pointer = 0

  // Model the broad reflected light here, the native-resolution pass adds the fixed foil grain
  for (let gridY = 0; gridY < GRID_SIZE; gridY++) {
    const v: f32 = f32(gridY) / gridMaximum

    for (let gridX = 0; gridX < GRID_SIZE; gridX++) {
      const u: f32 = f32(gridX) / gridMaximum
      // Bend across the bands so the highlight and its colours follow the same curve
      const bend: f32 = ((u - 0.5) * (v - 0.5) * 0.2) + (0.04 * Mathf.sin((v * 7.5) - (u * 4.6) + tilt))
      const phase: f32 = (u * 0.87) + (v * 0.53) + bend - tilt
      const sheen: f32 = 0.5 + (0.5 * Mathf.cos(phase * 11.0))
      const secondary: f32 = 0.5 + (0.5 * Mathf.cos(((u - v) * 16.0) + (tilt * 6.0)))
      const reflection: f32 = Mathf.exp(-(phase * phase) * 62.0)
      const hue: f32 = fract((phase * 2.45) + (tilt * 0.35) + (0.06 * secondary) + (time * 0.018) + 0.36)
      const white: f32 = (reflection * 0.18) + (sheen * secondary * 0.08)
      const brightness: f32 = 0.84 + (sheen * 0.16)
      const alpha: f32 = lift * (0.095 + (sheen * 0.36) + (reflection * 0.17) + (secondary * 0.05))

      writeGridPixel(pointer, hue, brightness, white, alpha)
      pointer += CHANNELS
    }
  }

  rasterizeGrid(width, height)

  return total
}
