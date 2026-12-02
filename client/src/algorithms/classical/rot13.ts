
export function rot13(text: string): string {
  return text.replace(/[a-z]/gi, char => {
    const base = char >= 'a' && char <= 'z' ? 97 : 65

    return String.fromCharCode(
      ((char.charCodeAt(0) - base + 13) % 26) + base
    )
  })
}
