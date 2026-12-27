
export interface PasswordAnalysis {
  length: number
  poolSize: number
  entropyBits: number
  characterGroups: string[]
}

export function analyzePassword(password: string): PasswordAnalysis {
  const groups = [
    { name: 'lowercase', pattern: /[a-z]/ },
    { name: 'uppercase', pattern: /[A-Z]/ },
    { name: 'digits', pattern: /[0-9]/ },
    { name: 'symbols', pattern: /[^a-zA-Z0-9]/ },
  ]

  const characterGroups = groups
    .filter(group => group.pattern.test(password))
    .map(group => group.name)

  const poolSize =
    (characterGroups.includes('lowercase') ? 26 : 0) +
    (characterGroups.includes('uppercase') ? 26 : 0) +
    (characterGroups.includes('digits') ? 10 : 0) +
    (characterGroups.includes('symbols') ? 33 : 0)

  return {
    length: password.length,
    poolSize,
    entropyBits: password.length === 0 || poolSize === 0
      ? 0
      : password.length * Math.log2(poolSize),
    characterGroups,
  }
}

export interface HashInspection {
  input: string
  possibleFormats: string[]
  hexLength: number | null
}

export function inspectHash(input: string): HashInspection {
  const value = input.trim()
  const possibleFormats: string[] = []

  if (/^[a-fA-F0-9]+$/.test(value)) {
    const formats: Record<number, string[]> = {
      32: ['MD5', 'NTLM'],
      40: ['SHA-1'],
      56: ['SHA-224'],
      64: ['SHA-256'],
      96: ['SHA-384'],
      128: ['SHA-512'],
    }

    possibleFormats.push(...(formats[value.length] ?? []))
  }

  return {
    input: value,
    possibleFormats,
    hexLength: /^[a-fA-F0-9]+$/.test(value) ? value.length : null,
  }
}

export type EncodingType = 'Base64' | 'Hexadecimal' | 'Binary' | 'URL' | 'Unknown'

export function detectEncoding(input: string): EncodingType[] {
  const value = input.trim()
  const detected: EncodingType[] = []

  if (!value) return ['Unknown']

  if (/^[01]+(?:\s+[01]+)*$/.test(value) && value.replace(/\s/g, '').length % 8 === 0) {
    detected.push('Binary')
  }

  if (/^(?:[a-fA-F0-9]{2})(?:[\s:-]?[a-fA-F0-9]{2})*$/.test(value)) {
    detected.push('Hexadecimal')
  }

  if (/%[0-9a-fA-F]{2}/.test(value)) {
    detected.push('URL')
  }

  if (/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(value) &&
      value.length >= 4 && value.length % 4 === 0) {
    detected.push('Base64')
  }

  return detected.length ? detected : ['Unknown']
}

export async function calculateFileHash(file: File): Promise<string> {
  if (!file) throw new Error('A file is required.')

  const buffer = await file.arrayBuffer()

  if (!globalThis.crypto?.subtle) {
    throw new Error('Web Crypto API is not available.')
  }

  const digest = await crypto.subtle.digest('SHA-256', buffer)

  return Array.from(new Uint8Array(digest))
    .map(byte => byte.toString(16).padStart(2, '0'))
    .join('')
}

export interface RandomnessAnalysis {
  byteCount: number
  entropyBits: number
  frequencies: number[]
}

export function analyzeRandomness(data: Uint8Array): RandomnessAnalysis {
  const frequencies = Array.from({ length: 256 }, () => 0)

  for (const byte of data) {
    frequencies[byte]++
  }

  const byteCount = data.length

  const entropyBits = byteCount === 0
    ? 0
    : frequencies.reduce((entropy, count) => {
        if (count === 0) return entropy
        const probability = count / byteCount
        return entropy - probability * Math.log2(probability)
      }, 0)

  return {
    byteCount,
    entropyBits,
    frequencies,
  }
}
