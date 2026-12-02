
import { useState } from 'react'
import { Copy, Trash2, LockKeyhole, ShieldCheck } from 'lucide-react'
import { decryptAES } from '../algorithms/encryption/aes'
import './Decryption.css'

function Decryption() {
  const [input, setInput] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [output, setOutput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const [success, setSuccess] = useState(false)

  const handleDecrypt = async () => {
    setError('')
    setOutput('')
    setSuccess(false)
    setCopied(false)

    if (!input.trim()) {
      setError('Please enter an encrypted package.')
      return
    }

    if (!password) {
      setError('Please enter your password.')
      return
    }

    setLoading(true)

    try {
      const result = await decryptAES(input, password)
      setOutput(result)
      setSuccess(true)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Decryption failed. Check your password or encrypted data.'
      )
    } finally {
      setLoading(false)
    }
  }

  const copyOutput = async () => {
    if (!success) return

    try {
      await navigator.clipboard.writeText(output)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setError('Unable to copy output. Check clipboard permissions.')
    }
  }

  const clearAll = () => {
    setInput('')
    setPassword('')
    setOutput('')
    setError('')
    setSuccess(false)
    setCopied(false)
  }

  return (
    <section className="decryption-page">
      <header className="decryption-header">
        <div className="decryption-eyebrow">
          <LockKeyhole size={15} />
          CRYPTOGRAPHIC TOOLS
        </div>

        <h1>Decryption</h1>

        <p>
          Restore your original text using your encrypted package and password.
        </p>
      </header>

      <div className="decryption-warning">
        <ShieldCheck size={19} />

        <div>
          <strong>Privacy-first decryption</strong>
          <p>
            Decryption happens locally in your browser using AES-256-GCM.
            Your password is not stored by CipherLab.
          </p>
        </div>
      </div>

      <div className="decryption-grid">
        <div className="decryption-card">
          <div className="decryption-card-heading">
            <h2>Encrypted package</h2>
            <span>{input.length} characters</span>
          </div>

          <textarea
            value={input}
            onChange={(event) => {
              setInput(event.target.value)
              setOutput('')
              setError('')
              setSuccess(false)
            }}
            placeholder="Paste your CipherLab encrypted JSON package here..."
            rows={9}
          />

          <label htmlFor="decryption-password">Password</label>

          <div className="decryption-password">
            <input
              id="decryption-password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(event) => {
                setPassword(event.target.value)
                setOutput('')
                setError('')
                setSuccess(false)
              }}
              placeholder="Enter your encryption password"
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>

          <p className="decryption-hint">
            Use the same password that was used to encrypt this package.
          </p>

          <div className="decryption-actions">
            <button
              className="decryption-primary"
              onClick={handleDecrypt}
              disabled={loading}
            >
              <LockKeyhole size={16} />
              {loading ? 'Decrypting...' : 'Decrypt package'}
            </button>

            <button className="decryption-secondary" onClick={clearAll}>
              <Trash2 size={16} />
              Clear
            </button>
          </div>

          {error && (
            <div className="decryption-error" role="alert">
              {error}
            </div>
          )}
        </div>

        <div className="decryption-card decryption-output-card">
          <div className="decryption-card-heading">
            <h2>Decrypted output</h2>
            <span>{success ? `${output.length} characters` : 'Waiting'}</span>
          </div>

          <textarea
            value={output}
            readOnly
            placeholder="Your original text will appear here..."
            rows={9}
          />

          <button
            className="decryption-copy"
            onClick={copyOutput}
            disabled={!success}
          >
            <Copy size={16} />
            {copied ? 'Copied!' : 'Copy output'}
          </button>

          {success && (
            <p className="decryption-success">
              Decryption completed successfully.
            </p>
          )}
        </div>
      </div>

      <div className="decryption-info">
        <h3>Decryption specifications</h3>

        <div className="decryption-info-grid">
          <div>
            <span>Algorithm</span>
            <strong>AES-256-GCM</strong>
          </div>

          <div>
            <span>Key derivation</span>
            <strong>PBKDF2-SHA-256</strong>
          </div>

          <div>
            <span>Iterations</span>
            <strong>600,000</strong>
          </div>

          <div>
            <span>Authentication tag</span>
            <strong>128 bits</strong>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Decryption
