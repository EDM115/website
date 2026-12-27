import { execFile } from "node:child_process"
import { promisify } from "node:util"

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null
}

// Keep credentials in the CLI on developer machines and use the workflow token directly on runners
export async function queryGitHub(fields: string[]): Promise<Record<string, unknown>> {
  const query = `query { ${fields.join(" ")} }`
  const token = process.env["GH_TOKEN"] || process.env["GITHUB_TOKEN"]
  let response: unknown

  if (token) {
    const result = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ query }),
    })

    if (!result.ok) {
      throw new Error(`GitHub API returned HTTP ${result.status}`)
    }

    response = await result.json()
  } else {
    // gh can exit nonzero for a deleted repository but still return the other results
    const { stdout } = await promisify(execFile)("gh", [ "api", "--hostname", "github.com", "graphql", "-f", `query=${query}` ])
      .catch((error: unknown) => {
        if (isRecord(error) && typeof error["stdout"] === "string" && error["stdout"]) {
          return { stdout: error["stdout"] }
        }

        throw new Error("Cannot query GitHub, sign in with gh auth login or set GH_TOKEN")
      })

    response = JSON.parse(stdout)
  }

  if (!isRecord(response) || !isRecord(response["data"])) {
    throw new Error("GitHub returned no GraphQL data")
  }

  return response["data"]
}
