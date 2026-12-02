
import { describe, expect, it } from 'vitest'
import { generateHash } from './hash'

describe('Hash Generator', () => {
  it('generates the correct SHA-256 hash', async () => {
    const result = await generateHash('hello world', 'SHA-256')

    expect(result).toBe(
      'b94d27b9934d3e08a52e52d7da7dabfac484efe37a5380ee9088f7ace2efcde9'
    )
  })

  it('generates SHA-1 hashes', async () => {
    const result = await generateHash('hello world', 'SHA-1')

    expect(result).toHaveLength(40)
  })

  it('generates SHA-384 hashes', async () => {
    const result = await generateHash('hello world', 'SHA-384')

    expect(result).toHaveLength(96)
  })

  it('generates SHA-512 hashes', async () => {
    const result = await generateHash('hello world', 'SHA-512')

    expect(result).toHaveLength(128)
  })

  it('generates consistent hashes for identical input', async () => {
    const first = await generateHash('CipherLab', 'SHA-256')
    const second = await generateHash('CipherLab', 'SHA-256')

    expect(first).toBe(second)
  })

  it('generates different hashes for different input', async () => {
    const first = await generateHash('hello', 'SHA-256')
    const second = await generateHash('Hello', 'SHA-256')

    expect(first).not.toBe(second)
  })

  it('supports empty input', async () => {
    const result = await generateHash('', 'SHA-256')

    expect(result).toHaveLength(64)
  })

  it('supports Unicode input', async () => {
    const result = await generateHash('Hello 世界 🔐', 'SHA-256')

    expect(result).toHaveLength(64)
  })
})
