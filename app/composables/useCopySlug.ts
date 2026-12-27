import mdiCheck from "~icons/mdi/check?raw"

export function useCopySlug() {
  const {
    t,
    locale,
  } = useI18n()

  function labelLinks() {
    document.querySelectorAll<HTMLButtonElement>(".header-copy-icon")
      .forEach((button) => {
        button.setAttribute("aria-label", t("blog.copySection"))
        button.title = t("blog.copySection")
      })
  }

  async function copySection(event: MouseEvent) {
    if (!(event.target instanceof Element)) {
      return
    }

    const button = event.target.closest<HTMLButtonElement>(".header-copy-icon")
    const slug = button?.dataset.slug

    if (!button || !slug || button.classList.contains("header-copy-icon-clicked")) {
      return
    }

    const original = button.innerHTML
    const url = new URL(location.href)

    url.hash = slug

    try {
      await navigator.clipboard.writeText(url.href)
    } catch {
      location.hash = slug

      return
    }

    button.innerHTML = mdiCheck
    button.setAttribute("aria-label", t("blog.copied"))
    button.classList.add("header-copy-icon-clicked")
    setTimeout(() => {
      button.innerHTML = original
      button.classList.remove("header-copy-icon-clicked")
      button.setAttribute("aria-label", t("blog.copySection"))
    }, 1600)
  }

  if (import.meta.client) {
    const removeHook = useNuxtApp()
      .hook("page:finish", labelLinks)

    onMounted(labelLinks)
    onUnmounted(removeHook)
    useEventListener("click", copySection)
    watch(locale, labelLinks)
  }
}
