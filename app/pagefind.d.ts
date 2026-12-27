declare module "~~/public/pagefind/pagefind.js" {
  import type { PagefindModule } from "~/types"

  export const init: PagefindModule["init"]

  export const waitForInit: PagefindModule["waitForInit"]

  export const options: PagefindModule["options"]

  export const enterPlaygroundMode: PagefindModule["enterPlaygroundMode"]

  export const mergeIndex: PagefindModule["mergeIndex"]

  export const search: PagefindModule["search"]

  export const debouncedSearch: PagefindModule["debouncedSearch"]

  export const preload: PagefindModule["preload"]

  export const filters: PagefindModule["filters"]

  export const destroy: PagefindModule["destroy"]
}
