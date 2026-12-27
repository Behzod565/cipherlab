const encoder = new TextEncoder();
const decoder = new TextDecoder();

export interface EncryptedPayload {
  algorithm: "AES-GCM";
  iv: string;
  ciphertext: string;
}

function toBase64(bytes: Uint8Array): string {
  let binary = "";
  bytes.forEach(byte => binary += String.fromCharCode(byte));
  return btoa(binary);
}

function fromBase64(value: string): Uint8Array {
  return Uint8Array.from(atob(value), char => char.charCodeAt(0));
}

export async function generateAESKey(): Promise<CryptoKey> {
  return crypto.subtle.generateKey(
    { name: "AES-GCM", length: 256 },
    true,
    ["encrypt", "decrypt"]
  );
}

export async function encryptAES(
  plaintext: string,
  key: CryptoKey
): Promise<EncryptedPayload> {
  const iv = crypto.getRandomValues(new Uint8Array(12));

  const ciphertext = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    encoder.encode(plaintext)
  );

  return {
    algorithm: "AES-GCM",
    iv: toBase64(iv),
    ciphertext: toBase64(new Uint8Array(ciphertext))
  };
}

export async function decryptAES(
  payload: EncryptedPayload,
  key: CryptoKey
): Promise<string> {
  if (payload.algorithm !== "AES-GCM") {
    throw new Error("Unsupported encryption algorithm");
  }

  const plaintext = await crypto.subtle.decrypt(
    {
      name: "AES-GCM",
      iv: new Uint8Array(fromBase64(payload.iv)).buffer
    },
    key,
    new Uint8Array(new Uint8Array(new Uint8Array(fromBase64(payload.ciphertext)).buffer).buffer).buffer
  );

  return decoder.decode(plaintext);
}

export async function hashSHA256(
  message: string
): Promise<string> {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    encoder.encode(message)
  );

  return Array.from(new Uint8Array(digest))
    .map(byte => byte.toString(16).padStart(2, "0"))
    .join("");
}

export function generateRandomHex(length = 32): string {
  if (!Number.isInteger(length) || length < 1 || length > 65536) {
    throw new RangeError("Invalid byte length");
  }

  return Array.from(crypto.getRandomValues(new Uint8Array(length)))
    .map(byte => byte.toString(16).padStart(2, "0"))
    .join("");
}
