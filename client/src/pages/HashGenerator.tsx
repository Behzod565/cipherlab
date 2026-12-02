
import { useState } from 'react'
import { Copy, Trash2, Fingerprint, ShieldAlert } from 'lucide-react'
import { generateHash, type HashAlgorithm } from '../algorithms/encryption/hash'
import './HashGenerator.css'

const algorithms: HashAlgorithm[] = [
  'SHA-256',
  'SHA-384',
  'SHA-512',
  'SHA-1',
]

function HashGenerator() {
  const [input, setInput] = useState('')
  const [algorithm, setAlgorithm] = useState<HashAlgorithm>('SHA-256')
  const [output, setOutput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  const generate = async () => {
    setError('')
    setOutput('')
    setCopied(false)

    if (!input) {
      setError('Please enter text to generate a hash.')
      return
    }

    setLoading(true)

    try {
      const result = await generateHash(input, algorithm)
      setOutput(result)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Hash generation failed.'
      )
    } finally {
      setLoading(false)
    }
  }

  const copyOutput = async () => {
    if (!output) return

    try {
      await navigator.clipboard.writeText(output)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setError('Unable to copy hash. Check clipboard permissions.')
    }
  }

  const clearAll = () => {
    setInput('')
    setOutput('')
    setError('')
    setCopied(false)
  }

  const byteLength = new TextEncoder().encode(input).length

  return (
    <section className="hash-page">
      <div className="hash-header">
        <div>
          <div className="hash-eyebrow">
            <Fingerprint size={15} />
            CRYPTOGRAPHIC TOOLS
          </div>

          <h1>Hash Generator</h1>

          <p>
            Generate cryptographic hashes from text using SHA algorithms.
          </p>
        </div>
      </div>

      <div className="hash-warning">
        <ShieldAlert size={19} />

        <div>
          <strong>Security information</strong>
          <p>
            SHA-1 is cryptographically outdated. Use SHA-256 or stronger
            algorithms for general integrity checks. Do not use these
            algorithms directly for password storage.
          </p>
        </div>
      </div>

      <div className="hash-card">
        <div className="hash-card-header">
          <div>
            <h2>Hash Configuration</h2>
            <p>Select an algorithm and enter your text.</p>
          </div>
        </div>

        <label htmlFor="hash-algorithm">Hash Algorithm</label>

        <select
          id="hash-algorithm"
          value={algorithm}
          onChange={(event) =>
            setAlgorithm(event.target.value as HashAlgorithm)
          }
        >
          {algorithms.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        <div className="hash-input-heading">
          <label htmlFor="hash-input">Input Text</label>

          <span>
            {input.length} characters · {byteLength} bytes
          </span>
        </div>

        <textarea
          id="hash-input"
          value={input}
          onChange={(event) => {
            setInput(event.target.value)
            setOutput('')
            setError('')
          }}
          placeholder="Enter text to generate its hash..."
          rows={7}
        />

        <div className="hash-actions">
          <button
            className="hash-primary"
            onClick={generate}
            disabled={loading}
          >
            <Fingerprint size={17} />
            {loading ? 'Generating...' : 'Generate Hash'}
          </button>

          <button className="hash-secondary" onClick={clearAll}>
            <Trash2 size={16} />
            Clear
          </button>
        </div>

        {error && (
          <div className="hash-error" role="alert">
            {error}
          </div>
        )}

        {output && (
          <div className="hash-result">
            <div className="hash-result-heading">
              <div>
                <h3>Generated Hash</h3>
                <span>{algorithm} · Hexadecimal</span>
              </div>

              <button onClick={copyOutput} className="hash-copy">
                <Copy size={15} />
                {copied ? 'Copied!' : 'Copy'}
              </button>
            </div>

            <div className="hash-output" aria-label="Generated hash">
              {output}
            </div>

            <div className="hash-result-footer">
              Output length: {output.length} hexadecimal characters
            </div>
          </div>
        )}
      </div>

      <div className="hash-info">
        <h3>Algorithm Reference</h3>

        <div className="hash-info-grid">
          <div>
            <strong>SHA-1</strong>
            <span>160-bit · 40 hex characters</span>
          </div>

          <div>
            <strong>SHA-256</strong>
            <span>256-bit · 64 hex characters</span>
          </div>

          <div>
            <strong>SHA-384</strong>
            <span>384-bit · 96 hex characters</span>
          </div>

          <div>
            <strong>SHA-512</strong>
            <span>512-bit · 128 hex characters</span>
          </div>
        </div>
      </div>
    </section>
  )
}

export default HashGenerator
