
export function encodeBinary(text: string): string {
  const bytes = new TextEncoder().encode(text)

  return Array.from(bytes)
    .map(byte => byte.toString(2).padStart(8, '0'))
    .join(' ')
}

export function decodeBinary(binary: string): string {
  const cleaned = binary.trim()

  if (!cleaned) return ''

  const groups = cleaned.split(/\s+/)

  if (!groups.every(group => /^[01]{8}$/.test(group))) {
    throw new Error('Invalid binary input. Use groups of 8 bits.')
  }

  const bytes = new Uint8Array(
    groups.map(group => parseInt(group, 2))
  )

  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes)
  } catch {
    throw new Error('Invalid UTF-8 binary sequence.')
  }
}
