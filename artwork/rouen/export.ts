// Save Rouen.pcraft, then use pnpm artwork:rouen to regenerate the repo assets
import { strict as assert } from "node:assert"
import { execFileSync } from "node:child_process"
import {
  copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync,
} from "node:fs"
import { tmpdir } from "node:os"
import {
  dirname, join, resolve, sep,
} from "node:path"

import {
  pack, readPixels as read, writePixels,
} from "./Motion/pack.ts"

import type {
  PhotoCraftDocument,
  PhotoCraftLayer,
  PhotoCraftLayerExport,
  PixelBuffer,
  PixelRect,
  RouenTheme,
  SpriteFrame,
  SpritePlane,
  SpritePosition,
  SpriteTile,
  WindowPane,
} from "../../app/types.ts"

const root = import.meta.dirname
const project = join(root, "Rouen.pcraft")
const cli = process.env["PHOTOCRAFT_CLI"] || "/Applications/PhotoCraft.app/Contents/MacOS/photocraft-cli"
const sync = process.argv[2] === "--sync"
const scratch = mkdtempSync(join(tmpdir(), "rouen-export-"))
const out = join(scratch, "artwork")
const width = 1920
const height = 820

// Name, artboard x and y, frame width and height, count, WebP x and y
const tiles: SpritePlane[] = [
  [ "Sky", -12, -8, 1944, 572, 1, 0, 0 ],
  [ "Sun", 1318, 333, 128, 121, 1, 0, 2370 ],
  [ "Sun streaks", 1280, 305, 204, 165, 1, 1280, 2200 ],
  [ "Cloud banks", -80, 0, 2080, 376, 1, 0, 580 ],
  [ "High wisps", 0, 0, 1728, 160, 1, 0, 960 ],
  [ "Old town", 0, 220, 1920, 600, 1, 0, 1124 ],
  [ "Rooftops", -24, 492, 1576, 344, 1, 0, 1732 ],
  [ "Listener and chimney", 1424, 72, 524, 764, 1, 1584, 1732 ],
  [ "Reflections", 1320, 510, 196, 100, 8, 0, 2090 ],
  [ "Cat", 1656, 500, 72, 88, 12, 0, 2200 ],
  [ "First gull", 1638, 312, 40, 32, 8, 896, 2200 ],
  [ "Second gull", 1681, 328, 40, 32, 8, 896, 2236 ],
  [ "Third gull", 1653, 359, 40, 32, 8, 896, 2272 ],
  [ "Headphones", 1556, 434, 26, 26, 1, 1232, 2200 ],
  [ "Window masks", 0, 0, 527, 121, 1, 0, 2320 ],
]

// Each light has its own canvas rectangle and horizontal offset in the strip
const panes: WindowPane[] = [
  [ 605, 558, 12, 15, 0 ],
  [ 659, 565, 14, 18, 18 ],
  [ 981, 526, 15, 19, 38 ],
  [ 1018, 549, 20, 19, 59 ],
  [ 1076, 553, 34, 27, 85 ],
  [ 1138, 548, 22, 25, 125 ],
  [ 1161, 679, 16, 28, 153 ],
  [ 1221, 670, 14, 24, 175 ],
  [ 815, 651, 18, 33, 195 ],
  [ 860, 650, 20, 33, 219 ],
  [ 904, 647, 18, 34, 245 ],
  [ 1210, 712, 23, 17, 269 ],
  [ 655, 720, 25, 42, 298 ],
  [ 728, 717, 24, 43, 329 ],
  [ 816, 726, 19, 35, 359 ],
  [ 905, 718, 15, 37, 384 ],
  [ 1030, 712, 14, 21, 405 ],
  [ 1161, 718, 16, 24, 425 ],
  [ 1678, 695, 36, 121, 447 ],
  [ 1720, 695, 38, 121, 489 ],
]

function tag(n: number) {
  return String(n)
    .padStart(2, "0")
}

function target(name: string) {
  const path = resolve(out, name)

  assert(path.startsWith(out + sep), "Output path escaped the export directory")
  mkdirSync(dirname(path), { recursive: true })

  return path
}

function json(name: string, value: unknown) {
  writeFileSync(target(name), JSON.stringify(value, null, 2) + "\n")
}

function craft(args: string[]) {
  return execFileSync(cli, args, {
    encoding: "utf8", maxBuffer: 32_000_000,
  })
}

function command(id: string, params: Record<string, unknown>) {
  return [ "--cmd", id, "--params", JSON.stringify(params) ]
}

function write(name: string, pixels: PixelBuffer, w = width) {
  writePixels(target(name), pixels, w)
}

function canvas() {
  return new Uint32Array(width * height)
}

function stack(dest: PixelBuffer, src: PixelBuffer) {
  assert.equal(src.length, dest.length)

  for (let i = 0; i < src.length; i++) {
    if (src[i]! >>> 24 === 255) {
      dest[i] = src[i]!
    } else if (src[i]! >>> 24 !== 0) {
      throw new Error("The pixel art needs hard edges. Check for partly transparent pixels.")
    }
  }
}

function same(a: PixelBuffer, b: PixelBuffer, description: string) {
  assert.equal(a.length, b.length)
  const count = a.reduce((n, pixel, i) => n + Number(pixel !== b[i]), 0)

  assert.equal(count, 0, `${description} differs at ${count} pixels`)
}

function bounds(pixels: PixelBuffer): PixelRect {
  let left = width, top = height, right = -1, bottom = -1

  for (let i = 0; i < pixels.length; i++) {
    if (!(pixels[i]! >>> 24)) {
      continue
    }

    const x = i % width, y = Math.floor(i / width)

    left = Math.min(left, x)
    top = Math.min(top, y)
    right = Math.max(right, x)
    bottom = Math.max(bottom, y)
  }

  assert(right >= left && bottom >= top, "Empty source layer")

  return [ left, top, right, bottom ]
}

function crop(p: PixelBuffer, box: PixelRect, name: string) {
  const [ x, y, w, h ] = box
  const [ l, t, r, b ] = bounds(p)

  assert(l >= x && t >= y && r < x + w && b < y + h, `${name} extends outside its website frame`)
  const frame = new Uint32Array(w * h)

  for (let j = 0; j < h; j++) {
    frame.set(p.subarray(((y + j) * width) + x, ((y + j) * width) + x + w), j * w)
  }

  return frame
}

// Remove pixels that stay covered throughout the full parallax range, including the safety margin
function occlude(back: PixelBuffer, front: PixelBuffer, dx: number, dy: number) {
  const pitch = width + 1
  const holes = new Uint32Array(pitch * (height + 1))

  for (let y = 0; y < height; y++) {
    let count = 0

    for (let x = 0; x < width; x++) {
      if (!front[(y * width) + x]) {
        count++
      }

      holes[((y + 1) * pitch) + x + 1] = count + holes[(y * pitch) + x + 1]!
    }
  }

  for (let y = 0; y < height; y++) {
    const t = Math.max(0, y - dy) * pitch, b = Math.min(height, y + dy + 1) * pitch

    for (let x = 0; x < width; x++) {
      const l = Math.max(0, x - dx), r = Math.min(width, x + dx + 1)

      if ((holes[b + r]! - holes[b + l]!) === (holes[t + r]! - holes[t + l]!)) {
        back[(y * width) + x] = 0
      }
    }
  }
}

function composite(parts: Map<number, PixelBuffer>, first: number, last: number, skip = 0) {
  const result = canvas()

  for (let i = first; i <= last; i++) {
    if (i !== skip && parts.has(i)) {
      stack(result, parts.get(i)!)
    }
  }

  return result
}

function scenery(parts: Map<number, PixelBuffer>) {
  const sky = composite(parts, 1, 4, 3)
  const sun = parts.get(3)!
  const streaks = parts.get(7)!
  const haze = canvas()

  for (let i = 0; i < sky.length; i++) {
    if (!streaks[i]) {
      continue
    }

    if (sun[i]) {
      haze[i] = streaks[i]!
    } else {
      sky[i] = streaks[i]!
    }
  }

  const town = composite(parts, 8, 36)
  const roofs = composite(parts, 37, 41)
  const listener = composite(parts, 42, 58)

  occlude(sky, town, 14, 10)
  occlude(town, listener, 26, 15)
  occlude(town, roofs, 14, 10)
  occlude(roofs, listener, 24, 16)

  return [ sky, sun, haze, parts.get(6)!, parts.get(5)!, town, roofs, listener ]
}

function plane(src: PixelBuffer, tile: SpritePlane, edge: PixelBuffer) {
  const [ name, x, y, w, h ] = tile
  const result = new Uint32Array(w * h)

  for (let row = 0; row < h; row++) {
    for (let col = 0; col < w; col++) {
      let u = x + col, v = y + row

      if (name === "Listener and chimney" && u >= width) {
        result[(row * w) + col] = edge[(row * 28) + u - width]!

        continue
      }

      if (name === "Cloud banks" && (u < 0 || u >= width)) {
        continue
      }

      if (u < 0) {
        u = -u - 1
      }

      if (v < 0) {
        v = -v - 1
      }

      if (u >= width) {
        u = (2 * width) - u - 1
      }

      if (v >= height) {
        v = (2 * height) - v - 1
      }

      result[(row * w) + col] = src[(v * width) + u]!
    }
  }

  return result
}

function swatches(title: string, colors: Set<number>) {
  function text(s: string) {
    const data = Buffer.from(s + "\0", "utf16le")
      .swap16()
    const size = Buffer.alloc(2)

    size.writeUInt16BE(data.length / 2)

    return Buffer.concat([ size, data ])
  }

  function block(type: number, body: Buffer) {
    const head = Buffer.alloc(6)

    head.writeUInt16BE(type)
    head.writeUInt32BE(body.length, 2)

    return Buffer.concat([ head, body ])
  }

  const header = Buffer.from("415345460001000000000000", "hex")

  header.writeUInt32BE(colors.size + 2, 8)
  const data = [ header, block(0xc001, text(title)) ]

  for (const c of colors) {
    const rgb = Buffer.from([ c & 255, (c >>> 8) & 255, (c >>> 16) & 255 ])
    const values = Buffer.alloc(14)

    rgb.forEach((v, i) => values.writeFloatBE(v / 255, i * 4))
    values.writeUInt16BE(2, 12)
    data.push(block(1, Buffer.concat([
      text("#" + rgb.toString("hex")
        .toUpperCase()), Buffer.from("RGB "), values,
    ])))
  }

  data.push(block(0xc002, Buffer.alloc(0)))
  writeFileSync(target(`Swatches/${title}.ase`), Buffer.concat(data))
}

function flatten(layers: PhotoCraftLayer[]): PhotoCraftLayer[] {
  return layers.flatMap((layer) => (layer.children
    ? flatten(layer.children)
    : [layer]))
}

function exportView(theme: RouenTheme, doc: PhotoCraftDocument, sources: Map<string, string>, previews: Map<string, string>) {
  console.log("Building the " + theme + " scene and its groups")
  const name = theme.toLowerCase()
  const parts = new Map<number, PixelBuffer>()
  const files = new Map<string, string>()
  const poster = canvas()
  const emptyRooftop = canvas()
  const groups = []
  const layers = []
  const frames: SpriteFrame[] = []
  const scene = doc.layers.toReversed()
    .filter((g) => !g.name.startsWith("Animation · ") && g.name !== "Window lights")
  const order = scene.flatMap((g) => g.children!.toReversed())
    .filter((l) => l.name.startsWith("Dusk · "))
    .map((l) => l.name.slice(7))
  const motion = doc.layers.find((g) => g.name === "Animation · " + theme)!
  const windows = doc.layers.find((g) => g.name === "Window lights")!.children!
  const prefix = theme + " · "

  // These boundaries separate the sky, town, roof planes and listener in the website
  assert.equal(order.length, 58)
  assert.deepEqual([ 1, 3, 5, 6, 8, 36, 37, 42, 58 ].map((n) => order[n - 1]), [ "Atmosphere", "Sun", "High wisps", "Cloud banks", "Distant ridges", "Red tiles", "Lower roofs", "Back ridge", "Headphones" ])

  function saveLayer(layer: PhotoCraftLayer, file: string) {
    const source = sources.get(layer.name)

    assert(source, `Missing layer ${layer.name}`)
    copyFileSync(source, target(file))
    files.set(layer.name, file)

    return file
  }

  for (const group of motion.children!) {
    for (const l of group.children!) {
      saveLayer(l, `Layers/Animation/${theme}/${group.name.slice(prefix.length)}/${l.name.slice(prefix.length)}.png`)
    }
  }

  function pose(label: string, n: number) {
    const group = motion.children!.find((g) => g.name === prefix + label + " frames")
    const key = prefix + label + " " + tag(n)
    const layer = group?.children?.find((l) => l.name === key || l.name.startsWith(key + " · "))

    assert(layer, "Missing " + key)

    return layer
  }

  // Both outputs read the same four pose 01 layers, keeping the river and headphones still on the posters
  const sceneGroups = scene.map((g) => ({
    name: g.name,
    children: g.children!.toReversed()
      .filter((l) => l.name.startsWith("Dusk · ") === (theme === "Dusk")),
  }))
  const cat = pose("Cat", 1)
  const resting = [ pose("First gull", 1), pose("Second gull", 1), pose("Third gull", 1), cat ]

  sceneGroups.push({
    name: "Pose 01", children: resting,
  })
  order.push(...resting.map((l) => l.name.replace(/^Dusk · /, "")))

  if (theme === "Dusk") {
    sceneGroups.push({
      name: "Window lights", children: windows,
    })
    order.push(...windows.map((l) => l.name))
  }

  for (const [ i, group ] of sceneGroups.entries()) {
    const part = canvas()
    const label = tag(i + 1) + " - " + group.name

    if (group.name === "Window lights") {
      same(poster, read(previews.get("Dusk · Windows off")!), "Unlit windows")
    }

    for (const l of group.children) {
      const title = l.name.replace(/^Dusk · /, "")
      const n = order.indexOf(title) + 1

      assert(n > 0, l.name)
      const file = files.get(l.name) ?? saveLayer(l, `Layers/${theme}/${label}/${tag(n)} - ${title}.png`)
      const pixels = read(target(file))

      parts.set(n, pixels)
      layers.push({
        file, layer: l.name, group: group.name, order: n, bounds: bounds(pixels),
      })
      stack(part, pixels)
      stack(poster, pixels)

      // The motion sheet has already discarded pixels behind the listener, so build the 404 from the original layers
      if (group.name !== "EDM115" && l !== cat) {
        stack(emptyRooftop, pixels)
      }
    }

    const groupFile = `Groups/${theme}/${label}.png`

    write(groupFile, part)
    groups.push({
      file: groupFile, group: group.name, order: i + 1,
    })
  }

  const fromGroups = canvas()

  for (const group of groups) {
    stack(fromGroups, read(target(group.file)))
  }

  same(fromGroups, poster, theme + " groups")
  same(poster, read(previews.get(theme)!), theme + " native composition")
  assert(!poster.includes(0))
  assert(!emptyRooftop.includes(0))
  console.log(`${theme} matched the PhotoCraft render from ${layers.length} layers and ${groups.length} groups`)
  const colors = new Set(poster)

  swatches("Rouen - " + theme, colors)
  write(`Exports/${name}.png`, poster)
  write(`Motion/WebP/${name}.webp`, poster)
  write(`Motion/WebP/${name}-404.webp`, emptyRooftop)
  console.log("Extracting the " + theme + " poses and parallax planes")

  function frame(layer: string, box: PixelRect, tile: string, offset: number, path: string) {
    const file = files.get(layer)

    assert(file, layer)
    const p = crop(read(target(file)), box, layer)
    const dest = `Motion/Frames/${theme}/${path}.png`

    write(dest, p, box[2])
    frames.push({
      layer, file, crop: dest, box, tile, offset,
    })

    return p
  }

  const planes = scenery(parts)
  const edge = frame(theme + " · Right edge", [ 1870, 28, 28, 764 ], "Listener and chimney", 496, "Right edge")
  const layout: SpriteTile[] = []
  const nativeSheet = read(previews.get(theme + " · Sprites")!)
  const contact = canvas()
  const shots: Record<string, SpritePosition> = {
    "Cat": [ 176, 125 ],
    "First gull": [ 1250, 92 ],
    "Second gull": [ 1250, 149 ],
    "Third gull": [ 1250, 206 ],
    "Reflections": [ 176, 320 ],
    "Sun": [ 176, 575 ],
    "Headphones": [ 470, 620 ],
    "Window masks": [ 1190, 575 ],
  }

  for (const [ i, tile ] of tiles.entries()) {
    const [ label, x, y, w, h, count, u, v ] = tile
    const wide = w * count
    const file = label + ".png"
    let pixels: PixelBuffer = new Uint32Array(wide * h)

    if (label === "Window masks") {
      // Only the twenty pane rectangles belong here. The sun uses the clear space below the first panes
      if (theme === "Dusk") {
        for (const [ j, [ left, top, pw, ph, start ]] of panes.entries()) {
          const key = windows[j]!.name
          const p = frame(key, [ left, top, pw, ph ], label, start, "Window lights/" + tag(j + 1))

          for (let r = 0; r < ph; r++) {
            pixels.set(p.subarray(r * pw, (r + 1) * pw), (w * r) + start)
          }
        }
      }
    } else if (count > 1) {
      for (let f = 0; f < count; f++) {
        const key = pose(label, f + 1).name
        const p = frame(key, [ x, y, w, h ], label, w * f, label + "/" + tag(f + 1))

        for (let r = 0; r < h; r++) {
          pixels.set(p.subarray(r * w, (r + 1) * w), (wide * r) + (w * f))
        }
      }
    } else if (label === "Sun" || label === "Headphones") {
      const key = label === "Headphones"
        ? theme + " · Headphone pulse"
        : theme === "Day"
          ? "Day · Sun for motion"
          : "Dusk · Sun"

      pixels = frame(key, [ x, y, w, h ], label, 0, label)
    } else {
      pixels = plane(planes[i]!, tile, edge)
    }

    if (shots[label]) {
      const [ left, top ] = shots[label]

      for (let r = 0; r < h; r++) {
        contact.set(pixels.subarray(r * wide, (r + 1) * wide), (width * (r + top)) + left)
      }
    }

    write(`Motion/${theme}/${file}`, pixels, wide)
    layout.push({
      file, x: u, y: v, frameWidth: w, frameHeight: h, frames: count,
    })
  }

  same(contact, nativeSheet, theme + " sprite view")
  write(`Exports/${name}-sprites.png`, contact)
  json(`Motion/${theme}/layout.json`, layout)
  console.log(`${theme} matched the sprite view. Packing ${layout.length} tiles`)
  const sheet = pack(join(out, "Motion", theme), target(`Motion/WebP/${name}-motion.webp`))
  const additional = new Set(sheet)

  additional.delete(0)

  for (const c of colors) {
    additional.delete(c)
  }

  swatches(`Rouen - ${theme} motion`, additional)

  return {
    layers, groups, frames,
  }
}

function exportAll() {
  const doc: PhotoCraftDocument = JSON.parse(craft([ "info", project, "--compact" ]))
  const layers = flatten(doc.layers)

  assert.equal(doc.width, width)
  assert.equal(doc.height, height)
  assert.equal(layers.length, 228, "Keep the layer structure of Rouen.pcraft when editing the artwork")
  assert.equal(new Set(layers.map((l) => l.name)).size, layers.length)
  assert(layers.every((l) => l.kind === "Pixel"))
  console.log(`Exporting ${layers.length} pixel layers from ${project}`)
  const day = command("layerComp.apply", { comp: "Day" })
  const raw = craft([
    "run", project, "--no-gpu", ...day, ...command("file.export.layersToFiles", {
      dir: scratch, prefix: "Layer", format: "png", visibleOnly: false, trim: false,
    }), "--out", target("Rouen.psd"),
  ])
  const result: PhotoCraftLayerExport = JSON.parse(raw.trim()
    .split("\n")
    .find((line) => line.includes("\"file.export.layersToFiles\""))!).result

  assert.equal(result.files.length, layers.length)
  assert.equal(result.skipped.length, 0)
  const sources = new Map(layers.map((l, i) => [ l.name, result.files[i]! ]))
  const wanted = [ "Day", "Dusk", "Day · Sprites", "Dusk · Sprites", "Dusk · Windows off" ]
  const comps = doc.layerComps.filter((c) => wanted.includes(c.name))

  assert.equal(comps.length, wanted.length)
  const render = craft([
    "run", project, "--no-gpu", ...command("file.export.layerCompsToFiles", {
      dir: scratch, prefix: "View", format: "png24", comps: comps.map((c) => c.id),
    }),
  ])
  const viewsOnDisk: string[] = JSON.parse(render).result.files

  assert.equal(viewsOnDisk.length, comps.length)
  const previews = new Map(comps.map((c, i) => [ c.name, viewsOnDisk[i]! ]))

  write("Exports/dusk-windows-off.png", read(previews.get("Dusk · Windows off")!))
  const views = {
    Day: exportView("Day", doc, sources, previews), Dusk: exportView("Dusk", doc, sources, previews),
  }
  const order = "Stack the scene layers or groups from bottom to top in ascending order at (0, 0). The cat and gulls use the matching pose 01 files in Layers/Animation. Other poses are alternatives. Each frame box is [x, y, width, height] and each offset is measured in pixels from the left of its strip."

  json("Layer order.json", {
    name: "Rouen", width, height, order, views, comps: doc.layerComps.map((c) => c.name),
  })
}

// Validate both palettes in a temporary directory before publishing any file
function publish() {
  const destination = sync
    ? root
    : resolve(process.argv[2] ?? join(root, `Export ${new Date()
        .toISOString()
        .replaceAll(":", "-")}`))
  const website = resolve(root, "../../public/img/rouen")

  if (sync) {
    assert(existsSync(website), "Run --sync from the artwork/rouen folder in the website repo")
  } else {
    assert(!existsSync(destination), "Choose a new folder to keep previous exports intact")
  }

  for (const entry of readdirSync(out, {
    recursive: true, withFileTypes: true,
  })) {
    if (!entry.isFile()) {
      continue
    }

    const source = join(entry.parentPath, entry.name)
    const file = sync && entry.parentPath === join(out, "Motion", "WebP")
      ? join(website, entry.name)
      : join(destination, source.slice(out.length + 1))

    if (existsSync(file) && readFileSync(source)
      .equals(readFileSync(file))) {
      continue
    }

    mkdirSync(dirname(file), { recursive: true })
    copyFileSync(source, file)
  }

  console.log("Finished " + destination)
}

try {
  exportAll()
  publish()
} finally {
  rmSync(scratch, {
    recursive: true, force: true,
  })
}
