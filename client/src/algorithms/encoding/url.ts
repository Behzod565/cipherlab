
export function encodeURL(text: string): string {
  return encodeURIComponent(text)
}

export function decodeURL(encoded: string): string {
  try {
    return decodeURIComponent(encoded)
  } catch {
    throw new Error('Invalid URL-encoded input.')
  }
}
