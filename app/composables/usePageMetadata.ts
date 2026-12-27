import type { PageMetadata } from "~/types"

export function usePageMetadata({
  title, description, image, glowColor, tags,
}: PageMetadata) {
  const path = useRoute().path.replace(/\/$/, "") || "/"
  const nuxt = useNuxtApp()
  const site = useSiteConfig()
  const key = `og-image:${path}`

  // Markdown supplies the article title and can override the excerpt with its own description
  useSeoMeta({
    title: tags
      ? undefined
      : title,
    description,
    ogTitle: title,
    ogDescription: description,
    ogType: tags
      ? "article"
      : "website",
    articleTag: tags,
  })

  // Some builds disables OG images, so defineOgImage returns nothing
  const src = defineOgImage("SystemOgImageTakumi", {
    title: title(),
    description: description(),
    path,
    image,
    glowColor,
  })?.[0]

  // zeroRuntime has no image resolver in the static site, so carry the generated URL in each route's payload
  if (import.meta.prerender && src) {
    nuxt.payload.data[key] = new URL(src, site.url).href
  }

  if (import.meta.client && !import.meta.dev) {
    const url = nuxt.payload.data[key] ?? nuxt.static.data[key]

    if (typeof url === "string") {
      // The server adds this alongside og:image, Unhead keeps the initial tag on client navigation
      useHead({ meta: [
        {
          name: "twitter:image", content: url,
        },
      ] })
      useSeoMeta({
        ogImage: url,
        ogImageType: "image/png",
        ogImageWidth: 1920,
        ogImageHeight: 1080,
      })
    }
  }
}
