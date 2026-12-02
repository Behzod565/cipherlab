import { useState } from 'react'
import { encryptAES, decryptAES } from '../algorithms/encryption/aes'
import './Encryption.css'

type Mode = 'encrypt' | 'decrypt'

export default function Encryption() {
  const [mode, setMode] = useState<Mode>('encrypt')
  const [input, setInput] = useState('')
  const [password, setPassword] = useState('')
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  function resetOutput() {
    setOutput('')
    setError('')
    setCopied(false)
  }

  async function processText() {
    setError('')
    setOutput('')
    setCopied(false)

    if (!password) {
      setError('Please enter a password.')
      return
    }

    if (!input.trim() && mode === 'decrypt') {
      setError('Please enter the encrypted data.')
      return
    }

    setLoading(true)

    try {
      const result =
        mode === 'encrypt'
          ? await encryptAES(input, password)
          : await decryptAES(input, password)

      setOutput(result)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'An unexpected error occurred.'
      )
    } finally {
      setLoading(false)
    }
  }

  async function copyOutput() {
    if (!output) return

    try {
      await navigator.clipboard.writeText(output)
      setCopied(true)
    } catch {
      setError('Could not access the clipboard. Please copy the output manually.')
    }
  }

  function clearAll() {
    setInput('')
    setPassword('')
    setOutput('')
    setError('')
    setCopied(false)
  }

  function changeMode(nextMode: Mode) {
    setMode(nextMode)
    resetOutput()
  }

  return (
    <main className="encryption-page">
      <header className="encryption-header">
        <div>
          <div className="encryption-eyebrow">CRYPTOGRAPHY TOOLKIT</div>
          <h1>AES Encryption</h1>
          <p>
            Protect and recover text using authenticated AES-256-GCM
            encryption.
          </p>
        </div>

        <div className="encryption-security">
          <span className="security-dot" />
          AES-256-GCM
        </div>
      </header>

      <section className="encryption-info">
        <div className="encryption-info-icon">🔐</div>
        <div>
          <strong>Modern authenticated encryption</strong>
          <p>
            CipherLab derives an encryption key from your password using
            PBKDF2-SHA-256. A fresh random salt and initialization vector are
            generated for every encryption.
          </p>
        </div>
      </section>

      <div className="encryption-mode-switch">
        <button
          className={mode === 'encrypt' ? 'active' : ''}
          onClick={() => changeMode('encrypt')}
          type="button"
        >
          Encrypt
        </button>

        <button
          className={mode === 'decrypt' ? 'active' : ''}
          onClick={() => changeMode('decrypt')}
          type="button"
        >
          Decrypt
        </button>
      </div>

      <section className="encryption-workspace">
        <div className="encryption-panel">
          <div className="encryption-panel-heading">
            <label htmlFor="encryption-input">
              {mode === 'encrypt' ? 'Plaintext' : 'Encrypted package'}
            </label>

            <span>
              {input.length.toLocaleString()} characters
            </span>
          </div>

          <textarea
            id="encryption-input"
            value={input}
            onChange={(event) => {
              setInput(event.target.value)
              resetOutput()
            }}
            placeholder={
              mode === 'encrypt'
                ? 'Enter the text you want to encrypt...'
                : 'Paste your CipherLab encrypted JSON package...'
            }
            spellCheck={false}
          />

          <div className="encryption-password">
            <label htmlFor="encryption-password">Password</label>

            <div className="password-input-wrapper">
              <input
                id="encryption-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value)
                  resetOutput()
                }}
                placeholder="Enter your encryption password"
                autoComplete="off"
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>

            <small>
              You must use the same password to decrypt this package.
            </small>
          </div>

          <div className="encryption-actions">
            <button
              type="button"
              className="encryption-primary-button"
              onClick={processText}
              disabled={loading}
            >
              {loading
                ? 'Processing...'
                : mode === 'encrypt'
                  ? 'Encrypt text'
                  : 'Decrypt text'}
            </button>

            <button
              type="button"
              className="encryption-clear-button"
              onClick={clearAll}
              disabled={loading}
            >
              Clear
            </button>
          </div>

          {error && (
            <div className="encryption-error" role="alert">
              {error}
            </div>
          )}
        </div>

        <div className="encryption-panel">
          <div className="encryption-panel-heading">
            <label htmlFor="encryption-output">
              {mode === 'encrypt' ? 'Encrypted output' : 'Decrypted output'}
            </label>

            <span>
              {output.length.toLocaleString()} characters
            </span>
          </div>

          <textarea
            id="encryption-output"
            value={output}
            readOnly
            placeholder={
              mode === 'encrypt'
                ? 'Your encrypted package will appear here...'
                : 'Your decrypted text will appear here...'
            }
            spellCheck={false}
          />

          <div className="encryption-output-actions">
            <button
              type="button"
              className="encryption-copy-button"
              onClick={copyOutput}
              disabled={!output}
            >
              {copied ? 'Copied ✓' : 'Copy output'}
            </button>
          </div>

          {output && (
            <div className="encryption-success" role="status">
              {mode === 'encrypt'
                ? 'Encryption completed successfully.'
                : 'Decryption completed successfully.'}
            </div>
          )}
        </div>
      </section>

      <section className="encryption-details">
        <h2>Encryption specifications</h2>

        <div className="encryption-spec-grid">
          <div className="encryption-spec">
            <span>Algorithm</span>
            <strong>AES-256-GCM</strong>
          </div>

          <div className="encryption-spec">
            <span>Key derivation</span>
            <strong>PBKDF2-SHA-256</strong>
          </div>

          <div className="encryption-spec">
            <span>Iterations</span>
            <strong>600,000</strong>
          </div>

          <div className="encryption-spec">
            <span>Authentication tag</span>
            <strong>128 bits</strong>
          </div>

          <div className="encryption-spec">
            <span>Random salt</span>
            <strong>128 bits</strong>
          </div>

          <div className="encryption-spec">
            <span>Initialization vector</span>
            <strong>96 bits</strong>
          </div>
        </div>
      </section>

      <div className="encryption-warning">
        <strong>Important security information</strong>
        <p>
          Your password is not stored in the encrypted package. If you lose
          it, the data cannot be recovered. Anyone with the encrypted package
          and the correct password can decrypt it. This browser-based tool
          does not upload your text to a server, but avoid entering sensitive
          information on an untrusted device or website.
        </p>
      </div>
    </main>
  )
}