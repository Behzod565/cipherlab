
function transformVigenere(
  text: string,
  key: string,
  decrypt = false
): string {
  if (!/^[a-z]+$/i.test(key)) {
    throw new Error('Key must contain only letters.')
  }

  let keyIndex = 0
  const normalizedKey = key.toUpperCase()

  return text.replace(/[a-z]/gi, char => {
    const base = char >= 'a' && char <= 'z' ? 97 : 65

    const shift =
      normalizedKey.charCodeAt(keyIndex++ % normalizedKey.length) - 65

    const direction = decrypt ? -shift : shift

    return String.fromCharCode(
      ((char.charCodeAt(0) - base + direction + 26) % 26) + base
    )
  })
}

export function encryptVigenere(text: string, key: string): string {
  return transformVigenere(text, key)
}

export function decryptVigenere(text: string, key: string): string {
  return transformVigenere(text, key, true)
}
