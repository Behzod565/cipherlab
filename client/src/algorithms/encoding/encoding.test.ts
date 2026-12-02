
import { describe, it, expect } from 'vitest'

import { encodeBase64, decodeBase64 } from './base64'
import { encodeBinary, decodeBinary } from './binary'
import { encodeHex, decodeHex } from './hexadecimal'
import { encodeURL, decodeURL } from './url'
import { encodeHTML, decodeHTML } from './html'

describe('Base64', () => {
  it('encodes Hello', () => {
    expect(encodeBase64('Hello')).toBe('SGVsbG8=')
  })

  it('decodes Hello', () => {
    expect(decodeBase64('SGVsbG8=')).toBe('Hello')
  })

  it('supports Unicode', () => {
    expect(decodeBase64(encodeBase64('Salom, dunyo! 🌍')))
      .toBe('Salom, dunyo! 🌍')
  })
})

describe('Binary', () => {
  it('encodes Hello', () => {
    expect(encodeBinary('Hello'))
      .toBe('01001000 01100101 01101100 01101100 01101111')
  })

  it('decodes Hello', () => {
    expect(decodeBinary('01001000 01100101 01101100 01101100 01101111'))
      .toBe('Hello')
  })
})

describe('Hexadecimal', () => {
  it('encodes Hello', () => {
    expect(encodeHex('Hello')).toBe('48 65 6c 6c 6f')
  })

  it('decodes Hello', () => {
    expect(decodeHex('48 65 6c 6c 6f')).toBe('Hello')
  })
})


describe('URL Encoding', () => {
  it('encodes text', () => {
    expect(encodeURL('Hello World!')).toBe('Hello%20World!')
  })

  it('decodes text', () => {
    expect(decodeURL('Hello%20World!')).toBe('Hello World!')
  })

  it('rejects invalid input', () => {
    expect(() => decodeURL('%ZZ')).toThrow()
  })
})

describe('HTML Entities', () => {
  it('encodes special characters', () => {
    expect(encodeHTML('<Hello>'))
      .toBe('&lt;Hello&gt;')
  })

  it('decodes special characters', () => {
    expect(decodeHTML('&lt;Hello&gt;'))
      .toBe('<Hello>')
  })

  it('supports numeric entities', () => {
    expect(decodeHTML('&#65;')).toBe('A')
  })
})
