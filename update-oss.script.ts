import { writeFile } from "node:fs/promises"

import contributions from "./app/assets/data/contributions.json" with { type: "json" }
import {
  isRecord,
  queryGitHub,
} from "./scripts/github.ts"

function contributionState(type: string, entry: Record<string, unknown>) {
  const state = entry["state"]

  if (type === "pr" && state === "MERGED") {
    return "merged"
  }

  if (state === "OPEN") {
    return type === "pr" && entry["isDraft"]
      ? "draft"
      : "open"
  }

  if (state !== "CLOSED") {
    return undefined
  }

  switch (entry["stateReason"]) {
    case "DUPLICATE": return "duplicate"
    case "NOT_PLANNED": return "ignored"
    default: return "closed"
  }
}

// Use the original array index as the alias, issue and PR numbers are only unique within a repository
const fields: string[] = []

for (const [ index, item ] of contributions.entries()) {
  const match = (/^https:\/\/github\.com\/([\w.-]+)\/([\w.-]+)\/(?:pull|issues)\/(\d+)$/).exec(item.link)

  if (!match) {
    console.log(`Keeping archived entry ${item.link}`)

    continue
  }

  const [ , owner, repo, number ] = match
  const detail = item.type === "pr"
    ? `pullRequest(number: ${number}) { title state isDraft }`
    : `issue(number: ${number}) { title state stateReason }`

  fields.push(`r${index}: repository(owner: "${owner}", name: "${repo}") { visibility entry: ${detail} }`)
}

const data = await queryGitHub(fields)
let updated = 0
let checked = 0

for (const [ index, item ] of contributions.entries()) {
  const key = `r${index}`

  if (!(key in data)) {
    continue
  }

  const repo = data[key]
  const entry = isRecord(repo) && repo["visibility"] === "PUBLIC" && repo["entry"]
  const state = isRecord(entry) && contributionState(item.type, entry)

  if (!state || !isRecord(entry) || typeof entry["title"] !== "string") {
    console.warn(`Keeping previous data for ${item.link}`)

    continue
  }

  checked++
  const description = entry["title"].replaceAll("`", "")

  if (item.state !== state || item.description !== description) {
    console.log(`${item.link} · ${item.state} → ${state} · ${description}`)
    item.state = state
    item.description = description
    updated++
  }
}

if (fields.length && !checked) {
  throw new Error("No contributions could be refreshed")
}

if (updated) {
  await writeFile(new URL("./app/assets/data/contributions.json", import.meta.url), `${JSON.stringify(contributions, null, 2)}\n\n`, "utf8")
}

console.log(`Checked ${checked} of ${contributions.length} contributions, updated ${updated}`)
