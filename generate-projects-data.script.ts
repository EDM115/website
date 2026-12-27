import {
  readdir,
  readFile,
  writeFile,
} from "node:fs/promises"
import { join } from "node:path"
import {
  isRecord,
  queryGitHub,
} from "./scripts/github.ts"

import type {
  GithubRepoResponse,
  ProjectData,
  ProjectPageConfig,
} from "./app/types.ts"

function extractProjectConfig(vueSource: string, path: string): ProjectPageConfig | null {
  const componentMatch = vueSource.match(/<HomeProjectPage\b([\s\S]*?)\/>/m)

  if (!componentMatch?.[1]) {
    return null
  }

  const attrs = componentMatch[1]
  const repoMatch = attrs.match(/\bname\s*=\s*["']([^"']+)["']/)

  if (!repoMatch?.[1]) {
    return null
  }

  const branchMatch = attrs.match(/\bbranch\s*=\s*["']([^"']+)["']/)

  return {
    repo: repoMatch[1],
    branch: branchMatch?.[1] || "master",
    path,
  }
}

async function readProjectPages(projectsDir: string): Promise<ProjectPageConfig[]> {
  const entries = await readdir(projectsDir, { withFileTypes: true })
  const pages = entries
    .filter((entry) => entry.isFile() && entry.name.endsWith(".vue"))
    .map((entry) => entry.name)

  const configs = await Promise.all(pages.map(async (fileName) => {
    const source = await readFile(join(projectsDir, fileName), "utf-8")
    const path = fileName.replace(/\.vue$/, "")

    return extractProjectConfig(source, path)
  }))

  return configs.filter((item): item is ProjectPageConfig => Boolean(item))
}

function isPublicRepo(value: unknown): value is GithubRepoResponse {
  return isRecord(value)
    && (value["visibility"] === "PUBLIC" || value["visibility"] === "public")
    && typeof value["full_name"] === "string" && value["full_name"].length > 0
    && (value["description"] === null || typeof value["description"] === "string")
}

async function fetchWithGh(projects: ProjectPageConfig[]) {
  const metadata = new Map<string, GithubRepoResponse>()

  if (!projects.length) {
    return metadata
  }

  // Query all repositories in one request and let gh handle authentication and token refresh
  const fields = projects.map(({ repo }, index) => {
    const [ owner, name ] = repo.split("/")

    return `r${index}: repository(owner: ${JSON.stringify(owner)}, name: ${JSON.stringify(name)}) { full_name: nameWithOwner description visibility }`
  })

  const data = await queryGitHub(fields)
    .catch(() => null)

  if (!data) {
    console.log("Authenticated GitHub request unavailable, using the public REST API")

    return metadata
  }

  for (const [ index, project ] of projects.entries()) {
    const repo = data[`r${index}`]

    if (isPublicRepo(repo)) {
      metadata.set(project.repo, repo)
    }
  }

  return metadata
}

async function fetchRepoMetadata(repo: string): Promise<GithubRepoResponse> {
  const response = await fetch(`https://api.github.com/repos/${repo}`, {
    headers: {
      "Accept": "application/vnd.github+json",
      "X-GitHub-Api-Version": "2026-03-10",
    },
  })

  if (!response.ok) {
    throw new Error(`GitHub API failed for ${repo} (status ${response.status})`)
  }

  const json: unknown = await response.json()

  if (!isPublicRepo(json)) {
    throw new Error(`GitHub API returned no public metadata for ${repo}`)
  }

  return json
}

async function previousMetadata(path: string) {
  const saved = new Map<string, GithubRepoResponse>()
  const projects: unknown = await readFile(path, "utf8")
    .then((content) => JSON.parse(content))
    .catch(() => [])

  if (Array.isArray(projects)) {
    for (const project of projects) {
      if (isRecord(project) && typeof project["repo"] === "string" && typeof project["name"] === "string" && typeof project["description"] === "string") {
        saved.set(project["repo"], {
          full_name: project["name"], description: project["description"],
        })
      }
    }
  }

  return saved
}

function dedupeProjects(projects: ProjectPageConfig[]): ProjectPageConfig[] {
  const unique = new Map<string, ProjectPageConfig>()

  for (const project of projects) {
    unique.set(`${project.repo}::${project.branch}`, project)
  }

  return [...unique.values()]
}

async function generateProjectsData(): Promise<void> {
  console.log("🔄️ Generating projects metadata...\n")

  const cwd = process.cwd()
  const projectsDir = join(cwd, "app", "pages", "projects")
  const outputPath = join(cwd, "app", "assets", "data", "projects.json")

  const projectConfigs = dedupeProjects(await readProjectPages(projectsDir))
  const metadata = await fetchWithGh(projectConfigs)
  const generated: ProjectData[] = []
  let saved: Map<string, GithubRepoResponse> | undefined

  if (metadata.size) {
    console.log(`Retrieved ${metadata.size} public repositories via GitHub GraphQL`)
  }

  for (const config of projectConfigs) {
    let details = metadata.get(config.repo)

    if (!details) {
      // Keep public REST requests sequential and retain the last description when rate limited
      // oxlint-disable-next-line no-await-in-loop
      details = await fetchRepoMetadata(config.repo)
        .catch(async (error: unknown) => {
          saved ??= await previousMetadata(outputPath)
          console.warn(`⚠️  Could not fetch ${config.repo}, using fallback data`, error)

          return saved.get(config.repo)
        })
    }

    generated.push({
      ...config,
      name: details?.full_name ?? config.repo,
      description: details?.description ?? "",
    })
  }

  generated.sort((a, b) => a.repo.localeCompare(b.repo))

  await writeFile(outputPath, `${JSON.stringify(generated, null, 2)}\n`, "utf-8")

  console.log(`✅ Generated app/assets/data/projects.json (${generated.length} projects)\n`)
}

try {
  await generateProjectsData()
} catch (error) {
  console.error("❌ Error generating project data :", error)
  process.exitCode = 1
}
