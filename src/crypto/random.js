export function generateRandomBytes(length = 32) {
  if (!Number.isInteger(length) || length < 1 || length > 65536) {
    throw new RangeError("Length must be between 1 and 65536.");
  }

  return crypto.getRandomValues(new Uint8Array(length));
}

export function generateRandomHex(length = 32) {
  return Array.from(generateRandomBytes(length))
    .map(byte => byte.toString(16).padStart(2, "0"))
    .join("");
}

export function generateRandomUUID() {
  return crypto.randomUUID();
}
