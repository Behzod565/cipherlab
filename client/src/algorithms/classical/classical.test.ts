import { describe, it, expect } from 'vitest'

import { encryptCaesar, decryptCaesar } from './caesar'
import { rot13 } from './rot13'
import { atbash } from './atbash'

import { encryptVigenere, decryptVigenere } from './vigenere'
import { encodeMorse, decodeMorse } from './morse'


describe('Caesar Cipher', () => {
  it('encrypts text', () => {
    expect(encryptCaesar('Hello', 3)).toBe('Khoor')
  })

  it('decrypts text', () => {
    expect(decryptCaesar('Khoor', 3)).toBe('Hello')
  })

  it('supports negative shifts', () => {
    expect(encryptCaesar('ABC', -1)).toBe('ZAB')
  })

  it('preserves punctuation', () => {
    expect(encryptCaesar('Hello, 123!', 3))
      .toBe('Khoor, 123!')
  })

  it('rejects decimal shifts', () => {
    expect(() => encryptCaesar('Hello', 1.5)).toThrow()
  })
})

describe('ROT13', () => {
  it('transforms text', () => {
    expect(rot13('Hello')).toBe('Uryyb')
  })

  it('reverses itself', () => {
    expect(rot13(rot13('Hello World'))).toBe('Hello World')
  })
})

describe('Atbash', () => {
  it('transforms text', () => {
    expect(atbash('ABC')).toBe('ZYX')
  })

  it('reverses itself', () => {
    expect(atbash(atbash('Hello World'))).toBe('Hello World')
  })
})


describe('Vigenere Cipher', () => {
  it('encrypts text', () => {
    expect(encryptVigenere('ATTACKATDAWN', 'LEMON'))
      .toBe('LXFOPVEFRNHR')
  })

  it('decrypts text', () => {
    expect(decryptVigenere('LXFOPVEFRNHR', 'LEMON'))
      .toBe('ATTACKATDAWN')
  })

  it('preserves spaces and case', () => {
    expect(encryptVigenere('Hello World', 'KEY'))
      .toBe('Rijvs Uyvjn')
  })

  it('rejects invalid keys', () => {
    expect(() => encryptVigenere('Hello', 'KEY123')).toThrow()
  })
})

describe('Morse Code', () => {
  it('encodes text', () => {
    expect(encodeMorse('SOS')).toBe('... --- ...')
  })

  it('decodes text', () => {
    expect(decodeMorse('... --- ...')).toBe('SOS')
  })

  it('supports word separation', () => {
    expect(encodeMorse('HELLO WORLD'))
      .toBe('.... . .-.. .-.. --- / .-- --- .-. .-.. -..')
  })

  it('supports numbers', () => {
    expect(encodeMorse('123')).toBe('.---- ..--- ...--')
  })

  it('rejects invalid Morse', () => {
    expect(() => decodeMorse('.... ..---.-')).toThrow()
  })
})

describe('Vigenere Cipher', () => {
  it('encrypts text', () => {
    expect(encryptVigenere('ATTACKATDAWN', 'LEMON')).toBe('LXFOPVEFRNHR')
  })

  it('decrypts text', () => {
    expect(decryptVigenere('LXFOPVEFRNHR', 'LEMON')).toBe('ATTACKATDAWN')
  })

  it('preserves spaces and case', () => {
    expect(encryptVigenere('Hello World', 'KEY')).toBe('Rijvs Uyvjn')
  })

  it('rejects invalid keys', () => {
    expect(() => encryptVigenere('Hello', 'KEY123')).toThrow()
  })
})

describe('Morse Code', () => {
  it('encodes text', () => {
    expect(encodeMorse('SOS')).toBe('... --- ...')
  })

  it('decodes text', () => {
    expect(decodeMorse('... --- ...')).toBe('SOS')
  })

  it('supports word separation', () => {
    expect(encodeMorse('HELLO WORLD')).toBe('.... . .-.. .-.. --- / .-- --- .-. .-.. -..')
  })

  it('supports numbers', () => {
    expect(encodeMorse('123')).toBe('.---- ..--- ...--')
  })

  it('rejects invalid Morse', () => {
    expect(() => decodeMorse('.... ..---.-')).toThrow()
  })
})