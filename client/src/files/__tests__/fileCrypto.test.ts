import { describe, it, expect } from "vitest";
import { encryptFile, decryptFile } from "../fileCrypto";

describe("File encryption", () => {
  it("encrypts and decrypts a file without changing its contents", async () => {
    const original = new File(
      ["CipherLab secure file test"],
      "sample.txt",
      { type: "text/plain" }
    );

    const encrypted = await encryptFile(original, "StrongTestPassword123!");
    const decrypted = await decryptFile(encrypted, "StrongTestPassword123!");

    expect(await decrypted.text()).toBe("CipherLab secure file test");
    expect(decrypted.type).toBe("text/plain");
  });

  it("preserves the original filename and file size", async () => {
    const original = new File(["test data"], "document.txt");
    const encrypted = await encryptFile(original, "password123");

    expect(encrypted.filename).toBe("document.txt");
    expect(encrypted.originalSize).toBe(original.size);
    expect(encrypted.algorithm).toBe("AES-256-GCM");
  });

  it("rejects an incorrect password", async () => {
    const original = new File(["secret"], "secret.txt");
    const encrypted = await encryptFile(original, "correct-password");

    await expect(
      decryptFile(encrypted, "incorrect-password")
    ).rejects.toThrow(/Decryption failed/);
  });

  it("rejects modified ciphertext", async () => {
    const original = new File(["integrity test"], "test.txt");
    const encrypted = await encryptFile(original, "password123");

    const corrupted = {
      ...encrypted,
      ciphertext: btoa("corrupted ciphertext"),
    };

    await expect(
      decryptFile(corrupted, "password123")
    ).rejects.toThrow();
  });

  it("rejects unsupported package versions", async () => {
    const original = new File(["version test"], "test.txt");
    const encrypted = await encryptFile(original, "password123");

    const invalid = {
      ...encrypted,
      version: 99 as 1,
    };

    await expect(
      decryptFile(invalid, "password123")
    ).rejects.toThrow(/Unsupported/);
  });

  it("rejects empty passwords", async () => {
    const original = new File(["test"], "test.txt");

    await expect(encryptFile(original, "")).rejects.toThrow(
      /password is required/i
    );
  });
});

describe("File encryption security extensions", () => {
  it("rejects modified filename metadata", async () => {
    const file = new File(["secret"], "original.txt");
    const encrypted = await encryptFile(file, "password123");

    await expect(
      decryptFile(
        { ...encrypted, filename: "modified.txt" },
        "password123"
      )
    ).rejects.toThrow(/Decryption failed/);
  });

  it("rejects modified MIME metadata", async () => {
    const file = new File(
      ["secret"],
      "original.txt",
      { type: "text/plain" }
    );

    const encrypted = await encryptFile(file, "password123");

    await expect(
      decryptFile(
        { ...encrypted, mimeType: "application/pdf" },
        "password123"
      )
    ).rejects.toThrow(/Decryption failed/);
  });

  it("supports empty files", async () => {
    const file = new File([], "empty.txt");
    const encrypted = await encryptFile(file, "password123");
    const decrypted = await decryptFile(encrypted, "password123");

    expect(decrypted.size).toBe(0);
  });

  it("rejects malformed Base64 data", async () => {
    const file = new File(["secret"], "test.txt");
    const encrypted = await encryptFile(file, "password123");

    await expect(
      decryptFile(
        { ...encrypted, salt: "not-valid-base64!" },
        "password123"
      )
    ).rejects.toThrow();
  });
});

describe("File encryption security extensions", () => {
  it("rejects modified filename metadata", async () => {
    const file = new File(["secret"], "original.txt");
    const encrypted = await encryptFile(file, "password123");

    await expect(
      decryptFile(
        { ...encrypted, filename: "modified.txt" },
        "password123"
      )
    ).rejects.toThrow(/Decryption failed/);
  });

  it("rejects modified MIME metadata", async () => {
    const file = new File(
      ["secret"],
      "original.txt",
      { type: "text/plain" }
    );

    const encrypted = await encryptFile(file, "password123");

    await expect(
      decryptFile(
        { ...encrypted, mimeType: "application/pdf" },
        "password123"
      )
    ).rejects.toThrow(/Decryption failed/);
  });

  it("supports empty files", async () => {
    const file = new File([], "empty.txt");
    const encrypted = await encryptFile(file, "password123");
    const decrypted = await decryptFile(encrypted, "password123");

    expect(decrypted.size).toBe(0);
  });

  it("rejects malformed Base64 data", async () => {
    const file = new File(["secret"], "test.txt");
    const encrypted = await encryptFile(file, "password123");

    await expect(
      decryptFile(
        { ...encrypted, salt: "not-valid-base64!" },
        "password123"
      )
    ).rejects.toThrow();
  });
});
