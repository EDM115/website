// CSS paints a separate background on each line. Measure the first and last lines to join only fragments of the same snippet
function measureSnippet(code: HTMLElement) {
  const lines = code.getClientRects()
  const first = lines[0]
  const second = lines[1]
  const penultimate = lines[lines.length - 2]
  const last = lines[lines.length - 1]

  // Two short fragments on opposite sides of the paragraph have no shared edge
  if (!first || !second || !penultimate || !last || (lines.length === 2 && first.left >= last.right)) {
    return undefined
  }

  const bounds = code.getBoundingClientRect()
  const start = first.left - bounds.left
  const end = last.right - bounds.left
  const top = ((first.bottom + second.top) / 2) - bounds.top
  const bottom = ((penultimate.bottom + last.top) / 2) - bounds.top

  return {
    "--snippet-left": `${-start}px`,
    "--snippet-width": `${bounds.width}px`,
    "--snippet-height": `${bounds.height}px`,
    "--snippet-outline": `${start}px 0, 100% 0, 100% ${bottom}px, ${end}px ${bottom}px, ${end}px 100%, 0 100%, 0 ${top}px, ${start}px ${top}px`,
  }
}

export function useInlineCode(root: Readonly<Ref<HTMLElement | null>>) {
  function updateSnippets() {
    if (!root.value) {
      return
    }

    // Read every line box before changing styles so long articles only need one layout pass
    const snippets = Array.from(root.value.querySelectorAll<HTMLElement>(":not(pre) > code.hljs"), (code) => ({
      code, shape: measureSnippet(code),
    }))

    for (const {
      code, shape,
    } of snippets) {
      if (shape) {
        for (const [ key, value ] of Object.entries(shape)) {
          code.style.setProperty(key, value)
        }
      }

      code.classList.toggle("wrapped", Boolean(shape))
    }
  }

  useResizeObserver(root, updateSnippets)

  if (import.meta.client) {
    useEventListener(document.fonts, "loadingdone", updateSnippets)
  }
}
