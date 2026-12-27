import { useState } from 'react'
import {
  analyzePassword,
  inspectHash,
  detectEncoding,
  calculateFileHash,
  analyzeRandomness,
} from './analysisEngine'

type Tool = 'password' | 'hash' | 'encoding' | 'file' | 'randomness'

const tools: { id: Tool; label: string; description: string }[] = [
  { id: 'password', label: 'Password Analyzer', description: 'Estimate character-space entropy.' },
  { id: 'hash', label: 'Hash Inspector', description: 'Explore possible hash formats.' },
  { id: 'encoding', label: 'Encoding Detector', description: 'Identify common text encodings.' },
  { id: 'file', label: 'File Integrity', description: 'Calculate a file SHA-256 digest.' },
  { id: 'randomness', label: 'Randomness Analyzer', description: 'Inspect byte distribution and entropy.' },
]

const MAX_FILE_SIZE = 100 * 1024 * 1024

export default function AnalysisLab() {
  const [activeTool, setActiveTool] = useState<Tool>('password')
  const [password, setPassword] = useState('')
  const [hashInput, setHashInput] = useState('')
  const [encodingInput, setEncodingInput] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [fileHash, setFileHash] = useState('')
  const [fileError, setFileError] = useState('')
  const [copyStatus, setCopyStatus] = useState('')
  const [randomInput, setRandomInput] = useState('')
  const [randomResult, setRandomResult] = useState<ReturnType<typeof analyzeRandomness> | null>(null)
  const [randomError, setRandomError] = useState(false)

  const passwordResult = analyzePassword(password)
  const hashResult = inspectHash(hashInput)
  const encodingResult = detectEncoding(encodingInput)

  async function handleFileHash() {
    setFileHash('')
    setFileError('')
    setCopyStatus('')

    if (!file) {
      setFileError('Select a file first.')
      return
    }

    try {
      setFileHash(await calculateFileHash(file))
    } catch (error) {
      setFileError(error instanceof Error ? error.message : 'Could not calculate the file hash.')
    }
  }

  function handleRandomness() {
    const normalized = randomInput.replace(/\s+/g, '')
    if (!normalized || !/^(?:[0-9a-fA-F]{2})+$/.test(normalized)) {
      setRandomResult(null)
      setRandomError(true)
      return
    }

    setRandomError(false)
    const bytes = new Uint8Array(
      normalized.match(/.{2}/g)!.map((byte) => Number.parseInt(byte, 16)),
    )
    setRandomResult(analyzeRandomness(bytes))
  }

  async function handleCopyHash() {
    try {
      await navigator.clipboard.writeText(fileHash)
      setCopyStatus('Copied!')
    } catch {
      setCopyStatus('Copy failed')
    }
  }

  function downloadHash() {
    if (!fileHash) return
    const blob = new Blob([`${fileHash}  ${file?.name ?? 'file'}\n`], {
      type: 'text/plain',
    })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `${file?.name ?? 'file'}.sha256`
    anchor.click()
    URL.revokeObjectURL(url)
  }

  return (
    <section className="analysis-lab">
      <header className="analysis-header">
        <div>
          <span className="eyebrow">CIPHERLAB WORKSPACE</span>
          <h2>Cryptographic Analysis Lab</h2>
          <p>Inspect data properties with practical, educational analysis tools.</p>
        </div>
      </header>

      <nav className="analysis-tabs" aria-label="Analysis tools">
        {tools.map((tool) => (
          <button
            key={tool.id}
            type="button"
            className={activeTool === tool.id ? 'active' : ''}
            onClick={() => setActiveTool(tool.id)}
          >
            {tool.label}
          </button>
        ))}
      </nav>

      <div className="analysis-workspace">
        <div className="analysis-tool-heading">
          <h3>{tools.find((tool) => tool.id === activeTool)?.label}</h3>
          <p>{tools.find((tool) => tool.id === activeTool)?.description}</p>
        </div>

        {activeTool === 'password' && (
          <div className="analysis-section">
            <label htmlFor="analysis-password">Password sample</label>
            <input
              id="analysis-password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter a sample password"
              autoComplete="off"
            />
            <div className="analysis-results-grid">
              <div className="analysis-result-card">
                <span>Length</span>
                <strong>{passwordResult.length}</strong>
              </div>
              <div className="analysis-result-card">
                <span>Character pool</span>
                <strong>{passwordResult.poolSize}</strong>
              </div>
              <div className="analysis-result-card">
                <span>Estimated entropy</span>
                <strong>{passwordResult.entropyBits.toFixed(2)} bits</strong>
              </div>
            </div>
            <p className="analysis-note">
              This is a theoretical estimate assuming uniformly random character
              selection. It does not measure real-world password strength or
              account for predictable patterns. Avoid entering a real password.
            </p>
            <p className="analysis-groups">
              Character groups: {passwordResult.characterGroups.join(', ') || 'None'}
            </p>
          </div>
        )}

        {activeTool === 'hash' && (
          <div className="analysis-section">
            <label htmlFor="analysis-hash">Hash sample</label>
            <textarea
              id="analysis-hash"
              value={hashInput}
              onChange={(event) => setHashInput(event.target.value)}
              placeholder="Paste a hexadecimal hash"
              rows={4}
            />
            <div className="analysis-results-grid">
              <div className="analysis-result-card">
                <span>Hexadecimal length</span>
                <strong>{!hashInput.trim() ? 'Waiting for input' : hashResult.hexLength ?? 'Invalid'}</strong>
              </div>
              <div className="analysis-result-card">
                <span>Possible formats</span>
                <strong>{hashInput.trim() ? hashResult.possibleFormats.length : '—'}</strong>
              </div>
            </div>
            <p className="analysis-groups">
              {!hashInput.trim()
                ? 'Enter a hexadecimal value to inspect.'
                : hashResult.possibleFormats.length
                  ? hashResult.possibleFormats.join(' / ')
                  : 'No matching common format found.'}
            </p>
            <p className="analysis-note">
              Format identification is based only on length and hexadecimal
              characters. It cannot determine the actual algorithm or prove
              that a value is a hash.
            </p>
          </div>
        )}

        {activeTool === 'encoding' && (
          <div className="analysis-section">
            <label htmlFor="analysis-encoding">Text sample</label>
            <textarea
              id="analysis-encoding"
              value={encodingInput}
              onChange={(event) => setEncodingInput(event.target.value)}
              placeholder="Paste text to inspect"
              rows={4}
            />
            <div className="analysis-results-grid">
              <div className="analysis-result-card">
                <span>Detection results</span>
                <strong>{encodingInput.trim() ? encodingResult.length : '—'}</strong>
              </div>
            </div>
            <p className="analysis-groups">
              {!encodingInput.trim()
                ? 'Enter a sample to detect its encoding.'
                : encodingResult.length
                  ? encodingResult.join(' / ')
                  : 'No common encoding detected.'}
            </p>
            <p className="analysis-note">
              Detection is heuristic. Some strings can match multiple encoding
              formats, and a match does not guarantee the original encoding.
            </p>
          </div>
        )}

        {activeTool === 'file' && (
          <div className="analysis-section">
            <label htmlFor="analysis-file">Choose a file</label>
            <input
              id="analysis-file"
              type="file"
              onChange={(event) => {
                const selected = event.target.files?.[0] ?? null
                setFileHash('')
                setFileError('')
                setCopyStatus('')

                if (selected && selected.size > MAX_FILE_SIZE) {
                  setFile(null)
                  setFileError('File exceeds the 100 MiB limit. Choose a smaller file.')
                  event.target.value = ''
                  return
                }

                setFile(selected)
              }}
            />
            <p className="analysis-note">Maximum file size: 100 MiB.</p>
            {file && (
              <div className="analysis-groups">
                <span>Selected: {file.name} ({(file.size / (1024 * 1024)).toFixed(2)} MiB)</span>
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => {
                    setFile(null)
                    setFileHash('')
                    setFileError('')
                    setCopyStatus('')
                    const input = document.getElementById('analysis-file') as HTMLInputElement | null
                    if (input) input.value = ''
                  }}
                >
                  Clear file
                </button>
              </div>
            )}
            <button type="button" className="primary-button" onClick={handleFileHash}>
              Calculate SHA-256
            </button>
            {fileError && <p className="analysis-error" role="alert">{fileError}</p>}
            {fileHash && (
              <div className="analysis-hash-output">
                <span>SHA-256 digest</span>
                <code>{fileHash}</code>
                <button type="button" className="secondary-button" onClick={handleCopyHash}>
                  {copyStatus || "Copy SHA-256"}
                </button>
                <button type="button" className="secondary-button" onClick={downloadHash}>
                  Download checksum
                </button>
              </div>
            )}
            <p className="analysis-note">
              The file is processed locally in your browser using the Web Crypto
              API. A matching digest can help verify file integrity.
            </p>
          </div>
        )}

        {activeTool === 'randomness' && (
          <div className="analysis-section">
            <label htmlFor="analysis-random">Hexadecimal byte sample</label>
            <textarea
              id="analysis-random"
              value={randomInput}
              onChange={(event) => {
                setRandomInput(event.target.value)
                setRandomResult(null)
                setRandomError(false)
              }}
              placeholder="Example: 00 01 02 03 04 05"
              rows={4}
            />
            <button type="button" className="primary-button" onClick={handleRandomness}>
              Analyze bytes
            </button>
            {randomError && (
              <p className="analysis-error" role="alert">
                Enter valid hexadecimal bytes in pairs, separated by optional spaces.
              </p>
            )}
            {randomResult && (
              <>
                <div className="analysis-results-grid">
                  <div className="analysis-result-card">
                    <span>Byte count</span>
                    <strong>{randomResult.byteCount}</strong>
                  </div>
                  <div className="analysis-result-card">
                    <span>Sample entropy</span>
                    <strong>{randomResult.entropyBits.toFixed(3)} bits</strong>
                  </div>
                </div>
                <div className="analysis-frequency">
                  <h4>Byte frequency distribution</h4>
                  <div className="analysis-frequency-grid">
                    {randomResult.frequencies.map((count, index) => (
                      <div
                        key={index}
                        className="analysis-frequency-cell"
                        title={`0x${index.toString(16).padStart(2, '0')}: ${count}`}
                      >
                        <span>{index.toString(16).padStart(2, '0')}</span>
                        <strong>{count}</strong>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
            <p className="analysis-note">
              Shannon entropy describes this sample's observed byte distribution.
              It is not a certification of cryptographic randomness or security.
            </p>
          </div>
        )}
      </div>
    </section>
  )
}
