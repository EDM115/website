<template>
  <UiContainer>
    <UiPageCover :title="t(isTelegram ? 'blog.telegram.title' : 'blog.title')">
      <div class="blog-actions">
        <UiButton
          v-if="isTelegram"
          variant="frosted"
          hover-color="primary"
          size="lg"
          link="/blog"
          :prepend-icon="bookOpen"
          :text="t('blog.title')"
        />
        <UiButton
          variant="frosted"
          hover-color="primary"
          size="lg"
          :link="isTelegram ? 'https://t.me/EDM115bots' : '/blog/telegram'"
          :prepend-icon="telegram"
          :text="t(isTelegram ? 'blog.telegram.link' : 'blog.telegram_button')"
        />
      </div>
    </UiPageCover>
    <div id="posts">
      <UiSearchBar
        v-model="searchQuery"
        :placeholder="t(isTelegram ? 'blog.telegram.search_placeholder' : 'blog.search_placeholder')"
        :is-sticky="hasActiveFilters"
        :has-clear-button="!!searchQuery"
        show-help
        :help-text="t('blog.search_help')"
        :help-label="t('blog.help')"
        :clear-text="t('blog.clear_search')"
        @update:model-value="debouncedSearch"
        @clear="handleClearFilters"
      >
        <template #count>
          {{ loading ? t("blog.loading") : t("blog.results", pagination.total) }}
        </template>
      </UiSearchBar>
      <p
        v-if="error"
        class="error"
        role="alert"
      >
        {{ error }}
      </p>
      <p
        v-else-if="!loading && !posts.length"
        class="empty"
      >
        {{ t(isTelegram ? "blog.telegram.no_results" : "blog.no_results", { query: searchQuery }) }}
      </p>
      <article
        v-for="post in posts"
        :key="post.id"
        class="blog-post"
      >
        <NuxtLink
          :to="post.link"
          class="post-link"
        >
          <div class="meta">
            <time
              v-if="post.date"
              :datetime="post.date"
            >{{ formatDate(post.date) }}</time>
            <span v-if="post.reading_time"> · {{ formatBlogReadingTime(post.reading_time) }}</span>
          </div>
          <h2>
            <template
              v-for="(part, index) in highlight(post.title)"
              :key="index"
            >
              <mark v-if="index % 2">{{ part }}</mark>
              <template v-else>{{ part }}</template>
            </template>
          </h2>
          <p>
            <template
              v-for="(part, index) in highlight(post.excerpt)"
              :key="index"
            >
              <mark v-if="index % 2">{{ part }}</mark>
              <template v-else>{{ part }}</template>
            </template>
          </p>
        </NuxtLink>
        <div
          v-if="post.tags?.length"
          class="post-tags"
        >
          <UiButton
            v-for="tag in post.tags"
            :key="tag"
            variant="tonal"
            color="primary"
            size="sm"
            class="tag"
            :aria="t('blog.tag_filter', { tag: '#' + tag })"
            @click="handleTagClick(tag)"
          >
            #{{ tag }}
          </UiButton>
        </div>
      </article>
      <div
        v-if="pagination.totalPages > 1"
        class="pagination"
      >
        <UiButton
          color="primary"
          :disabled="pagination.page === 1"
          :prepend-icon="mdiChevronLeft"
          @click="goToPage(pagination.page - 1)"
        >
          {{ t("blog.nav.previous") }}
        </UiButton>
        <span>{{ t("blog.nav.range", { page: pagination.page, totalPages: pagination.totalPages }) }}</span>
        <UiButton
          :disabled="pagination.page === pagination.totalPages"
          color="primary"
          :append-icon="mdiChevronRight"
          @click="goToPage(pagination.page + 1)"
        >
          {{ t("blog.nav.next") }}
        </UiButton>
      </div>
      <div class="feeds">
        <span>
          <UiIcon :icon="rss" />
          {{ t("blog.rss") }}
        </span>
        <UiButton
          v-for="feed in feeds"
          :key="feed.type"
          :link="`/feeds/${isTelegram ? 'telegram' : 'blog'}.${feed.extension}`"
          :prepend-icon="feed.icon"
          :text="feed.type"
          variant="frosted"
          hover-color="primary"
        />
      </div>
    </div>
  </UiContainer>
</template>

<script setup lang="ts">
import atom from "~icons/clarity/atom-solid"
import bookOpen from "~icons/lucide/book-open"
import mdiChevronLeft from "~icons/lucide/chevron-left"
import mdiChevronRight from "~icons/lucide/chevron-right"
import rss from "~icons/lucide/rss"
import xml from "~icons/material-symbols/code-xml-rounded"
import json from "~icons/simple-icons/json"
import telegram from "~icons/simple-icons/telegram"

import { Temporal } from "temporal-polyfill"

import type { BlogArchiveProps } from "~/types"

const props = defineProps<BlogArchiveProps>()

const route = useRoute()
const router = useRouter()

const {
  locale,
  t,
} = useI18n()

const {
  posts,
  loading,
  error,
  pagination,
  hasActiveFilters,
  loadPosts,
  setFilters,
  clearFilters,
  setPage,
} = useBlogPosts(props.isTelegram)

const routeSearchQuery = computed(() => buildSearchInputFromQuery(route.query))
const searchQuery = ref("")
const feeds = [
  {
    type: "RSS 2.0", extension: "xml", icon: xml,
  },
  {
    type: "Atom 1.0", extension: "atom", icon: atom,
  },
  {
    type: "JSON Feed", extension: "json", icon: json,
  },
]

let searchTimeout: NodeJS.Timeout | null = null

const routePage = computed(() => {
  const rawPage = route.query.page
  const pageValue = Array.isArray(rawPage)
    ? rawPage[0]
    : rawPage
  const parsedPage = Number.parseInt(pageValue ?? "", 10)

  return Number.isNaN(parsedPage) || parsedPage < 1
    ? 1
    : parsedPage
})

function syncStateFromRoute() {
  const nextSearchQuery = routeSearchQuery.value

  // A previous navigation may finish while the next search is still being typed
  if (searchTimeout) {
    return
  }

  if (searchQuery.value !== nextSearchQuery) {
    searchQuery.value = nextSearchQuery
  }

  setFilters({ search: nextSearchQuery })
  setPage(routePage.value)
}

function updateURL(page = 1) {
  const query: Record<string, string> = {}

  if (page > 1) {
    query.page = page.toString()
  }

  if (searchQuery.value) {
    query.search = searchQuery.value
  }

  router.push({ query })
}

function debouncedSearch() {
  if (searchTimeout) {
    clearTimeout(searchTimeout)
  }

  searchTimeout = setTimeout(() => {
    searchTimeout = null
    updateURL()
  }, 200)
}

function goToPage(page: number) {
  updateURL(page)
  showResults()
}

function showResults() {
  document.getElementById("posts")
    ?.scrollIntoView()
}

function handleClearFilters() {
  cancelSearch()
  searchQuery.value = ""
  clearFilters()
  router.push({ query: {} })
  showResults()
}

function handleTagClick(tag: string) {
  cancelSearch()
  const token = formatTagToken(tag)

  searchQuery.value = `tag:${token}`
  updateURL()
  showResults()
}

function formatTagToken(tag: string) {
  const trimmed = tag.trim()

  if (!trimmed) {
    return ""
  }

  const needsQuotes = (/\s|,/).test(trimmed)
  const escaped = trimmed.replaceAll("\"", "\\\"")

  return needsQuotes
    ? `"${escaped}"`
    : escaped
}

// A single capture group keeps matched and unmatched pieces separate, even for punctuation in queries
const highlighter = computed(() => {
  const { term } = parseBlogSearch(searchQuery.value)
  const words = term.startsWith("\"") && term.endsWith("\"")
    ? [term.slice(1, -1)]
    : term.replaceAll("\"", "")
        .split(/\s+/)
        .filter((word) => word.length > 2)
  const pattern = words.map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .join("|")

  return pattern
    ? new RegExp(`(${pattern})`, "gi")
    : null
})

function highlight(text: string) {
  return highlighter.value
    ? text.split(highlighter.value)
    : [text]
}

function formatDate(dateStr: string) {
  if (!dateStr) {
    return ""
  }

  try {
    const date = Temporal.PlainDate.from(dateStr)

    return date.toLocaleString(locale.value === "fr"
      ? "fr-FR"
      : "en-US", {
      day: "2-digit",
      weekday: "long",
      month: "long",
      year: "numeric",
    })
  } catch {
    return dateStr
  }
}

loadPosts()

onMounted(syncStateFromRoute)

watch([ routeSearchQuery, routePage ], syncStateFromRoute)

function cancelSearch() {
  if (searchTimeout) {
    clearTimeout(searchTimeout)
    searchTimeout = null
  }
}

onBeforeUnmount(cancelSearch)
</script>

<style scoped lang="scss">
.blog-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;

  @media (max-width: 360px) {
    .ui-btn {
      --button-inset: 0.875rem;
    }
  }
}

.ui-search-bar {
  margin-block: -0.75rem 0.75rem;
  padding-block: 0.75rem;
}

.empty,
.meta,
.pagination,
.feeds {
  font-size: 0.9rem;
  color: var(--text-muted);
}

.empty,
.error {
  text-align: center;
  margin-block: 4rem;
  overflow-wrap: anywhere;
}

.meta {
  font: 0.85rem var(--font-mono);
  font-feature-settings: var(--font-mono-features);
}

.error {
  color: var(--error);
}

.blog-post {
  position: relative;
  isolation: isolate;
  padding-block: 2rem;
  border-top: 1px solid var(--line);
  text-align: center;
  overflow-wrap: anywhere;

  &::before {
    --preview-inset: min(1.5rem, var(--gutter) * 0.6);
    content: "";
    position: absolute;
    inset: 0.5rem calc(-1 * var(--preview-inset));
    z-index: -1;
    border-radius: var(--preview-inset);
    background: var(--glass-bg);
    border: 1px solid color-mix(in srgb, var(--primary) 55%, transparent);
    box-shadow: 0 4px 16px color-mix(in srgb, var(--primary) 15%, transparent);
    opacity: 0;
    transition: opacity 200ms ease;
  }

  &:is(:hover, :focus-within)::before {
    opacity: 1;
  }

  @media (prefers-reduced-motion: no-preference) {
    transition: transform 200ms ease;

    &:is(:hover, :focus-within) {
      transform: translateY(-2px);
    }
  }
}

.post-link {
  display: block;
  color: var(--text);

  h2,
  p {
    text-wrap: wrap;
  }

  h2 {
    font-size: clamp(1.35rem, 2.2vw, 1.875rem);
    line-height: 1.28;
    margin-block: 0.625rem 0.75rem;
  }

  p {
    line-height: 1.75;
    color: var(--text-muted);
  }

  &:hover {
    color: var(--primary-text);
  }
}

.post-tags {
  display: flex;
  justify-content: center;
  gap: 0.5rem;
  flex-wrap: wrap;
  margin-top: 0.75rem;
}

.tag.ui-btn {
  font: 0.8125rem var(--font-mono);
  font-feature-settings: var(--font-mono-features);
}

.pagination,
.feeds {
  display: flex;
  justify-content: center;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.75rem 1.25rem;
  padding-top: 1.5rem;
  border-top: 1px solid var(--line);
}

.pagination {
  padding-bottom: 1.5rem;

  .ui-btn {
    min-height: 2.75rem;
  }

  @media (max-width: 480px) {
    justify-content: space-between;

    span {
      width: 100%;
      order: -1;
      text-align: center;
    }
  }
}

.feeds {
  justify-content: flex-start;
  gap: 0.75rem;

  span {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    margin-inline-end: 0.5rem;

    @media (max-width: 580px) {
      width: 100%;
    }
  }

  .ui-icon {
    font-size: 1.25rem;
    color: var(--primary-text);
  }

  @media (max-width: 430px) {
    gap: 0.5rem;

    .ui-btn {
      --button-inset: 0.5rem;
      flex: 1 1 auto;
      min-height: 2.5rem;
      font-size: 0.8125rem;
    }
  }
}
</style>
