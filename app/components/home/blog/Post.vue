<template>
  <article
    ref="article"
    class="article-view wrap"
    :class="{ 'blog-article': !isTelegram }"
  >
    <NuxtLink
      class="back-link"
      :to="isTelegram ? '/blog/telegram' : '/blog'"
    >
      <UiIcon :icon="chevronLeft" />
      {{ t(isTelegram ? "blog.telegram.title" : "blog.title") }}
    </NuxtLink>
    <div
      v-if="isTelegram && currentPost"
      class="telegram-title"
    >
      <h1>{{ currentPost.title }}</h1>
      <time :datetime="publishedTime ?? currentPost.date">{{ telegramDate ?? currentPost.date }}</time>
    </div>
    <component :is="component" />
    <nav
      v-if="adjacentPosts.length"
      class="post-navigation"
      :aria-label="t('blog.nav.posts')"
    >
      <NuxtLink
        v-for="{ post, rel } in adjacentPosts"
        :key="post.id"
        :to="post.link"
        :rel
        class="post-preview"
      >
        <span class="direction">
          <UiIcon :icon="rel === 'next' ? chevronLeft : chevronRight" />
          {{ t(rel === "prev" ? "blog.nav.previous" : "blog.nav.next") }}
          <template v-if="isTelegram">{{ post.title }}</template>
        </span>
        <strong v-if="!isTelegram">{{ post.title }}</strong>
        <span class="excerpt">{{ post.excerpt }}</span>
      </NuxtLink>
    </nav>
  </article>
</template>

<script setup lang="ts">
import chevronLeft from "~icons/lucide/chevron-left"
import chevronRight from "~icons/lucide/chevron-right"

import blogPosts from "~/assets/data/blog-posts.json"
import telegramPosts from "~/assets/data/telegram-posts.json"

import { Temporal } from "temporal-polyfill"

import type {
  AdjacentPost,
  BlogArchiveProps,
  BlogPostMeta,
  BlogPostTiming,
  DateParts,
  MarkdownModule,
} from "~/types"

useInlineCode(useTemplateRef("article"))

const props = defineProps<BlogArchiveProps>()

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const component = shallowRef<Component | null>(null)
const blogDrtState = useState<BlogPostTiming | null>("blog-drt", () => null)

// @ts-expect-error: path can be a Never
const rawPath = route.params.path
const pathSegments = Array.isArray(rawPath)
  ? rawPath
  : [rawPath]

const normalizedSegments = pathSegments.filter((segment): segment is string => typeof segment === "string" && segment.length > 0)

function normalizeBlogGlobKey(path: string): string {
  const normalizedPath = path.replace(/\\/g, "/")
  const marker = props.isTelegram
    ? "components/blog/telegram/"
    : "components/blog/"
  const markerIndex = normalizedPath.lastIndexOf(marker)
  const trimmed = markerIndex === -1
    ? normalizedPath
    : normalizedPath.slice(markerIndex + marker.length)

  return trimmed.replace(/\.md$/, "")
}

function resolveBlogComponentPath(segments: string[]): string | null {
  if (segments.length >= 4) {
    const [ year, month, day, ...slugParts ] = segments

    if (!year || !month || !day) {
      return null
    }

    const normalizedMonth = pad(month)
    const normalizedDay = pad(day)
    const slug = slugParts.join("-")

    const filename = slug
      ? `${normalizedMonth}-${normalizedDay}-${slug}`
      : `${normalizedMonth}-${normalizedDay}`

    return `${year}/${filename}`
  }

  if (segments.length >= 2) {
    const [ year, ...rest ] = segments

    if (!year || !rest.length) {
      return null
    }

    return `${year}/${rest.join("/")}`
  }

  return segments[0] ?? null
}

function throwNotFound() {
  router.replace(props.isTelegram
    ? "/blog/telegram"
    : "/blog")
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null
}

function extractMetaString(meta: unknown, key: string): string | null {
  if (!Array.isArray(meta)) {
    return null
  }

  for (const entry of meta) {
    if (!isRecord(entry)) {
      continue
    }

    const name = typeof entry.name === "string"
      ? entry.name.trim()
          .toLowerCase()
      : ""

    if (name !== key.trim()
      .toLowerCase()) {
      continue
    }

    const content = entry.content

    if (typeof content === "string") {
      return content
    }

    if (content instanceof Date) {
      return content.toISOString()
    }

    if (
      typeof content === "number"
      || typeof content === "bigint"
      || typeof content === "boolean"
    ) {
      return String(content)
    }
  }

  return null
}

function extractDrtMeta(loadedModule: unknown): BlogPostTiming | null {
  if (!isRecord(loadedModule)) {
    return null
  }

  const meta = loadedModule.meta
  const publishedTime = extractMetaString(meta, "article:published_time")
  const readingTime = extractMetaString(meta, "reading_time")

  if (!publishedTime) {
    return null
  }

  return {
    publishedTime,
    readingTime: formatBlogReadingTime(readingTime ?? ""),
  }
}

async function redirectToSearch(searchQuery: string) {
  const basePath = props.isTelegram
    ? "/blog/telegram"
    : "/blog"
  const trimmedSearch = searchQuery.trim()

  await navigateTo({
    path: basePath,
    query: trimmedSearch
      ? {
          search: trimmedSearch,
        }
      : {},
  }, {
    redirectCode: 301,
    replace: true,
  })
}

function formatYearMonth(year: number, month: number): string {
  return `${year}-${pad(month)}`
}

function formatFullDate(parts: DateParts): string {
  return `${parts.year}-${pad(parts.month)}-${pad(parts.day)}`
}

function getDaysInMonth(year: number, month: number): number {
  return Temporal.PlainDate.from({
    year,
    month,
    day: 1,
  }).daysInMonth
}

function parsePositiveInt(value: string | undefined): number | null {
  if (!value) {
    return null
  }

  const trimmed = value.trim()

  if (!trimmed) {
    return null
  }

  const parsed = Number.parseInt(trimmed, 10)

  if (Number.isNaN(parsed) || parsed <= 0) {
    return null
  }

  return parsed
}

function pad(value: number | string): string {
  return value.toString()
    .padStart(2, "0")
}

function buildSearchQuery(segments: string[]): string | null {
  if (segments.length === 0) {
    return null
  }

  const year = parsePositiveInt(segments[0])

  if (year === null) {
    return null
  }

  if (segments.length === 1) {
    return `at:${year}`
  }

  const month = parsePositiveInt(segments[1])

  if (month === null || month < 1 || month > 12) {
    return null
  }

  if (segments.length === 2) {
    return `at:${formatYearMonth(year, month)}`
  }

  const day = parsePositiveInt(segments[2])

  if (day === null || day < 1 || day > getDaysInMonth(year, month)) {
    return null
  }

  return `at:${formatFullDate({
    year, month, day,
  })}`
}

async function initialize(): Promise<boolean> {
  blogDrtState.value = null

  if (normalizedSegments.length < 4) {
    const searchQuery = buildSearchQuery(normalizedSegments)

    if (!searchQuery) {
      throwNotFound()

      return false
    }

    await redirectToSearch(searchQuery)

    return false
  }

  const blogPath = resolveBlogComponentPath(normalizedSegments)

  if (!blogPath) {
    throwNotFound()

    return false
  }

  const components = props.isTelegram
    ? import.meta.glob<MarkdownModule>(["~/components/blog/telegram/**/*.md"])
    : import.meta.glob<MarkdownModule>([
        "~/components/blog/**/*.md",
        "!~/components/blog/telegram/**/*.md",
      ])

  const componentPath = Object.keys(components)
    .find((path) => normalizeBlogGlobKey(path) === blogPath)

  if (!componentPath) {
    throwNotFound()

    return false
  }

  const loader = components[componentPath]

  if (!loader) {
    throwNotFound()

    return false
  }

  const loadedModule = await loader()

  if (!loadedModule?.default) {
    throwNotFound()

    return false
  }

  blogDrtState.value = extractDrtMeta(loadedModule)

  component.value = loadedModule.default

  return true
}

const shouldApplySeo = await initialize()

const blogData: BlogPostMeta[] = props.isTelegram
  ? telegramPosts
  : blogPosts

const currentPath = route.path.replace(/\/$/, "")
const currentIndex = shouldApplySeo
  ? blogData.findIndex((post) => post.link === currentPath)
  : -1
const currentPost = blogData[currentIndex]
const adjacentPosts: AdjacentPost[] = []

// Keep the same UTC date as the archive links and date filters
const publishedTime = blogDrtState.value?.publishedTime
const telegramDate = props.isTelegram && publishedTime
  ? Temporal.Instant.from(publishedTime)
      .toString({ smallestUnit: "minute" })
      .replace("T", " ")
      .replace("Z", " UTC")
  : undefined

if (currentPost) {
  // Both archives are sorted newest first by publication time, including same-day posts
  const previous = blogData[currentIndex + 1]
  const next = blogData[currentIndex - 1]

  if (next) {
    adjacentPosts.push({
      rel: "next", post: next,
    })
  }

  if (previous) {
    adjacentPosts.push({
      rel: "prev", post: previous,
    })
  }

  usePageMetadata({
    title: () => currentPost.title,
    description: () => currentPost.excerpt,
    tags: currentPost.tags,
  })
}
</script>

<style scoped lang="scss">
@import url("https://cdn.jsdelivr.net/npm/katex/dist/katex.min.css");

.blog-article {
  width: min(80%, 90rem);

  @media (max-width: 960px) {
    width: 90%;
  }

  /* Reserve the same column before and after the table of contents moves out of the post */
  @media (width > 960px) {
    &:has(.table-of-contents) {
      display: grid;
      grid-template-columns: minmax(0, 4fr) minmax(0, 1fr);
    }

    :deep(> nav.table-of-contents) {
      grid-column: 2;
      grid-row: 2;
      align-self: start;
      position: sticky;
      top: calc(var(--bar-height) + 1.75rem);
      max-height: calc(100dvh - var(--bar-height) - 3.5rem);
      overflow-y: auto;
      margin-inline: clamp(1.5rem, 3vw, 3rem) -3rem;
      font-size: 0.95rem;
      padding-right: 0.5rem;
      overflow-wrap: anywhere;
    }
  }

  :deep(.markdown-body) {
    grid-column: 1;
    min-width: 0;
  }
}

.back-link {
  display: inline-flex;
  align-items: center;
  justify-self: start;
  gap: 0.6rem;
  font-weight: 580;
  margin-bottom: 1.875rem;
  min-height: 2rem;
}

.telegram-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.5rem 1rem;
  overflow-wrap: anywhere;
  margin-bottom: 1.75rem;
  border-bottom: 1px solid var(--line);
  padding-bottom: 1.25rem;

  time {
    font: 0.95rem var(--font-mono);
    font-feature-settings: var(--font-mono-features);
    color: var(--text-muted);
  }
}

.post-navigation {
  grid-column: 1;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1.5rem clamp(1.5rem, 5vw, 4rem);
  margin-top: clamp(2.5rem, 5vw, 4rem);
  border-top: 1px solid var(--line);
  padding-top: 1.5rem;

  @media (max-width: 680px) {
    grid-template-columns: minmax(0, 1fr);
  }
}

.post-preview {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  overflow-wrap: anywhere;

  .direction {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-weight: 580;
  }

  &[rel="prev"] {
    text-align: end;

    .direction {
      justify-content: flex-end;

      .ui-icon {
        order: 1;
      }
    }

    @media (width > 680px) {
      grid-column: 2;
    }
  }

  strong {
    color: var(--text);
    font-size: 1.125rem;
    line-height: 1.4;
  }

  .excerpt {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 3;
    overflow: hidden;
    color: var(--text-muted);
    font-size: 0.95rem;
    line-height: 1.6;
  }
}
</style>
