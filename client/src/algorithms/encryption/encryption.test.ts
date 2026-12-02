import { describe, it, expect } from 'vitest'
import { encryptAES, decryptAES } from './aes'

describe('AES-256-GCM', () => {
  const password = 'TestPassword-2026!'
  const message = 'CipherLab encryption test.'

  it('encrypts and decrypts text correctly', async () => {
    const encrypted = await encryptAES(message, password)
    const decrypted = await decryptAES(encrypted, password)

    expect(decrypted).toBe(message)
  })

  it('produces different encrypted packages for the same input', async () => {
    const first = await encryptAES(message, password)
    const second = await encryptAES(message, password)

    expect(first).not.toBe(second)
  })

  it('rejects an incorrect password', async () => {
    const encrypted = await encryptAES(message, password)

    await expect(
      decryptAES(encrypted, 'IncorrectPassword')
    ).rejects.toThrow('Decryption failed')
  })

  it('rejects modified ciphertext', async () => {
    const encrypted = await encryptAES(message, password)
    const data = JSON.parse(encrypted)

    const bytes = Uint8Array.from(
      atob(data.ciphertext),
      (character) => character.charCodeAt(0)
    )

    bytes[0] ^= 1

    data.ciphertext = btoa(
      Array.from(bytes, (byte) => String.fromCharCode(byte)).join('')
    )

    await expect(
      decryptAES(JSON.stringify(data), password)
    ).rejects.toThrow('Decryption failed')
  })

  it('rejects empty passwords', async () => {
    await expect(encryptAES(message, '')).rejects.toThrow(
      'Please enter a password.'
    )

    await expect(decryptAES('{}', '')).rejects.toThrow(
      'Please enter the password.'
    )
  })

  it('supports Unicode text', async () => {
    const unicodeMessage = 'Hello! Привет! 你好! 🔐'

    const encrypted = await encryptAES(unicodeMessage, password)
    const decrypted = await decryptAES(encrypted, password)

    expect(decrypted).toBe(unicodeMessage)
  })

  it('supports empty plaintext', async () => {
    const encrypted = await encryptAES('', password)
    const decrypted = await decryptAES(encrypted, password)

    expect(decrypted).toBe('')
  })

  it('rejects invalid JSON', async () => {
    await expect(
      decryptAES('not valid JSON', password)
    ).rejects.toThrow('Invalid encrypted data')
  })
})