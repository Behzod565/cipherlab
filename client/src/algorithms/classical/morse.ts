
const MORSE: Record<string, string> = {
  A: '.-', B: '-...', C: '-.-.', D: '-..',
  E: '.', F: '..-.', G: '--.', H: '....',
  I: '..', J: '.---', K: '-.-', L: '.-..',
  M: '--', N: '-.', O: '---', P: '.--.',
  Q: '--.-', R: '.-.', S: '...', T: '-',
  U: '..-', V: '...-', W: '.--', X: '-..-',
  Y: '-.--', Z: '--..',
  '0': '-----', '1': '.----', '2': '..---',
  '3': '...--', '4': '....-', '5': '.....',
  '6': '-....', '7': '--...', '8': '---..',
  '9': '----.',
}

const REVERSE_MORSE = Object.fromEntries(
  Object.entries(MORSE).map(([key, value]) => [value, key])
)

export function encodeMorse(text: string): string {
  return text
    .toUpperCase()
    .split(' ')
    .map(word =>
      [...word].map(char => {
        const code = MORSE[char]

        if (!code) {
          throw new Error(`Unsupported character: ${char}`)
        }

        return code
      }).join(' ')
    )
    .join(' / ')
}

export function decodeMorse(text: string): string {
  if (!text.trim()) return ''

  return text
    .trim()
    .split(/\s*\/\s*/)
    .map(word =>
      word.trim().split(/\s+/).map(code => {
        const character = REVERSE_MORSE[code]

        if (!character) {
          throw new Error(`Invalid Morse code: ${code}`)
        }

        return character
      }).join('')
    )
    .join(' ')
}
