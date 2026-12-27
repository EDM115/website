<template>
  <HomeBlogPost :is-telegram="false" />
</template>

<script setup lang="ts">
import { Temporal } from "temporal-polyfill"

import type { BlogPostTiming } from "~/types"

let headings: HTMLElement[] = []
let scrollRaf = false

let scrollSpyEnabled = false
let userIntentListenersAttached = false

let activeHeadingId = ""

const route = useRoute()
const router = useRouter()
const compact = useMediaQuery("(max-width: 960px)")
const {
  t, locale,
} = useI18n()
let toc: HTMLElement | null = null
const blogDrt = useState<BlogPostTiming | null>("blog-drt", () => null)

function escapeHtml(input: string): string {
  return input
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll("\"", "&quot;")
    .replaceAll("'", "&#39;")
}

function formatDate(dateStr: string) {
  if (!dateStr) {
    return ""
  }

  if (dateStr.includes("T")) {
    dateStr = dateStr.split("T")[0]!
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

function replaceVisibleDrtPlaceholder() {
  const drt = blogDrt.value

  if (!drt) {
    return
  }

  const markdownBody = document.querySelector<HTMLElement>(".markdown-body")

  if (!markdownBody) {
    return
  }

  const existingDate = markdownBody.querySelector(".md-drt__date")

  if (existingDate) {
    existingDate.textContent = formatDate(drt.publishedTime)

    return
  }

  const paragraphCandidates = Array.from(markdownBody.querySelectorAll<HTMLParagraphElement>("p"))
  const drtParagraph = paragraphCandidates.find((paragraph) => paragraph.textContent?.includes("[[drt]]"))

  if (!drtParagraph) {
    return
  }

  const dateEscaped = escapeHtml(formatDate(drt.publishedTime))
  const readingTimeEscaped = escapeHtml(drt.readingTime)
  const html = `
    <span class="md-drt">
      <time class="md-drt__date">${dateEscaped}</time>
      <span aria-hidden="true"> · </span>
      <span class="md-drt__reading-time">${readingTimeEscaped}</span>
    </span>
  `.trim()

  drtParagraph.innerHTML = drtParagraph.innerHTML.replace("[[drt]]", html)
}

// Keep a single set of anchors and the same highlighted section when a reader resizes or rotates
function placeToc() {
  const body = document.querySelector<HTMLElement>(".article-view .markdown-body")

  if (!body) {
    return
  }

  toc ??= body.querySelector<HTMLElement>(":scope > nav.table-of-contents")

  if (!toc) {
    return
  }

  toc.setAttribute("aria-label", t("navbar.toc"))

  if (compact.value) {
    document.querySelector(".navbar-mobile-panel")
      ?.append(toc)
  } else {
    body.before(toc)
  }
}

watch(compact, placeToc)
watch(locale, () => {
  replaceVisibleDrtPlaceholder()
  toc?.setAttribute("aria-label", t("navbar.toc"))
})

function collectHeadings() {
  headings = Array.from(document.querySelectorAll<HTMLElement>(".markdown-body h2, .markdown-body h3, .markdown-body h4, .markdown-body h5, .markdown-body h6"))
}

function setActiveTocItem(id: string) {
  if (!toc || id === activeHeadingId) {
    return
  }

  activeHeadingId = id

  const previous = toc.querySelector("li.is-active")

  previous?.classList.remove("is-active")
  previous?.querySelector("a")
    ?.removeAttribute("aria-current")

  const link = toc.querySelector<HTMLAnchorElement>(`a[href="#${CSS.escape(id)}"]`)

  link?.closest("li")?.classList.add("is-active")
  link?.setAttribute("aria-current", "location")
}

function updateActiveFromScroll() {
  if (!headings.length) {
    collectHeadings()

    if (!headings.length) {
      return
    }
  }

  const scrollPos = window.scrollY + (window.innerHeight * 0.3) - 80

  let current: HTMLElement | null = null

  for (const h of headings) {
    if (h.getBoundingClientRect().top + window.scrollY <= scrollPos) {
      current = h
    } else {
      break
    }
  }

  setActiveTocItem(current?.id ?? "")
}

function onScroll() {
  if (!scrollSpyEnabled) {
    return
  }

  if (scrollRaf) {
    return
  }

  scrollRaf = true

  requestAnimationFrame(() => {
    scrollRaf = false

    if (scrollSpyEnabled) {
      updateActiveFromScroll()
    }
  })
}

function enableScrollSpyOnce() {
  if (scrollSpyEnabled) {
    return
  }

  scrollSpyEnabled = true
  removeUserIntentListeners()
  updateActiveFromScroll()
}

function onUserWheelOrTouch() {
  enableScrollSpyOnce()
}

function onUserKeyDown(e: KeyboardEvent) {
  const keys = [
    "ArrowDown",
    "ArrowUp",
    "PageDown",
    "PageUp",
    "Home",
    "End",
    " ",
  ]

  if (keys.includes(e.key)) {
    enableScrollSpyOnce()
  }
}

function addUserIntentListeners() {
  if (userIntentListenersAttached) {
    return
  }

  userIntentListenersAttached = true
  window.addEventListener("wheel", onUserWheelOrTouch, { passive: true })
  window.addEventListener("touchmove", onUserWheelOrTouch, { passive: true })
  window.addEventListener("keydown", onUserKeyDown)
}

function removeUserIntentListeners() {
  if (!userIntentListenersAttached) {
    return
  }

  userIntentListenersAttached = false
  window.removeEventListener("wheel", onUserWheelOrTouch)
  window.removeEventListener("touchmove", onUserWheelOrTouch)
  window.removeEventListener("keydown", onUserKeyDown)
}

// Heading links and browser history also change the selected section
function syncTocToHash(hash: string) {
  scrollSpyEnabled = false
  addUserIntentListeners()
  setActiveTocItem(hash.slice(1))
}

watch(() => route.hash, syncTocToHash)

function onTocClick(e: MouseEvent) {
  const target = e.target as HTMLElement | null

  if (!target) {
    return
  }

  const link = target.closest("a[href^='#']") as HTMLAnchorElement | null

  if (!link || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button !== 0) {
    return
  }

  e.preventDefault()

  const href = link.getAttribute("href") || ""
  const id = decodeURIComponent(href.replace("#", ""))

  if (!id) {
    return
  }

  const el = document.getElementById(id)

  if (!el) {
    return
  }

  syncTocToHash(href)
  router.push({ hash: href })
}

onMounted(async () => {
  await nextTick()
  replaceVisibleDrtPlaceholder()
  placeToc()
  collectHeadings()
  syncTocToHash(route.hash)
  window.addEventListener("scroll", onScroll, { passive: true })
  toc?.addEventListener("click", onTocClick)
})

watch(blogDrt, async () => {
  await nextTick()
  replaceVisibleDrtPlaceholder()
})

onBeforeUnmount(() => {
  removeUserIntentListeners()
  window.removeEventListener("scroll", onScroll)
  toc?.removeEventListener("click", onTocClick)
  toc?.remove()
  toc = null
})
</script>
