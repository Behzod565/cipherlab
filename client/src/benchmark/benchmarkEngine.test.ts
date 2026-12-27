import { afterEach, describe, expect, it, vi } from "vitest";
import {
  benchmark,
  exportBenchmarkJSON,
  compareBenchmarks
} from "./benchmarkEngine";

describe("CipherLab Benchmark Engine", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });
  it("measures an operation", async () => {
    const result = await benchmark("simple-operation", () => {}, {
      iterations: 10,
      warmupIterations: 2
    });

    expect(result.iterations).toBe(10);
    expect(result.samples).toHaveLength(10);
    expect(result.averageMs).toBeGreaterThanOrEqual(0);
  });

  it("calculates percentile statistics", async () => {
    const result = await benchmark("statistics", () => {}, {
      iterations: 20,
      warmupIterations: 0
    });

    expect(result.medianMs).toBeGreaterThanOrEqual(0);
    expect(result.p95Ms).toBeGreaterThanOrEqual(0);
    expect(result.minMs).toBeLessThanOrEqual(result.maxMs);
  });

  it("calculates exact statistics from controlled timings", async () => {
    const times = [0, 1, 10, 12, 20, 23];

    vi.spyOn(performance, "now").mockImplementation(
      () => times.shift() ?? 23
    );

    const result = await benchmark("controlled-timings", () => {}, {
      iterations: 3,
      warmupIterations: 0
    });

    expect(result.samples).toEqual([1, 2, 3]);
    expect(result.averageMs).toBe(2);
    expect(result.medianMs).toBe(2);
    expect(result.minMs).toBe(1);
    expect(result.maxMs).toBe(3);
    expect(result.p95Ms).toBe(3);
    expect(result.operationsPerSecond).toBe(500);
  });

  it("rejects iteration counts above the maximum", async () => {
    await expect(
      benchmark("too-many", () => {}, {
        iterations: 100001
      })
    ).rejects.toThrow();
  });

  it("detects cancellation during an operation", async () => {
    const controller = new AbortController();

    await expect(
      benchmark(
        "cancel-during-operation",
        () => controller.abort(),
        {
          iterations: 5,
          warmupIterations: 0,
          signal: controller.signal
        }
      )
    ).rejects.toThrow();
  });

  it("calculates the median correctly for even sample counts", async () => {
    const times = [0, 1, 11, 21, 34, 37, 57, 77];

    vi.spyOn(performance, "now").mockImplementation(
      () => times.shift() ?? 77
    );

    const result = await benchmark("even-median", () => {}, {
      iterations: 4,
      warmupIterations: 0
    });

    expect(result.samples).toEqual([1, 10, 3, 20]);
    expect(result.medianMs).toBe(6.5);
  });

  it("rejects invalid iteration counts", async () => {
    await expect(
      benchmark("invalid", () => {}, { iterations: 0 })
    ).rejects.toThrow();
  });

  it("does not await synchronous operations", async () => {
    let microtaskCompleted = false;
    const nowSpy = vi.spyOn(performance, "now");

    const pending = benchmark(
      "sync-operation",
      () => {
        queueMicrotask(() => {
          microtaskCompleted = true;
        });
      },
      { iterations: 1, warmupIterations: 0 }
    );

    expect(nowSpy).toHaveBeenCalledTimes(2);
    expect(microtaskCompleted).toBe(false);

    const result = await pending;

    expect(result.samples).toHaveLength(1);
    expect(microtaskCompleted).toBe(true);
  });

  it("supports asynchronous operations", async () => {
    let calls = 0;

    const result = await benchmark(
      "async-operation",
      async () => {
        await Promise.resolve();
        calls++;
      },
      { iterations: 5, warmupIterations: 2 }
    );

    expect(calls).toBe(7);
    expect(result.samples).toHaveLength(5);
  });

  it("calculates throughput from measured latency", async () => {
    const result = await benchmark("throughput", () => {}, {
      iterations: 10,
      warmupIterations: 0
    });

    expect(result.operationsPerSecond).toBeCloseTo(
      1000 / result.averageMs,
      5
    );
  });

  it("rejects invalid warmup counts", async () => {
    await expect(
      benchmark("invalid-warmup", () => {}, {
        iterations: 2,
        warmupIterations: -1
      })
    ).rejects.toThrow();
  });

  it("supports large iteration counts", async () => {
    const result = await benchmark("large-run", () => {}, {
      iterations: 10000,
      warmupIterations: 0
    });

    expect(result.samples).toHaveLength(10000);
    expect(Number.isFinite(result.minMs)).toBe(true);
    expect(Number.isFinite(result.maxMs)).toBe(true);
  });

  it("throws when an operation is aborted", async () => {
    const controller = new AbortController();
    controller.abort();

    await expect(
      benchmark("cancelled", () => {}, {
        iterations: 5,
        signal: controller.signal
      })
    ).rejects.toThrow();
  });

  it("exports benchmark results as JSON", async () => {
    const result = await benchmark("export-test", () => {}, {
      iterations: 2,
      warmupIterations: 0
    });

    const exported = JSON.parse(exportBenchmarkJSON([result]));

    expect(exported.application).toBe("CipherLab");
    expect(exported.results).toHaveLength(1);
  });

  it("compares benchmark results", async () => {
    const first = await benchmark("A", () => {}, {
      iterations: 2,
      warmupIterations: 0
    });

    const second = await benchmark("B", () => {}, {
      iterations: 2,
      warmupIterations: 0
    });

    const comparison = compareBenchmarks(first, second);

    expect(comparison.faster).toBeTruthy();
    expect(comparison.speedRatio).toBeGreaterThanOrEqual(1);
  });
});
