
export function encodeHex(text: string): string {
  const bytes = new TextEncoder().encode(text)

  return Array.from(bytes)
    .map(byte => byte.toString(16).padStart(2, '0'))
    .join(' ')
}

export function decodeHex(hex: string): string {
  const cleaned = hex.replace(/\s+/g, '')

  if (!cleaned) return ''

  if (!/^(?:[0-9a-fA-F]{2})+$/.test(cleaned)) {
    throw new Error('Invalid hexadecimal input.')
  }

  const bytes = new Uint8Array(
    cleaned.match(/.{2}/g)!.map(byte => parseInt(byte, 16))
  )

  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes)
  } catch {
    throw new Error('Invalid UTF-8 hexadecimal sequence.')
  }
}
