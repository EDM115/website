// skipcq: JS-0045
export default defineNuxtRouteMiddleware(async (to) => {
  if (to.path === "/blog/telegram/go" || to.path.startsWith("/blog/telegram/go/")) {
    const id = to.path.match(/^\/blog\/telegram\/go\/0*([1-9]\d*)(?:\.html|\/)?$/)?.[1]
    let link: string | undefined

    if (id) {
      const { default: posts } = await import("~/assets/data/telegram-posts.json")

      // Telegram message IDs are stored as #123 titles, post.id is the dated slug
      link = posts.find((post) => post.title === `#${id}`)?.link
    }

    return navigateTo({
      path: link ?? "/blog/telegram",
      hash: to.hash,
      query: to.query,
    }, {
      redirectCode: link
        ? 301
        : 302,
      replace: true,
    })
  }

  if (to.path.endsWith(".html")) {
    return navigateTo({
      path: to.path.replace(".html", ""),
      hash: to.hash,
      query: to.query,
      replace: true,
    })
  }

  if (to.path.endsWith("/") && to.path !== "/") {
    return navigateTo({
      path: to.path.slice(0, -1),
      hash: to.hash,
      query: to.query,
      replace: true,
    })
  }

  const router = useRouter()
  const publicPaths: string[] = []
  const dynamicMatchExists = to.matched.length > 0
  const staticMatchExists = router.getRoutes()
    .some((route) => route.path === to.path)
  const routeExists = dynamicMatchExists
    || staticMatchExists
    || publicPaths.includes(to.path)

  if (!routeExists) {
    const externalMap: Record<string, string> = {
      "/hugo": "https://edm115.github.io/hugo",
      "/sporttrack": "https://edm115.github.io/sport-track",
      "/underrated": "https://edm115.github.io/underrated-producers-list",
    }

    const external = Object.keys(externalMap)
      .find((route) => to.path.startsWith(route))

    if (external) {
      const url = new URL(externalMap[external] ?? "")

      if (to.hash) {
        url.hash = to.hash
      }

      if (to.query && Object.keys(to.query).length) {
        // oxlint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
        url.search = new URLSearchParams(to.query as Record<string, string>)
          .toString()
      }

      return navigateTo(url.toString(), { external: true })
    }

    if (to.path.startsWith("/blog/")) {
      return navigateTo({
        path: "/blog", hash: to.hash, query: to.query, replace: true,
      })
    }
  }

  return undefined
})
