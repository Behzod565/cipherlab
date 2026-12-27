import { useRef, useState } from "react";
import { FileLock2, Upload, Download, ShieldCheck, RefreshCw } from "lucide-react";
import {
  decryptFile,
  downloadBlob,
  encryptFile,
  type EncryptedFilePackage,
} from "./fileCrypto";

type Mode = "encrypt" | "decrypt";

export default function FileEncryptionLab() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<Mode>("encrypt");
  const [file, setFile] = useState<File | null>(null);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [, setEncrypted] = useState<EncryptedFilePackage | null>(null);
  const [packageFile, setPackageFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState("");

  function reset() {
    setFile(null);
    setPackageFile(null);
    setEncrypted(null);
    setPassword("");
    setError("");
    setSuccess("");
    if (inputRef.current) inputRef.current.value = "";
  }

  async function processFile() {
    setError("");
    setSuccess("");
    setEncrypted(null);

    if (!password) {
      setError("Enter a password first.");
      return;
    }

    setBusy(true);

    try {
      if (mode === "encrypt") {
        if (!file) throw new Error("Choose a file to encrypt.");

        const result = await encryptFile(file, password);
        setEncrypted(result);

        const json = new Blob(
          [JSON.stringify(result)],
          { type: "application/json" }
        );

        downloadBlob(json, `${file.name}.cipherlab.json`);
        setSuccess("File encrypted successfully. Your encrypted package was downloaded.");
      } else {
        if (!packageFile) {
          throw new Error("Choose an encrypted package.");
        }

        const text = await packageFile.text();
        const parsed: unknown = JSON.parse(text);

        if (!parsed || typeof parsed !== "object") {
          throw new Error("Invalid encrypted package.");
        }

        const result = await decryptFile(
          parsed as EncryptedFilePackage,
          password
        );

        const metadata = parsed as EncryptedFilePackage;

        downloadBlob(result, metadata.filename);
        setSuccess("File authenticated and decrypted successfully.");
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "File operation failed."
      );
    } finally {
      setBusy(false);
    }
  }

  const selectedFile = mode === "encrypt" ? file : packageFile;

  return (
    <section className="file-lab">
      <header className="file-lab-header">
        <div>
          <span className="file-lab-eyebrow">LOCAL CRYPTOGRAPHY</span>
          <h1>File Encryption Lab</h1>
          <p>Protect files with authenticated AES-256-GCM encryption.</p>
        </div>
        <div className="file-lab-security">
          <ShieldCheck size={19} />
          Browser-only processing
        </div>
      </header>

      <div className="file-lab-notice">
        <ShieldCheck size={22} />
        <div>
          <strong>Your files stay on your device</strong>
          <p>
            Encryption and decryption use the browser's Web Crypto API.
            No file upload or remote encryption service is involved.
          </p>
        </div>
      </div>

      <div className="file-lab-tabs">
        <button
          className={mode === "encrypt" ? "active" : ""}
          onClick={() => {
            reset();
            setMode("encrypt");
          }}
        >
          <FileLock2 size={17} /> Encrypt file
        </button>
        <button
          className={mode === "decrypt" ? "active" : ""}
          onClick={() => {
            reset();
            setMode("decrypt");
          }}
        >
          <RefreshCw size={17} /> Decrypt file
        </button>
      </div>

      <div className="file-lab-card">
        <label className="file-lab-label">
          {mode === "encrypt" ? "Select original file" : "Select encrypted package"}
        </label>

        <button
          className="file-dropzone"
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={busy}
        >
          <Upload size={29} />
          <strong>
            {selectedFile?.name || "Choose a file"}
          </strong>
          <span>
            {selectedFile
              ? `${(selectedFile.size / 1024).toFixed(2)} KB`
              : "Click to browse your device"}
          </span>
        </button>

        <input
          ref={inputRef}
          type="file"
          hidden
          accept={mode === "decrypt" ? ".json,application/json" : undefined}
          onChange={(event) => {
            const selected = event.target.files?.[0] || null;
            setError("");
            setSuccess("");

            if (mode === "encrypt") {
              setFile(selected);
            } else {
              setPackageFile(selected);
            }
          }}
        />

        <label className="file-lab-label" htmlFor="file-lab-password">
          Encryption password
        </label>

        <div className="file-lab-password">
          <input
            id="file-lab-password"
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Enter your password"
            autoComplete="off"
          />
          <button
            type="button"
            onClick={() => setShowPassword(value => !value)}
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>

        <div className="file-lab-actions">
          <button
            className="file-lab-primary"
            onClick={processFile}
            disabled={busy}
          >
            {busy
              ? "Processing..."
              : mode === "encrypt"
                ? "Encrypt and download"
                : "Decrypt and download"}
            <Download size={17} />
          </button>

          <button className="file-lab-reset" onClick={reset} disabled={busy}>
            Clear
          </button>
        </div>

        {error && <div className="file-lab-error" role="alert">{error}</div>}
        {success && <div className="file-lab-success" role="status">{success}</div>}
      </div>

      <div className="file-lab-specs">
        <h2>Cryptographic specifications</h2>
        <div><span>Encryption</span><strong>AES-256-GCM</strong></div>
        <div><span>Key derivation</span><strong>PBKDF2-SHA-256</strong></div>
        <div><span>Iterations</span><strong>600,000</strong></div>
        <div><span>Salt</span><strong>128 bits</strong></div>
        <div><span>Initialization vector</span><strong>96 bits</strong></div>
        <div><span>Authentication tag</span><strong>128 bits</strong></div>
      </div>
    </section>
  );
}
