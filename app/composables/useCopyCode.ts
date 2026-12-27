export function useCopyCode() {
  const { t } = useI18n()

  async function copyCode(event: MouseEvent) {
    if (!(event.target instanceof HTMLElement)) {
      return
    }

    const button = event.target.closest(".copy-code-button")
    const code = button?.closest(".code-block")
      ?.querySelector("pre code")

    if (!button || !code || button.classList.contains("copy-code-button-clicked")) {
      return
    }

    try {
      await navigator.clipboard.writeText(code.textContent ?? "")
    } catch {
      window.getSelection()
        ?.selectAllChildren(code)

      return
    }

    const label = button.textContent

    button.textContent = t("blog.copied")
    button.classList.add("copy-code-button-clicked")
    setTimeout(() => {
      button.textContent = label
      button.classList.remove("copy-code-button-clicked")
    }, 1600)
  }

  useEventListener("click", copyCode)
}
