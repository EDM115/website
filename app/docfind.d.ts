declare module "~~/public/docfind/docfind_blog.js" {
  import type { DocfindModule } from "~/types"

  const search: DocfindModule["default"]

  export const init: DocfindModule["init"]

  export default search
}

declare module "~~/public/docfind/docfind_telegram.js" {
  import type { DocfindModule } from "~/types"

  const search: DocfindModule["default"]

  export const init: DocfindModule["init"]

  export default search
}
