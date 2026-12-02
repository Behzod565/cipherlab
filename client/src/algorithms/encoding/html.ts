
const entities: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
}

export function encodeHTML(text: string): string {
  return text.replace(/[&<>"']/g, char => entities[char])
}

export function decodeHTML(html: string): string {
  return html.replace(
    /&(?:amp|lt|gt|quot|#39|#x[0-9a-f]+|#\d+);/gi,
    entity => {
      const named: Record<string, string> = {
        '&amp;': '&',
        '&lt;': '<',
        '&gt;': '>',
        '&quot;': '"',
        '&#39;': "'",
      }

      if (named[entity.toLowerCase()]) {
        return named[entity.toLowerCase()]
      }

      const numeric = entity.match(/^&#(x[0-9a-f]+|\d+);$/i)

      if (!numeric) return entity

      const code = numeric[1].startsWith('x')
        ? parseInt(numeric[1].slice(1), 16)
        : parseInt(numeric[1], 10)

      if (
        !Number.isInteger(code) ||
        code < 0 ||
        code > 0x10ffff ||
        (code >= 0xd800 && code <= 0xdfff)
      ) {
        return '\uFFFD'
      }

      return String.fromCodePoint(code)
    }
  )
}
