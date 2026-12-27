
import { useState, useEffect, useCallback } from 'react'
import {
  encodeBase64, decodeBase64,
} from '../algorithms/encoding/base64'
import {
  encodeBinary, decodeBinary,
} from '../algorithms/encoding/binary'
import {
  encodeHex, decodeHex,
} from '../algorithms/encoding/hexadecimal'
import {
  encodeURL, decodeURL,
} from '../algorithms/encoding/url'
import {
  encodeHTML, decodeHTML,
} from '../algorithms/encoding/html'
import {
  encryptCaesar, decryptCaesar,
} from '../algorithms/classical/caesar'
import { rot13 } from '../algorithms/classical/rot13'
import { atbash } from '../algorithms/classical/atbash'
import {
  encryptVigenere, decryptVigenere,
} from '../algorithms/classical/vigenere'
import {
  encodeMorse, decodeMorse,
} from '../algorithms/classical/morse'
import './EncoderDecoder.css'

type Algorithm =
  | 'base64' | 'binary' | 'hex' | 'url' | 'html'
  | 'caesar' | 'rot13' | 'atbash' | 'vigenere' | 'morse'

type Operation = 'encode' | 'decode'

const algorithms: {
  value: Algorithm
  label: string
  category: string
}[] = [
  { value: 'base64', label: 'Base64', category: 'Encoding' },
  { value: 'binary', label: 'Binary', category: 'Encoding' },
  { value: 'hex', label: 'Hexadecimal', category: 'Encoding' },
  { value: 'url', label: 'URL', category: 'Encoding' },
  { value: 'html', label: 'HTML Entities', category: 'Encoding' },
  { value: 'morse', label: 'Morse Code', category: 'Classical' },
  { value: 'caesar', label: 'Caesar Cipher', category: 'Classical' },
  { value: 'rot13', label: 'ROT13', category: 'Classical' },
  { value: 'atbash', label: 'Atbash Cipher', category: 'Classical' },
  { value: 'vigenere', label: 'Vigenère Cipher', category: 'Classical' },
]

function EncoderDecoder() {
  const [algorithm, setAlgorithm] = useState<Algorithm>('base64')
  const [operation, setOperation] = useState<Operation>('encode')
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [shift, setShift] = useState('3')
  const [key, setKey] = useState('LEMON')
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  const isClassical = algorithms.find(
    item => item.value === algorithm
  )?.category === 'Classical'

  const inputBytes = new TextEncoder().encode(input).length
  const outputBytes = new TextEncoder().encode(output).length

  const resetResult = useCallback(() => {
    setOutput('')
    setError('')
    setCopied(false)
  }, [])

  const processText = useCallback(() => {
    resetResult()

    if (!input.trim()) {
      setError('Please enter some text first.')
      return
    }

    try {
      let result = ''

      switch (algorithm) {
        case 'base64':
          result = operation === 'encode'
            ? encodeBase64(input) : decodeBase64(input)
          break
        case 'binary':
          result = operation === 'encode'
            ? encodeBinary(input) : decodeBinary(input)
          break
        case 'hex':
          result = operation === 'encode'
            ? encodeHex(input) : decodeHex(input)
          break
        case 'url':
          result = operation === 'encode'
            ? encodeURL(input) : decodeURL(input)
          break
        case 'html':
          result = operation === 'encode'
            ? encodeHTML(input) : decodeHTML(input)
          break
        case 'morse':
          result = operation === 'encode'
            ? encodeMorse(input) : decodeMorse(input)
          break
        case 'caesar': {
          const amount = Number(shift)
          if (!Number.isInteger(amount)) {
            throw new Error('Shift must be a whole number.')
          }
          result = operation === 'encode'
            ? encryptCaesar(input, amount)
            : decryptCaesar(input, amount)
          break
        }
        case 'rot13':
          result = rot13(input)
          break
        case 'atbash':
          result = atbash(input)
          break
        case 'vigenere':
          result = operation === 'encode'
            ? encryptVigenere(input, key)
            : decryptVigenere(input, key)
          break
      }

      setOutput(result)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Something went wrong.'
      )
    }
  }, [algorithm, input, key, operation, resetResult, shift])

  useEffect(() => {
    function handleShortcut(event: KeyboardEvent) {
      if (event.ctrlKey && event.key === 'Enter') {
        event.preventDefault()
        processText()
      }
    }

    window.addEventListener('keydown', handleShortcut)
    return () => window.removeEventListener('keydown', handleShortcut)
  }, [processText])

  async function copyOutput() {
    if (!output) return

    try {
      await navigator.clipboard.writeText(output)
      setCopied(true)
      setError('')
    } catch {
      setError('Copy failed. Check browser clipboard permissions.')
    }
  }

  function swapText() {
    if (!output) return
    setInput(output)
    setOutput(input)
    setOperation(operation === 'encode' ? 'decode' : 'encode')
    setError('')
    setCopied(false)
  }

  function clearAll() {
    setInput('')
    setOutput('')
    setError('')
    setCopied(false)
  }

  function changeAlgorithm(value: Algorithm) {
    setAlgorithm(value)
    resetResult()
  }

  return (
    <section className="encoder-page">
      <div className="encoder-heading">
        <div>
          <span className="encoder-eyebrow">TEXT TRANSFORMATION</span>
          <h2>Encoder <span>& Decoder</span></h2>
          <p>Transform text using encoding formats and classical ciphers.</p>
        </div>
        <div className="encoder-count">10 ALGORITHMS</div>
      </div>

      <div className="encoder-panel">
        <div className="encoder-controls">
          <label>
            <span>SELECT ALGORITHM</span>
            <select
              value={algorithm}
              onChange={event =>
                changeAlgorithm(event.target.value as Algorithm)
              }
            >
              <optgroup label="Encoding">
                {algorithms.filter(item => item.category === 'Encoding')
                  .map(item => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
              </optgroup>
              <optgroup label="Classical ciphers">
                {algorithms.filter(item => item.category === 'Classical')
                  .map(item => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
              </optgroup>
            </select>
          </label>

          <label>
            <span>OPERATION</span>
            <select
              value={operation}
              onChange={event => {
                setOperation(event.target.value as Operation)
                resetResult()
              }}
            >
              <option value="encode">
                {isClassical ? 'Encrypt / Transform' : 'Encode'}
              </option>
              <option value="decode">
                {isClassical ? 'Decrypt / Reverse' : 'Decode'}
              </option>
            </select>
          </label>
        </div>

        {algorithm === 'caesar' && (
          <label className="encoder-parameter">
            <span>SHIFT VALUE</span>
            <input
              type="number"
              value={shift}
              onChange={event => {
                setShift(event.target.value)
                resetResult()
              }}
            />
          </label>
        )}

        {algorithm === 'vigenere' && (
          <label className="encoder-parameter">
            <span>SECRET KEY</span>
            <input
              type="text"
              value={key}
              onChange={event => {
                setKey(event.target.value)
                resetResult()
              }}
              placeholder="Enter a letters-only key"
            />
          </label>
        )}

        <div className="encoder-workspace">
          <label className="encoder-text-panel">
            <span>INPUT TEXT</span>
            <textarea
              value={input}
              onChange={event => {
                setInput(event.target.value)
                resetResult()
              }}
              placeholder="Enter your text here..."
              spellCheck={false}
            />
            <small>{input.length} characters · {inputBytes} bytes</small>
          </label>

          <label className="encoder-text-panel">
            <span>OUTPUT RESULT</span>
            <textarea
              value={output}
              readOnly
              placeholder="Your result will appear here..."
              spellCheck={false}
            />
            <small>{output.length} characters · {outputBytes} bytes</small>
          </label>
        </div>

        <div className="encoder-actions">
          <button
            className="encoder-primary"
            onClick={processText}
            disabled={!input}
          >
            {operation === 'encode' ? 'Process text' : 'Reverse transformation'}
          </button>

          <button
            className="encoder-secondary"
            onClick={swapText}
            disabled={!output}
          >
            Swap ⇄
          </button>

          <button
            className="encoder-secondary"
            onClick={copyOutput}
            disabled={!output}
          >
            {copied ? 'Copied ✓' : 'Copy output'}
          </button>

          <button className="encoder-clear" onClick={clearAll}>
            Clear
          </button>
        </div>

        {error && <p className="encoder-error">{error}</p>}

        <p className="encoder-shortcut">
          Keyboard shortcut: Ctrl + Enter to process text
        </p>
      </div>

      <p className="encoder-note">
        <strong>Educational note:</strong> Encoding and classical ciphers
        are not substitutes for modern, secure encryption.
      </p>
    </section>
  )
}

export default EncoderDecoder
