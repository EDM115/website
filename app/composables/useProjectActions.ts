import sparkles from "~icons/lucide/sparkles"
import mdiBookOutline from "~icons/mdi/bookOutline"
import mdiLinkVariant from "~icons/mdi/linkVariant"
import simpleGithub from "~icons/simple-icons/github"
import simpleNpm from "~icons/simple-icons/npm"
import simplePypi from "~icons/simple-icons/pypi"
import simpleRust from "~icons/simple-icons/rust"

import type { ProjectAction } from "~/types"

// Repositories whose names or owners differ from the page slug
const repositories: Record<string, string> = {
  "spendly": "EDM115/Spendly",
  "mpgram": "EDM115/MPGram",
  "thoughts": "EDM115/THOUGHTS",
  "edm115-ohmyposh-theme": "EDM115/EDM115-ohmyposh-theme",
  "senescalade": "EDM115-org/Senescalade",
  "bulk-youtube-download": "EDM115/Bulk-YouTube-Download",
  "vgm-khi-download": "EDM115/VGM-KHI-download",
  "markdown-syntax-fr": "EDM115/Markdown_Syntax_FR",
  "the-very-restrictive-license": "EDM115/The-Very-Restrictive-License",
}

export function useProjectActions() {
  const { t } = useI18n()

  function npmx(name: string) {
    return {
      text: t("projects.npm"),
      link: `https://www.npmx.dev/package/${name}`,
      icon: simpleNpm,
    }
  }

  function pypi(name: string) {
    return {
      text: t("projects.pypi"),
      link: `https://pypi.org/project/${name}/`,
      icon: simplePypi,
    }
  }

  function skill(link: string) {
    return {
      text: t("projects.more-info"),
      link,
      icon: sparkles,
    }
  }

  const links = computed<Record<string, ProjectAction[]>>(() => ({
    "unzip-bot": [
      {
        text: t("projects.more-info"),
        link: "/unzip",
        icon: mdiLinkVariant,
      },
    ],
    "monorepo-hash": [npmx("monorepo-hash")],
    "spendly": [
      {
        text: t("projects.demo"),
        link: "https://spendly.edm115.dev",
        icon: mdiLinkVariant,
      },
    ],
    "miniproto": [
      {
        text: t("projects.documentation"),
        link: "https://miniproto.edm115.dev",
        icon: mdiBookOutline,
      },
      pypi("miniproto"),
      {
        text: t("projects.crates"),
        link: "https://crates.io/crates/miniproto",
        icon: simpleRust,
      },
    ],
    "mpgram": [pypi("mpgram")],
    "skills": [skill("https://skills.sh/EDM115/skills")],
    "thoughts": [skill("https://www.skills.sh/edm115/thoughts/thoughts")],
    "palex": [npmx("palex")],
    "js-imports-sort": [npmx("js-imports-sort")],
    "booleanfix": [pypi("booleanfix")],
    "random-algorithm": [pypi("random-algorithm")],
    "edm115-lint": [npmx("edm115-lint")],
    "light-odometer": [npmx("light-odometer")],
  }))

  return function projectActions(slug: string, name?: string): ProjectAction[] {
    const repo = repositories[slug] ?? name ?? `EDM115/${slug}`

    return [
      ...links.value[slug] ?? [],
      {
        text: name ?? t("opensource.link"),
        link: `https://github.com/${repo}`,
        icon: simpleGithub,
      },
    ]
  }
}
