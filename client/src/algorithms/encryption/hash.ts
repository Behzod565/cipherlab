export type HashAlgorithm = 'SHA-1' | 'SHA-256' | 'SHA-384' | 'SHA-512'

export async function generateHash(
  text: string,
  algorithm: HashAlgorithm
): Promise<string> {
  if (!globalThis.crypto?.subtle) {
    throw new Error('Web Crypto API is not available in this browser.')
  }

  const encoded = new TextEncoder().encode(text)

  const hashBuffer = await crypto.subtle.digest(
    algorithm,
    encoded
  )

  return Array.from(new Uint8Array(hashBuffer))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('')
}