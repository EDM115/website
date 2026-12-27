import type {
  ProjectSearch,
  SearchableProject,
} from "~/types"

function normalize(value: string) {
  return value.toLowerCase()
    .normalize("NFD")
    .replaceAll(/\p{M}/gu, "")
}

function words(value: string) {
  return value.match(/[\p{L}\p{N}]+/gu) ?? []
}

// Only branch at a mismatch, spending at most two edits per word, including adjacent transpositions
function closeMatch(term: string, word: string, edits: number): boolean {
  if (!edits) {
    return term === word
  }

  if (Math.abs(term.length - word.length) > edits) {
    return false
  }

  let i = 0

  while (i < term.length && term[i] === word[i]) {
    i++
  }

  if (i === term.length || i === word.length) {
    return true
  }

  const termTail = term.slice(i + 1)
  const wordTail = word.slice(i + 1)

  return closeMatch(termTail, wordTail, edits - 1)
    || closeMatch(termTail, word.slice(i), edits - 1)
    || closeMatch(term.slice(i), wordTail, edits - 1)
    || (term[i] === word[i + 1] && term[i + 1] === word[i] && closeMatch(term.slice(i + 2), word.slice(i + 2), edits - 1))
}

// Build once per locale, keeping links searchable without fuzzy matches on common URL fragments
export function createProjectSearch<T extends SearchableProject>(projects: T[]): ProjectSearch<T> {
  const index = projects.map((project) => {
    const names = [ normalize(project.title), project.slug, project.slug.replaceAll("-", "") ]
    const details = normalize([ project.description, ...project.actions.map((action) => action.text) ].join("\n"))
    const links = normalize([ project.link, ...project.actions.map((action) => action.link) ].join("\n"))

    return {
      project,
      names,
      details,
      links,
      nameWords: [...new Set(words(names.join(" ")))],
      // Avoid common short words producing irrelevant hits, like "code" for "codex"
      detailWords: words(details)
        .filter((word) => word.length >= 5),
    }
  })

  return function search(query) {
    const keyword = normalize(query.trim())
    const terms = words(keyword)

    function rank(entry: typeof index[number]) {
      if (entry.names.includes(keyword)) {
        return 0
      }

      if (entry.names.some((name) => name.includes(keyword))) {
        return 1
      }

      if (entry.details.includes(keyword) || entry.links.includes(keyword)) {
        return 2
      }

      if (!terms.length) {
        return Infinity
      }

      let score = 3

      for (const term of terms) {
        if (entry.names.some((name) => name.includes(term))) {
          continue
        }

        const edits = term.length >= 8
          ? 2
          : 1
        const minLength = terms.length === 1
          ? 4
          : 3

        if (entry.details.includes(term) || entry.links.includes(term)) {
          score++
        } else if (term.length >= minLength && entry.nameWords.some((word) => closeMatch(term, word, edits))) {
          score += 2
        } else if (term.length >= 4 && entry.detailWords.some((word) => closeMatch(term, word, edits))) {
          score += 3
        } else {
          return Infinity
        }
      }

      return score
    }

    return index.map((entry) => ({
      project: entry.project, score: rank(entry),
    }))
      .filter(({ score }) => Number.isFinite(score))
      .toSorted((a, b) => a.score - b.score)
      .map(({ project }) => project)
  }
}
