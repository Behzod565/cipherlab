const ITERATIONS = 600_000;
const encoder = new TextEncoder();

export interface EncryptedFilePackage {
  version: 1;
  algorithm: "AES-256-GCM";
  kdf: "PBKDF2-SHA-256";
  iterations: number;
  filename: string;
  mimeType: string;
  originalSize: number;
  salt: string;
  iv: string;
  ciphertext: string;
}

function toBase64(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(binary);
}

function fromBase64(value: string): Uint8Array {
  if (
    typeof value !== "string" ||
    !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(value)
  ) {
    throw new Error("Invalid encrypted package encoding.");
  }

  return Uint8Array.from(atob(value), c => c.charCodeAt(0));
}

function metadataAAD(
  metadata: Pick<
    EncryptedFilePackage,
    "version" | "algorithm" | "kdf" | "iterations" |
    "filename" | "mimeType" | "originalSize"
  >
): ArrayBuffer {
  return encoder.encode(JSON.stringify([
    metadata.version,
    metadata.algorithm,
    metadata.kdf,
    metadata.iterations,
    metadata.filename,
    metadata.mimeType,
    metadata.originalSize,
  ])).buffer as ArrayBuffer;
}

async function deriveKey(
  password: string,
  salt: Uint8Array
): Promise<CryptoKey> {
  const material = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    "PBKDF2",
    false,
    ["deriveKey"]
  );

  return crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: salt.buffer as ArrayBuffer,
      iterations: ITERATIONS,
      hash: "SHA-256",
    },
    material,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

export async function encryptFile(
  file: File,
  password: string
): Promise<EncryptedFilePackage> {
  if (!password) throw new Error("A password is required.");

  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(password, salt);

  const metadata = {
    version: 1 as const,
    algorithm: "AES-256-GCM" as const,
    kdf: "PBKDF2-SHA-256" as const,
    iterations: ITERATIONS,
    filename: file.name,
    mimeType: file.type || "application/octet-stream",
    originalSize: file.size,
  };

  const ciphertext = await crypto.subtle.encrypt(
    {
      name: "AES-GCM",
      iv: iv.buffer as ArrayBuffer,
      additionalData: metadataAAD(metadata),
      tagLength: 128,
    },
    key,
    await file.arrayBuffer()
  );

  return {
    ...metadata,
    salt: toBase64(salt),
    iv: toBase64(iv),
    ciphertext: toBase64(new Uint8Array(ciphertext)),
  };
}

export async function decryptFile(
  encrypted: EncryptedFilePackage,
  password: string
): Promise<Blob> {
  if (!password) throw new Error("A password is required.");

  if (
    !encrypted ||
    encrypted.version !== 1 ||
    encrypted.algorithm !== "AES-256-GCM" ||
    encrypted.kdf !== "PBKDF2-SHA-256" ||
    encrypted.iterations !== ITERATIONS
  ) {
    throw new Error("Unsupported or invalid encrypted file package.");
  }

  if (
    typeof encrypted.filename !== "string" ||
    encrypted.filename.length === 0 ||
    encrypted.filename.length > 255 ||
    typeof encrypted.mimeType !== "string" ||
    encrypted.mimeType.length > 255 ||
    !Number.isSafeInteger(encrypted.originalSize) ||
    encrypted.originalSize < 0
  ) {
    throw new Error("Invalid file metadata.");
  }

  const salt = fromBase64(encrypted.salt);
  const iv = fromBase64(encrypted.iv);
  const ciphertext = fromBase64(encrypted.ciphertext);

  if (
    salt.length !== 16 ||
    iv.length !== 12 ||
    ciphertext.length < 16 ||
    ciphertext.length > encrypted.originalSize + 16
  ) {
    throw new Error("Invalid encrypted file data.");
  }

  const key = await deriveKey(password, salt);

  try {
    const plaintext = await crypto.subtle.decrypt(
      {
        name: "AES-GCM",
        iv: iv.buffer as ArrayBuffer,
        additionalData: metadataAAD(encrypted),
        tagLength: 128,
      },
      key,
      ciphertext.buffer as ArrayBuffer
    );

    if (plaintext.byteLength !== encrypted.originalSize) {
      throw new Error("File size verification failed.");
    }

    return new Blob([plaintext], { type: encrypted.mimeType });
  } catch {
    throw new Error(
      "Decryption failed. Check your password or encrypted package integrity."
    );
  }
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");

  anchor.href = url;
  anchor.download = filename;
  anchor.click();

  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
