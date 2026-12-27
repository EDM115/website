<template>
  <UiContainer class="directory">
    <UiPageCover :title="t('projects.title')">
      <UiButton
        link="https://github.com/EDM115"
        :prepend-icon="simpleGithub"
        :text="t('projects.gh')"
        size="lg"
        variant="frosted"
        hover-color="primary"
      />
    </UiPageCover>

    <UiSearchBar
      v-model="search"
      :placeholder="t('projects.search')"
      :has-clear-button="!!search"
      :clear-text="t('blog.clear_search')"
      @clear="search = ''"
    >
      <template #count>
        {{ t("projects.count", results.length) }}
      </template>
    </UiSearchBar>
    <p
      v-if="!results.length"
      class="empty"
    >
      {{ t("projects.empty", { query: search }) }}
    </p>
    <article
      v-for="project in results"
      :key="project.slug"
      class="project"
    >
      <NuxtLink
        class="thumbnail"
        :to="project.link"
        :aria-label="project.title"
        tabindex="-1"
      >
        <NuxtImg
          v-if="thumbnails[project.slug]"
          :src="thumbnails[project.slug]"
          :data-project="project.slug"
          sizes="540px md:360px"
          quality="90"
          loading="lazy"
          alt=""
          @error="loadProjectImage(project.slug)"
        />
      </NuxtLink>
      <div>
        <h2 :id="project.slug">
          <NuxtLink :to="project.link">
            {{ project.title }}
          </NuxtLink>
        </h2>
        <p>{{ project.description }}</p>
        <HomeProjectActions
          :actions="project.actions"
          :title="project.title"
        />
      </div>
    </article>
  </UiContainer>
</template>

<script setup lang="ts">
import simpleGithub from "~icons/simple-icons/github"

import { createProjectSearch } from "~/utils/projectSearch"

const route = useRoute()
const router = useRouter()
const {
  locale,
  t,
} = useI18n()

usePageMetadata({
  title: () => t("projects.head"),
  description: () => t("projects.description"),
})

const projectActions = useProjectActions()
const projects = computed(() => [
  {
    title: "unzip-bot",
    description: locale.value === "fr"
      ? "Un bot Telegram déployable sur Heroku/VPS qui peut extraire n'importe quelle archive ! Avec support des archives divisées, protégées par mot de passe, téléchargement depuis une URL, renommage de fichiers, changement de miniature, ... +40k utilisateurs, réécriture complète bientôt™ (en cours de développement depuis 4 ans à ce point), mon projet principal."
      : "A Telegram bot deployable to Heroku/VPS that can extract every archive ! With support for split archives, password protected, download from URL, file rename, thumbnail changer, ... +40k users, complete rewrite coming soon™ (been in the works for 4 years at this point), my main project.",
    slug: "unzip-bot",
  },
  {
    title: "monorepo-hash",
    description: locale.value === "fr"
      ? "Un outil en CLI pour générer des hashes pour les workspaces d'un monorepo, créé pendant un stage et surdev ensuite pour le fun."
      : "A CLI tool to generate hashes for the workspaces of a monorepo, created during an intership and over-engineered afterwards for fun.",
    slug: "monorepo-hash",
  },
  {
    title: "Spendly",
    description: locale.value === "fr"
      ? "Une webapp de suivi de budget avec des tableaux, des stats et des graphiques. Créée pour ma copine, mon premier site où on peut vraiment s'inscrire et l'utiliser (et il y a même une démo)."
      : "A budget tracking webapp with tables, stats and charts. Made for my gf, my first website where you can actually signup and use it (and there's even a demo).",
    slug: "spendly",
  },
  {
    title: "miniproto",
    description: locale.value === "fr"
      ? "Une bibliothèque MTProto très rapide pour interagir avec Telegram, écrite en Python avec des optimisations Rust [ALPHA]"
      : "A very fast MTProto library to interact with Telegram, written in Python with Rust speedups [ALPHA]",
    slug: "miniproto",
  },
  {
    title: "MPGram",
    description: locale.value === "fr"
      ? "Le meilleur et le plus rapide framework Python pour Telegram, l'implémentation de référence de miniproto (pas encore commencé)"
      : "Best & fastest Python Telegram framework, the reference implementation of miniproto (not started yet)",
    slug: "mpgram",
  },
  {
    title: "UnRAR Alpine",
    description: locale.value === "fr"
      ? "J'avais besoin d'UnRAR pour Alpine Linux (cf. le unzip-bot) et maintenant d'autres personnes en dépendent. Le créateur de RAR l'a approuvé !"
      : "I needed UnRAR for Alpine Linux (cf. the unzip-bot) and now other people depend on it. RAR's creator approved it !",
    slug: "unrar-alpine",
  },
  {
    title: "Better Maps",
    description: locale.value === "fr"
      ? "Google Maps mais avec des pins personnalisables sur la carte et quelques filtres/recherches. Fait pour ma copine aussi, mais pas de version publique parce que l'API n'est pas gratuite."
      : "Google Maps but there's customizable pins on the map and some filters/search. Made for my gf again, but no public version because the API ain't free.",
    slug: "better-maps",
  },
  {
    title: "skills",
    description: locale.value === "fr"
      ? "Des skills pour agents IA que j'ai écrits parce que personne d'autre ne les a faits"
      : "Skills for AI agents that I wrote because nobody else made them",
    slug: "skills",
  },
  {
    title: "THOUGHTS",
    description: locale.value === "fr"
      ? "Une skill & un plugin Codex pour garder ce que le contexte oublie (pour que vos agents ne se perdent pas)"
      : "A skill & Codex plugin to keep what context forgets (so your agents don't get lost)",
    slug: "thoughts",
  },
  {
    title: "Codex usage tool",
    description: locale.value === "fr"
      ? "Visualisez votre utilisation de Codex dans un joli rapport, incluant les tokens utilisés, le coût estimé de l'API, le ROI, l'utilisation des skills/plugins, la répartition des modèles et surfaces et bien plus encore"
      : "Visualize your Codex usage in a nice report, includes tokens used, estimated API cost, ROI, skills/plugins usage, models & surfaces breakdown and much much more",
    slug: "codex-usage-tool",
  },
  {
    title: "Cline usage tool",
    description: locale.value === "fr"
      ? "Visualisez votre utilisation de ClinePass dans un joli rapport, incluant les tokens utilisés, le coût estimé de l'API, les limites, la répartition des modèles et bien plus encore"
      : "Visualize your ClinePass usage in a nice report, includes tokens used, estimated API cost, limits, models breakdown and much more",
    slug: "cline-usage-tool",
  },
  {
    title: "edm115.dev",
    description: locale.value === "fr"
      ? "Tout simplment le site que vous êtes en train de visiter. Beaucoup de trucs faits sur mesure pour lui, allez plonger dans le code !"
      : "Basically the very website you're on right now. Lots of stuff custom-made for it, go dive into the code !",
    slug: "website",
  },
  {
    title: "EDM115's OhMyPosh theme",
    description: locale.value === "fr"
      ? "Mon thème Oh My Posh, qui a eu une traction folle quand My Linux For Work l'a réutilisé dans ses dotfiles."
      : "My very own Oh My Posh theme, which got insane traction as My Linux For Work reused it in his dotfiles.",
    slug: "edm115-ohmyposh-theme",
  },
  {
    title: "palex",
    description: locale.value === "fr"
      ? "Un générateur de palettes de couleurs en JS fait pendant mon premier stage, à réécrire car il est un peu bugué."
      : "A color palette generator in JS made during my first internship, to be rewritten because it's a bit buggy.",
    slug: "palex",
  },
  {
    title: "js-imports-sort",
    description: locale.value === "fr"
      ? "À l'origine un script pour trier les imports comme je le voulais, puis prévu pour être un plugin ESLint, puis OxLint, mais je vois le plugin Perfectionist et je me demande si je devrais encore le faire... Peut-être comme un projet fun d'expérimentation/apprentissage ?"
      : "Originally a script to sort imports the way I want, then planned to be an ESLint plugin, then OxLint plugin, but I see the Perfectionist plugin and I wonder if I should still make it... Maybe as a fun experiment/learning project ?",
    slug: "js-imports-sort",
  },
  {
    title: "booleanfix",
    description: locale.value === "fr"
      ? "Une lib Python pour utiliser les booléens en minuscules. Comme chaque langage de programmation sain."
      : "Basically a Python lib to use booleans in lowercase. Like every sane programming language.",
    slug: "booleanfix",
  },
  {
    title: "random_algorithm",
    description: locale.value === "fr"
      ? "Et si le hasard était généré à partir... de mots ? Bizarre mais ça marche, même si c'est lent et pas vraiment \"aléatoire\"."
      : "What if randomness was generated from... words ? Weird but it does work, although it's slow and not really \"random\".",
    slug: "random-algorithm",
  },
  {
    title: "edm115-lint",
    description: locale.value === "fr"
      ? "Des configurations ESLint Stylistic & OxLint prêtes à l'emploi pour ne pas réécrire les mêmes trucs dans tous mes projets."
      : "Ready-to-use ESLint Stylistic & OxLint configs to not rewrite the same things in all my projects.",
    slug: "edm115-lint",
  },
  {
    title: "light-odometer",
    description: locale.value === "fr"
      ? "Un fork d'un fork pour que les jolies stats que vous voyez sur la page d'accueil soient fluides et légères."
      : "A fork of a fork so the nice stats you see on the homepage are smooth and lightweight.",
    slug: "light-odometer",
  },
  {
    title: "Senescalade",
    description: locale.value === "fr"
      ? "Mon tout premier projet avec Nuxt, fait avec 2 amis comme projet de fin d'année scolaire. Une webapp complète pour gérer les membres d'une association de grimpe avec toutes les fonctionnalités qu'on peut attendre."
      : "My very first project with Nuxt, made with 2 friends as an end-of-year school project. A complete webapp to manage members of a climbing association with every feature you might expect.",
    slug: "senescalade",
  },
  {
    title: "Bulk /(YouTube|Video)/ Downloader",
    description: locale.value === "fr"
      ? "Un script shell qui permet de télécharger plusieurs vidéos à la fois. Utilise yt-dlp le goat et fonctionne sur Windows & Linux. Créé à l'origine parce que quelqu'un m'a demandé comment télécharger une chaîne YT entière."
      : "A shell script that allows to download multiple videos at once. Uses yt-dlp the goat and works on Windows & Linux. Originally created as somebody asked me how to download a whole YT channel.",
    slug: "bulk-youtube-download",
  },
  {
    title: "VGM KHI download",
    description: locale.value === "fr"
      ? "Téléchargez tous les morceaux d'un album du site de musique de jeux vidéo KH Insider et choisissez le format (si besoin)."
      : "Download all songs from an album from KH Insider's Video Game Music site and select the format (if any).",
    slug: "vgm-khi-download",
  },
  {
    title: "Shared files",
    description: locale.value === "fr"
      ? "Un script fait pour faciliter le travail en CI lors d'un stage que j'ai fait, en gros partager et synchroniser des fichiers à travers plusieurs repos GitHub automatiquement."
      : "A script made to ease the CI work at an internship I did, basically share and sync files across multiple GitHub repos automatically.",
    slug: "shared-files",
  },
  {
    title: "dotfiles",
    description: locale.value === "fr"
      ? "Eh bien, ce sont des dotfiles... Pour Windows et Linux, avec quelques scripts personnalisés et même ma propre animation de démarrage Linux parce que pourquoi pas."
      : "Well, it's dotfiles... For Windows and Linux, with some custom scripts and even my very own Linux boot animation because why not.",
    slug: "dotfiles",
  },
  {
    title: "web logs",
    description: locale.value === "fr"
      ? "Mes bots Discord généraient des logs, je voulais les voir sur une page sans passer par SSH, alors voilà la solution."
      : "My discord bots spat logs, I wanted to see them in one page without SSH-ing, so here is the solution.",
    slug: "web-logs",
  },
  {
    title: "Markdown Syntax FR",
    description: locale.value === "fr"
      ? "Un guide écrit en français pour écrire du Markdown, et surtout du GitHub Flavored Markdown."
      : "A guide written in French to write Markdown, and especially GitHub Flavored Markdown.",
    slug: "markdown-syntax-fr",
  },
  {
    title: "Useful stuff",
    description: locale.value === "fr"
      ? "Des scripts et thèmes aléatoires que j'ai faits au fil des années qui n'ont pas de page de projet à eux seuls mais peuvent quand même être utiles à quelqu'un."
      : "Random scripts and themes I made along the years that don't deserve a whole project page but still can be useful to someone.",
    slug: "useful-stuff",
  },
  {
    title: "The Very Restrictive License",
    description: locale.value === "fr"
      ? "Une licence bizarre faite pour le fun pendant un cours de droit."
      : "A weird license made for fun during a law course.",
    slug: "the-very-restrictive-license",
  },
].map((project) => ({
  slug: project.slug,
  title: project.title,
  description: project.description,
  link: `/projects/${project.slug}`,
  actions: projectActions(project.slug),
})))

// Only send existing files to the image optimizer during static generation
const thumbnails = reactive<Record<string, string>>({})

for (const file of Object.keys(import.meta.glob("~~/public/img/projects/*.webp"))) {
  const slug = file.slice(file.lastIndexOf("/") + 1, file.lastIndexOf("."))

  thumbnails[slug] = `/img/projects/${slug}.webp`
}

// Static builds give each generated OG image a hashed URL, resolve it only if the thumbnail is missing
async function loadProjectImage(slug: string) {
  const placeholder = new URL("/img/profile-img.webp", location.origin).href

  if (thumbnails[slug]?.startsWith(location.origin)) {
    thumbnails[slug] = placeholder

    return
  }

  try {
    const html = await $fetch<string>(`/projects/${slug}`, { responseType: "text" })
    const head = new DOMParser()
      .parseFromString(html.split("</head>", 1)[0] ?? "", "text/html")
    const image = head.querySelector<HTMLMetaElement>("meta[property=\"og:image\"]")?.content
    const url = new URL(image || placeholder, location.origin)

    thumbnails[slug] = location.origin + url.pathname + url.search
  } catch {
    thumbnails[slug] = placeholder
  }
}

const query = computed(() => (typeof route.query.search === "string"
  ? route.query.search
  : ""))
const search = ref("")

onMounted(() => {
  search.value = query.value

  for (const project of projects.value) {
    if (!thumbnails[project.slug]) {
      void loadProjectImage(project.slug)
    }
  }
})

const searchProjects = computed(() => createProjectSearch(projects.value))
const results = computed(() => (search.value.trim()
  ? searchProjects.value(search.value)
  : projects.value))

watch(query, (value) => {
  search.value = value
})

watch(search, (value) => {
  if (value !== query.value) {
    router.replace({ query: {
      ...route.query,
      search: value || undefined,
    } })
  }
})
</script>

<style scoped lang="scss">
.directory {
  max-width: 68rem;

  .ui-search-bar {
    margin-bottom: 1.5rem;

    :deep(.search-input-wrapper) {
      min-width: min(100%, 13.75rem);
    }
  }
}

.project {
  display: grid;
  align-items: center;
  grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
  gap: clamp(1.5rem, 3vw, 2.5rem);
  padding-block: 2rem;
  border-top: 1px solid var(--line);
  overflow-wrap: anywhere;

  .thumbnail {
    display: grid;
    place-items: center;
    position: relative;
    overflow: clip;
    border-radius: 0.75rem;

    /* A single height for all rows, capped at the space used by three lines of description */
    width: min(100%, 19.5rem);
    justify-self: center;
    aspect-ratio: 16 / 9;

    img {
      position: absolute;
      width: 100%;
      height: 100%;
      object-fit: contain;
      border-radius: inherit;

      /* Compensate for transparent margins in the original square logos */
      @each $slug, $size in (monorepo-hash: 122%, better-maps: 122%, spendly: 130%, thoughts: 115%, senescalade: 108%) {
        &[data-project="#{$slug}"] {
          width: $size;
          height: $size;
        }
      }

      &[data-project="unrar-alpine"] {
        width: 139%;
        height: 165%;
      }
    }
  }

  h2 {
    font-size: clamp(1.3rem, 2vw, 1.7rem);
    margin-bottom: 0.625rem;

    a {
      color: var(--text);

      &:hover {
        color: var(--primary-text);
      }
    }
  }

  p {
    color: var(--text-dark);
    line-height: 1.65;
    margin-bottom: 1rem;
  }

  @media (max-width: 760px) {
    grid-template-columns: minmax(0, 1fr);
    gap: 1.25rem;
    padding-block: 1.5rem;

    .thumbnail {
      width: min(100%, 32rem);
    }
  }
}

.empty {
  color: var(--text-muted);
  text-align: center;
  margin: 4rem auto;
  overflow-wrap: anywhere;
}
</style>
