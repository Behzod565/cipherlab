import { describe, expect, it } from "vitest";
import {
  getAlgorithms,
  getAlgorithmById,
  searchAlgorithms,
  getAlgorithmsByCategory,
} from "./algorithmRegistry";

describe("CipherLab algorithm registry", () => {
  it("loads the algorithm registry", () => {
    expect(getAlgorithms().length).toBeGreaterThanOrEqual(7);
  });

  it("finds algorithms by ID", () => {
    expect(getAlgorithmById("aes-256-gcm").name).toBe("AES-256-GCM");
  });

  it("returns null for unknown algorithms", () => {
    expect(getAlgorithmById("unknown")).toBeNull();
  });

  it("searches algorithm names", () => {
    expect(searchAlgorithms("chacha20")).toHaveLength(1);
  });

  it("searches algorithm descriptions", () => {
    expect(searchAlgorithms("collision").length).toBeGreaterThan(0);
  });

  it("filters by category", () => {
    expect(getAlgorithmsByCategory("Hashing").length).toBe(2);
  });

  it("returns all algorithms for an empty query", () => {
    expect(searchAlgorithms("")).toHaveLength(getAlgorithms().length);
  });
});
