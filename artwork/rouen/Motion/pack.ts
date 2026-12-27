// Repack the two sheets from the PNG strips without opening PhotoCraft
import { strict as assert } from "node:assert"
import { execFileSync } from "node:child_process"
import {
  mkdirSync, readFileSync,
} from "node:fs"
import {
  join, resolve,
} from "node:path"

import type { SpriteTile } from "../../../app/types.ts"

const sheetWidth = 2112
const sheetHeight = 2496

export function readPixels(path: string): Uint32Array {
  const buffer = execFileSync("magick", [ path, "-alpha", "on", "-depth", "8", "rgba:-" ], { maxBuffer: 32_000_000 })

  return new Uint32Array(buffer.buffer, buffer.byteOffset, buffer.length / 4)
}

export function writePixels(path: string, pixels: Uint32Array, width: number): void {
  const args = [ "-size", `${width}x${pixels.length / width}`, "-depth", "8", "rgba:-", "-strip" ]
  const raw = Buffer.from(pixels.buffer, pixels.byteOffset, pixels.byteLength)
  const webp = path.endsWith(".webp")

  if (webp) {
    args.push("-define", "webp:lossless=true", "-define", "webp:method=6", "-quality", "100")
  }

  execFileSync("magick", [ ...args, path ], { input: raw })

  if (webp) {
    const readBack = readPixels(path)

    assert.equal(readBack.length, pixels.length)
    assert(pixels.every((color, i) => readBack[i] === color), `Lossy WebP export for ${path}`)
  }
}

export function pack(folder: string, output: string): Uint32Array {
  const layout: SpriteTile[] = JSON.parse(readFileSync(join(folder, "layout.json"), "utf8"))
  const sheet = new Uint32Array(sheetWidth * sheetHeight)

  for (const tile of layout) {
    const file = join(folder, tile.file)
    const w = tile.frameWidth * tile.frames
    const h = tile.frameHeight
    const size = execFileSync("magick", [ "identify", "-format", "%wx%h", file ], { encoding: "utf8" })

    assert.equal(size, `${w}x${h}`, `Unexpected size for ${file}`)
    assert(tile.x >= 0 && tile.y >= 0 && tile.x + w <= sheetWidth && tile.y + h <= sheetHeight)

    // The top of the sun occupies transparent space below the first window masks
    const pixels = readPixels(file)

    for (let r = 0; r < h; r++) {
      const row = ((tile.y + r) * sheetWidth) + tile.x

      for (let c = 0; c < w; c++) {
        const color = pixels[(r * w) + c]!

        if (!(color >>> 24)) {
          continue
        }

        assert.equal(sheet[row + c], 0, "Overlapping artwork in " + tile.file)
        sheet[row + c] = color
      }
    }
  }

  writePixels(output, sheet, sheetWidth)

  return sheet
}

if (import.meta.main) {
  const out = process.argv[2]
    ? resolve(process.argv[2])
    : join(import.meta.dirname, "WebP")

  mkdirSync(out, { recursive: true })

  for (const theme of [ "Day", "Dusk" ]) {
    const file = join(out, `${theme.toLowerCase()}-motion.webp`)

    pack(join(import.meta.dirname, theme), file)
    console.log(file)
  }
}
