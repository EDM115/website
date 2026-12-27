<template>
  <div>
    <div
      v-if="pending"
      class="loading"
    >
      <UiProgressCircular
        indeterminate
        color="primary"
      />
      <span style="margin-left: 8px;">Loading README...</span>
    </div>

    <div
      v-else-if="error"
      class="error"
    >
      <UiAlert
        type="error"
        :text="error.message"
      />
    </div>

    <!-- eslint-disable vue/no-v-html -->
    <div
      v-else
      ref="readme"
      class="markdown-body"
      v-html="renderedContent || ''"
    />
    <!-- eslint-enable vue/no-v-html -->
  </div>
</template>

<script setup lang="ts">
import type { Token } from "markdown-exit"

import { headingLink } from "./headingLink"

import type { UiReadmeRendererProps } from "~/types"

useInlineCode(useTemplateRef("readme"))

const props = defineProps<UiReadmeRendererProps>()

const key = computed(() => `readme-html:${props.name}:${props.branch ?? "master"}`)

const {
  data: renderedContent,
  pending,
  error,
} = await useAsyncData(
  key,
  async () => {
    const branches = [ props.branch, "master", "main" ].filter(Boolean) as string[]
    const filePath = props.path ?? "README.md"
    let branchUsed = ""
    let raw = ""

    for (const b of branches) {
      try {
        // Need to try branches sequentially
        // oxlint-disable-next-line no-await-in-loop
        raw = await $fetch<string>(
          `https://raw.githubusercontent.com/${props.name}/${b}/${filePath}`,
          { retry: 1 },
        )
        branchUsed = b

        break
      } catch {
        // Ignore : continue trying other branches
        // skipcq: JS-0098
        void 0
      }
    }

    if (!raw) {
      throw createError({
        statusCode: 404,
        message: `No README for ${props.name}`,
      })
    }

    if (import.meta.server || import.meta.dev) {
      const [
        { default: slugify },
        { default: emojiRegex },
        { default: mditAnchor },
        { default: mditAttrs },
        { default: mditHljs },
        { default: mditLinkAttributes },
        { default: brOnEmptyLines },
        { default: mdCode },
        { default: videoControls },
        { default: videoTag },
        { full: emoji },
        { alert },
        { footnote },
        { imgLazyload },
        { imgSize },
        { ins },
        { katex },
        { mark },
        { spoiler },
        { tab },
        { tasklist },
        { emojiToName },
        { createMarkdownExit },
      ] = await Promise.all([
        import("@sindresorhus/slugify"),
        import("emoji-regex-xs"),
        import("markdown-it-anchor"),
        import("markdown-it-attrs"),
        import("markdown-it-highlightjs"),
        import("markdown-it-link-attributes"),
        import("~/utils/mdBreaks"),
        import("~/utils/mdCode"),
        import("~/utils/mdVideoControls"),
        import("~/utils/mdVideoTag"),
        import("markdown-it-emoji"),
        import("@mdit/plugin-alert"),
        import("@mdit/plugin-footnote"),
        import("@mdit/plugin-img-lazyload"),
        import("@mdit/plugin-img-size"),
        import("@mdit/plugin-ins"),
        import("@mdit/plugin-katex"),
        import("@mdit/plugin-mark"),
        import("@mdit/plugin-spoiler"),
        import("@mdit/plugin-tab"),
        import("@mdit/plugin-tasklist"),
        import("gemoji"),
        import("markdown-exit"),
      ])

      const { cleanMarkdown } = await import("~/composables/useCleanMarkdown")

      const erx = emojiRegex()

      // skipcq: JS-0016
      function demojifyToGithub(s: string) {
        return s.replace(erx, (m) => {
          const name = emojiToName[m]

          if (!name) {
            return " "
          }

          return ` ${name.replace(/_/g, " ")} `
        })
      }

      // skipcq: JS-0016
      function getTokensText(tokens: Token[]) {
        return tokens
          .filter((token) => ![ "html_inline", "image" ].includes(token.type))
          .map((token) => token.content)
          .join("")
      }

      const md = createMarkdownExit({
        breaks: true,
        html: true,
        linkify: true,
        typographer: true,
      })
        .use(mditHljs, { inline: true })
        .use(mdCode)
        .use(emoji, { shortcuts: {} })
        .use(mditAnchor, {
          slugify: (s) => slugify(demojifyToGithub(s)),
          permalink: mditAnchor.permalink.headerLink(),
          permalinkClass: "header-link",
          getTokensText,
        })
        .use(mditAttrs)
        .use(mditLinkAttributes, {
          attrs: {
            target: "_blank",
            rel: "noopener noreferrer",
          },
          matcher(href: string, _config: unknown) {
            return !href.startsWith("#")
          },
        })
        .use(alert, { deep: true })
        .use(footnote)
        .use(imgLazyload)
        .use(imgSize)
        .use(ins, { "double": true })
        .use(katex, { delimiters: "all" })
        .use(mark, { "double": true })
        .use(spoiler, { "double": true })
        .use(tab, { name: "tabs" })
        .use(tasklist, { disabled: false })
        .use(brOnEmptyLines)
        .use(videoTag)
        .use(videoControls)

      md.linkify.set({
        fuzzyLink: true, urlAuth: true,
      })
      md.core.ruler.push("heading_links", (state) => {
        const { tokens } = state
        const fragments = new Map<string, string>()

        for (let i = 0; i < tokens.length; i++) {
          const heading = tokens[i]

          if (heading?.type !== "heading_open") {
            continue
          }

          const id = heading.attrGet("id")
          const children = tokens[i + 1]?.children

          if (!id || !children) {
            continue
          }

          // GitHub fragments can retain accents, underscores and unsplit camel case
          const alias = slugify(getTokensText(children), {
            decamelize: false,
            preserveCharacters: ["_"],
            transliterate: false,
          })
          const fragment = `#${id}`
          const source = md.normalizeLink(`#${alias}`)

          fragments.set(fragment, fragment)

          if (alias && !fragments.has(source)) {
            fragments.set(source, fragment)
          }

          const newToken = new state.Token("html_inline", "", 0)

          newToken.content = headingLink(id)
          children.unshift(newToken)
        }

        // Resolve forward references only after every original heading ID is known
        for (const token of tokens) {
          for (const child of token.children ?? []) {
            if (child.type !== "link_open") {
              continue
            }

            const href = child.attrGet("href")
            const target = href?.startsWith("#") && fragments.get(href)

            if (target && target !== href) {
              child.attrSet("href", target)
            }
          }
        }
      })

      const src = cleanMarkdown(raw ?? "", props.name, branchUsed)

      const rendered = await md.renderAsync(src)

      return rendered
    }

    return "Client-side rendering is disabled, you should NOT see this."
  },
)
</script>

<style scoped lang="scss">
@import url("https://cdn.jsdelivr.net/npm/katex/dist/katex.min.css");

.loading {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
}

.error {
  margin: 1rem 0;
}
</style>
