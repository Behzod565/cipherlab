
export function atbash(text: string): string {
  return text.replace(/[a-z]/gi, char => {
    const base = char >= 'a' && char <= 'z' ? 97 : 65

    return String.fromCharCode(
      25 - (char.charCodeAt(0) - base) + base
    )
  })
}
