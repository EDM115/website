import type {
  PluginSimple,
  RenderRule,
} from "markdown-exit"

import hljs from "highlight.js"

const mdCode: PluginSimple = (md) => {
  // Keep path separators together and add soft breaks without changing textContent or link destinations
  function renderText(text: string) {
    return md.utils.escapeHtml(text)
      .replace(/[/\\](?=[^\s/\\])/g, "$&<wbr>")
  }

  md.renderer.rules.text = (tokens, idx) => renderText(tokens[idx]?.content ?? "")

  // Inline code uses the plugin's highlighter only when the author specifies a language
  const highlight = md.options.highlight

  md.options.highlight = (code, lang, attrs, env) => {
    if (lang && highlight) {
      return highlight(code, lang, attrs, env)
    }

    // Let qualified class names wrap between components, leaving URLs and version numbers intact
    return renderText(code)
      .replace(/(?:^|\s)(?:[a-z_]\w*\.){2,}[A-Z]+[a-z]\w*(?=\s|$)/g, (name) => name.replaceAll(".", ".<wbr>"))
  }

  const renderBlock: RenderRule = (tokens, idx) => {
    const token = tokens[idx]

    if (!token) {
      return ""
    }

    const info = md.utils.unescapeAll(token.info)
      .trim()
    const id = info.split(/\s+/, 1)[0] || "plaintext"
    const language = hljs.getLanguage(id)
    // Highlight.js groups HTML with XML and TOML with INI in its grammar names
    const name = (/^(?:html|xml|toml|ini|php)$/i).test(id)
      ? id.toUpperCase()
      : language?.name ?? id
    const label = md.utils.escapeHtml(name)
      .replaceAll("{", "&#123;")
    // Keep auto-detection for fences without a known grammar and leave indented text unstyled
    const highlighted = token.type === "fence" && (!info || !language)
      ? hljs.highlightAuto(token.content).value
      : hljs.highlight(token.content, { language: id }).value

    return `<div class="code-block">
      <div class="code-block-header">
        <span class="code-block-lang">${label}</span>
        <button class="copy-code-button" type="button">Copy</button>
      </div>
      <pre><code tabindex="0" class="hljs ${md.utils.escapeHtml(id)}">${highlighted}</code></pre>
    </div>\n`
  }

  md.renderer.rules.code_block = renderBlock
  md.renderer.rules.fence = renderBlock
}

export default mdCode
