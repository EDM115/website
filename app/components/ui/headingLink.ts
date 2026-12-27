// Both the blog compiler and GitHub README renderer output heading controls as static HTML
export function headingLink(slug: string) {
  const id = slug.replaceAll("&", "&amp;")
    .replaceAll("\"", "&quot;")
    .replaceAll("<", "&lt;")

  return `<button class="header-copy-icon" type="button" aria-label="Copy link to this section" data-slug="${id}">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
      <path d="M10 13a5 5 0 0 0 7.5.5l4-4a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7.5-.5l-4 4a5 5 0 0 0 7 7l2-2" />
    </svg>
  </button>`
}
