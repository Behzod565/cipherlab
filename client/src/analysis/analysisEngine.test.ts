import { describe, it, expect } from 'vitest'
import {
  analyzePassword,
  inspectHash,
  detectEncoding,
  calculateFileHash,
  analyzeRandomness,
} from './analysisEngine'

describe('analyzePassword', () => {
  it('handles an empty password', () => {
    expect(analyzePassword('')).toMatchObject({
      length: 0,
      poolSize: 0,
      entropyBits: 0,
      characterGroups: [],
    })
  })

  it('detects character groups', () => {
    const result = analyzePassword('Abc123!')
    expect(result.characterGroups).toEqual([
      'lowercase',
      'uppercase',
      'digits',
      'symbols',
    ])
    expect(result.poolSize).toBe(95)
    expect(result.length).toBe(7)
  })

  it('calculates the estimated entropy', () => {
    const result = analyzePassword('abcdef')
    expect(result.entropyBits).toBeCloseTo(6 * Math.log2(26))
  })
})

describe('inspectHash', () => {
  it('identifies possible formats by hexadecimal length', () => {
    expect(inspectHash('a'.repeat(64)).possibleFormats).toContain('SHA-256')
    expect(inspectHash('a'.repeat(40)).possibleFormats).toContain('SHA-1')
  })

  it('reports ambiguous formats', () => {
    expect(inspectHash('a'.repeat(32)).possibleFormats).toEqual([
      'MD5',
      'NTLM',
    ])
  })

  it('rejects non-hexadecimal input', () => {
    expect(inspectHash('not-a-hash')).toMatchObject({
      possibleFormats: [],
      hexLength: null,
    })
  })
})

describe('detectEncoding', () => {
  it('detects binary input', () => {
    expect(detectEncoding('01000001 01000010')).toContain('Binary')
  })

  it('detects hexadecimal input', () => {
    expect(detectEncoding('48656c6c6f')).toContain('Hexadecimal')
  })

  it('detects URL encoding', () => {
    expect(detectEncoding('hello%20world')).toContain('URL')
  })

  it('detects Base64 input', () => {
    expect(detectEncoding('SGVsbG8=')).toContain('Base64')
  })

  it('returns Unknown for empty input', () => {
    expect(detectEncoding('')).toEqual(['Unknown'])
  })
})

describe('calculateFileHash', () => {
  it('calculates a SHA-256 hash for file contents', async () => {
    const bytes = new TextEncoder().encode('hello')
    const file = {
      arrayBuffer: async () => bytes.buffer,
    } as File

    await expect(calculateFileHash(file)).resolves.toBe(
      '2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824'
    )
  })

  it('rejects a missing file', async () => {
    await expect(calculateFileHash(null as unknown as File)).rejects.toThrow(
      'A file is required.'
    )
  })
})

describe('analyzeRandomness', () => {
  it('handles empty data', () => {
    expect(analyzeRandomness(new Uint8Array())).toMatchObject({
      byteCount: 0,
      entropyBits: 0,
    })
  })

  it('calculates entropy for a two-value distribution', () => {
    const result = analyzeRandomness(new Uint8Array([0, 0, 1, 1]))
    expect(result.byteCount).toBe(4)
    expect(result.entropyBits).toBeCloseTo(1)
  })

  it('calculates 8 bits for a uniform byte distribution', () => {
    const result = analyzeRandomness(
      new Uint8Array(Array.from({ length: 256 }, (_, i) => i))
    )
    expect(result.entropyBits).toBeCloseTo(8)
  })
})
