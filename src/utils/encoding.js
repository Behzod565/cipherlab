export function toBase64(value) {
  const bytes = new TextEncoder().encode(value);
  let binary = "";

  bytes.forEach(byte => {
    binary += String.fromCharCode(byte);
  });

  return btoa(binary);
}

export function fromBase64(value) {
  const binary = atob(value);
  const bytes = Uint8Array.from(binary, char => char.charCodeAt(0));

  return new TextDecoder().decode(bytes);
}

export function toHex(value) {
  return Array.from(new TextEncoder().encode(value))
    .map(byte => byte.toString(16).padStart(2, "0"))
    .join("");
}

export function fromHex(value) {
  if (!/^(?:[0-9a-fA-F]{2})*$/.test(value)) {
    throw new Error("Invalid hexadecimal input.");
  }

  const bytes = new Uint8Array(
    value.match(/.{2}/g)?.map(byte => parseInt(byte, 16)) ?? []
  );

  return new TextDecoder().decode(bytes);
}
