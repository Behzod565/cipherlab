const PBKDF2_ITERATIONS = 600_000
const SALT_LENGTH = 16
const IV_LENGTH = 12

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const copy = new Uint8Array(bytes.length)
  copy.set(bytes)
  return copy.buffer
}

interface EncryptedData {
  version: 1
  algorithm: 'AES-256-GCM'
  kdf: 'PBKDF2-SHA-256'
  iterations: number
  salt: string
  iv: string
  ciphertext: string
}

function toBase64(bytes: Uint8Array): string {
  let binary = ''

  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i])
  }

  return btoa(binary)
}

function fromBase64(value: string): Uint8Array {
  const binary = atob(value)
  const bytes = new Uint8Array(binary.length)

  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i)
  }

  return bytes
}

async function deriveKey(
  password: string,
  salt: Uint8Array
): Promise<CryptoKey> {
  const passwordKey = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveKey']
  )

  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: toArrayBuffer(salt),
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    passwordKey,
    {
      name: 'AES-GCM',
      length: 256,
    },
    false,
    ['encrypt', 'decrypt']
  )
}

export async function encryptAES(
  plaintext: string,
  password: string
): Promise<string> {
  if (!password) {
    throw new Error('Please enter a password.')
  }

  if (!globalThis.crypto?.subtle) {
    throw new Error('Web Crypto API is not available in this browser.')
  }

  const salt = crypto.getRandomValues(new Uint8Array(SALT_LENGTH))
  const iv = crypto.getRandomValues(new Uint8Array(IV_LENGTH))

  const key = await deriveKey(password, salt)

  const encrypted = await crypto.subtle.encrypt(
    {
      name: 'AES-GCM',
      iv,
      tagLength: 128,
    },
    key,
    new TextEncoder().encode(plaintext)
  )

  const result: EncryptedData = {
    version: 1,
    algorithm: 'AES-256-GCM',
    kdf: 'PBKDF2-SHA-256',
    iterations: PBKDF2_ITERATIONS,
    salt: toBase64(salt),
    iv: toBase64(iv),
    ciphertext: toBase64(new Uint8Array(encrypted)),
  }

  return JSON.stringify(result, null, 2)
}

export async function decryptAES(
  encryptedText: string,
  password: string
): Promise<string> {
  if (!password) {
    throw new Error('Please enter the password.')
  }

  if (!globalThis.crypto?.subtle) {
    throw new Error('Web Crypto API is not available in this browser.')
  }

  let data: EncryptedData

  try {
    data = JSON.parse(encryptedText)
  } catch {
    throw new Error('Invalid encrypted data. Expected a CipherLab JSON package.')
  }

  if (
    data.version !== 1 ||
    data.algorithm !== 'AES-256-GCM' ||
    data.kdf !== 'PBKDF2-SHA-256' ||
    data.iterations !== PBKDF2_ITERATIONS ||
    typeof data.salt !== 'string' ||
    typeof data.iv !== 'string' ||
    typeof data.ciphertext !== 'string'
  ) {
    throw new Error('Unsupported or invalid encrypted data format.')
  }

  try {
    const salt = fromBase64(data.salt)
    const iv = fromBase64(data.iv)
    const ciphertext = fromBase64(data.ciphertext)

    if (
      salt.length !== SALT_LENGTH ||
      iv.length !== IV_LENGTH ||
      ciphertext.length < 16
    ) {
      throw new Error('Invalid encrypted data lengths.')
    }

    const key = await deriveKey(password, salt)

    const decrypted = await crypto.subtle.decrypt(
      {
        name: 'AES-GCM',
        iv: toArrayBuffer(iv),
        tagLength: 128,
      },
      key,
      toArrayBuffer(ciphertext)
    )

    return new TextDecoder('utf-8', { fatal: true }).decode(decrypted)
  } catch {
    throw new Error(
      'Decryption failed. Check your password or encrypted data.'
    )
  }
}