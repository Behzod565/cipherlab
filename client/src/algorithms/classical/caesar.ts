
export function encryptCaesar(text: string, shift: number): string {
  if (!Number.isInteger(shift)) {
    throw new Error('Shift must be an integer.')
  }

  const normalizedShift = ((shift % 26) + 26) % 26

  return text.replace(/[a-z]/gi, char => {
    const base = char >= 'a' && char <= 'z' ? 97 : 65

    return String.fromCharCode(
      ((char.charCodeAt(0) - base + normalizedShift) % 26) + base
    )
  })
}

export function decryptCaesar(text: string, shift: number): string {
  return encryptCaesar(text, -shift)
}
