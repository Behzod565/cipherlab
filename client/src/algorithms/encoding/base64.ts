
export function encodeBase64(text: string): string {
  const bytes = new TextEncoder().encode(text)

  let binary = ''
  bytes.forEach(byte => {
    binary += String.fromCharCode(byte)
  })

  return btoa(binary)
}

export function decodeBase64(encoded: string): string {
  try {
    const binary = atob(encoded.trim())

    const bytes = Uint8Array.from(
      binary,
      char => char.charCodeAt(0)
    )

    return new TextDecoder('utf-8', { fatal: true }).decode(bytes)
  } catch {
    throw new Error('Invalid Base64 input or unsupported text encoding.')
  }
}
