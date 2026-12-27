import { describe, it, expect } from "vitest";
import {
  generateAESKey,
  encryptAES,
  decryptAES,
  hashSHA256,
  generateRandomHex,
} from "../cryptoEngine";

describe("CipherLab Cryptographic Engine", () => {
  it("generates an AES-256 key", async () => {
    const key = await generateAESKey();
    expect(key.algorithm.name).toBe("AES-GCM");
    expect((key.algorithm as AesKeyAlgorithm).length).toBe(256);
  });

  it("encrypts and decrypts text correctly", async () => {
    const key = await generateAESKey();
    const message = "CipherLab cryptographic verification";

    const encrypted = await encryptAES(message, key);
    const decrypted = await decryptAES(encrypted, key);

    expect(decrypted).toBe(message);
    expect(encrypted.ciphertext).not.toBe(message);
  });

  it("generates a unique IV for separate encryptions", async () => {
    const key = await generateAESKey();

    const first = await encryptAES("test", key);
    const second = await encryptAES("test", key);

    expect(first.iv).not.toBe(second.iv);
  });

  it("rejects modified ciphertext", async () => {
    const key = await generateAESKey();
    const encrypted = await encryptAES("protected message", key);

    const tampered = {
      ...encrypted,
      ciphertext: encrypted.ciphertext.slice(0, -4) + "AAAA",
    };

    await expect(decryptAES(tampered, key)).rejects.toThrow();
  });

  it("calculates the correct SHA-256 digest", async () => {
    const result = await hashSHA256("abc");

    expect(result).toBe(
      "ba7816bf8f01cfea414140de5dae2223" +
      "b00361a396177a9cb410ff61f20015ad"
    );
  });

  it("generates valid hexadecimal random values", () => {
    const result = generateRandomHex(32);

    expect(result).toMatch(/^[0-9a-f]{64}$/);
  });

  it("rejects invalid random lengths", () => {
    expect(() => generateRandomHex(0)).toThrow();
    expect(() => generateRandomHex(-1)).toThrow();
  });
});
