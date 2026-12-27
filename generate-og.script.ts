import { execFileSync } from "node:child_process"
import {
  mkdir, readFile, writeFile,
} from "node:fs/promises"
import {
  dirname, join,
} from "node:path"
import { parseArgs } from "node:util"

const {
  positionals, values,
} = parseArgs({
  allowPositionals: true,
  options: {
    thumbnail: { type: "boolean" },
    port: { type: "string" },
  },
})

const [path] = positionals

if (positionals.length !== 1 || !path || !(/^\/(?:[\w-]+\/)*[\w-]*$/).test(path)) {
  throw new Error("Usage : pnpm cli:generate-og /projects/spendly [--port 8888] [--thumbnail]")
}

const route = path.replace(/\/$/, "")
const port = Number(values.port ?? 8888)

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("Invalid dev server port")
}

// Request the page's actual Takumi render, including its selected template, fonts and props
const response = await fetch(`http://localhost:${port}/_og/r${route}.png`, { signal: AbortSignal.timeout(35_000) })
  .catch((cause: unknown) => {
    throw new Error(`Could not reach Nuxt on port ${port}, start pnpm dev first`, { cause })
  })

if (!response.ok || !response.headers.get("content-type")
  ?.startsWith("image/png")) {
  throw new Error(`No Open Graph image for ${path} (HTTP ${response.status})`)
}

const png = Buffer.from(await response.arrayBuffer())
const output = join(import.meta.dirname, ".output/og", `${route || "index"}.png`)

await mkdir(dirname(output), { recursive: true })
await writeFile(output, png)
console.log(output)

if (values.thumbnail) {
  const slug = (/^\/projects\/([\w-]+)$/).exec(route)?.[1]

  if (!slug) {
    throw new Error("--thumbnail requires a project detail page")
  }

  // Pages with a custom OG image already have original artwork for the directory
  const page = await readFile(join(import.meta.dirname, "app/pages/projects", `${slug}.vue`), "utf8")

  if (page.includes(":image=")) {
    throw new Error(`${slug} has custom artwork, keeping its thumbnail intact`)
  }

  const file = join(import.meta.dirname, "public/img/projects", `${slug}.webp`)
  const webp = execFileSync("magick", [ "png:-", "-strip", "-quality", "90", "webp:-" ], {
    input: png,
    maxBuffer: 8_000_000,
  })

  await writeFile(file, webp)
  console.log(file)
}
