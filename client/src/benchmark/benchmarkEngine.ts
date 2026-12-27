export interface BenchmarkResult {
  name: string;
  iterations: number;
  averageMs: number;
  medianMs: number;
  minMs: number;
  maxMs: number;
  p95Ms: number;
  operationsPerSecond: number;
  samples: number[];
}

export interface BenchmarkOptions {
  iterations?: number;
  warmupIterations?: number;
  signal?: AbortSignal;
}

function percentile(values: number[], percentileValue: number): number {
  const sorted = [...values].sort((a, b) => a - b);
  const index = Math.min(
    sorted.length - 1,
    Math.ceil(percentileValue * sorted.length) - 1
  );
  return sorted[index];
}

function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);

  return sorted.length % 2 === 0
    ? (sorted[middle - 1] + sorted[middle]) / 2
    : sorted[middle];
}

export async function benchmark(
  name: string,
  operation: () => void | Promise<void>,
  options: BenchmarkOptions = {}
): Promise<BenchmarkResult> {
  const iterations = options.iterations ?? 100;
  const warmup = options.warmupIterations ?? 10;

  if (!Number.isInteger(iterations) || iterations < 1 || iterations > 100000) {
    throw new RangeError("Iterations must be between 1 and 100000");
  }

  if (!Number.isInteger(warmup) || warmup < 0 || warmup > 10000) {
    throw new RangeError("Invalid warmup iteration count");
  }

  const execute = async () => {
    options.signal?.throwIfAborted();

    const result = operation();

    if (result !== undefined) {
      await result;
    }

    options.signal?.throwIfAborted();
  };

  for (let i = 0; i < warmup; i++) {
    await execute();
  }

  const samples: number[] = [];

  for (let i = 0; i < iterations; i++) {
    options.signal?.throwIfAborted();

    const start = performance.now();
    const result = operation();

    if (result !== undefined) {
      await result;
    }

    options.signal?.throwIfAborted();

    const elapsed = performance.now() - start;

    if (!Number.isFinite(elapsed) || elapsed < 0) {
      throw new Error("Invalid benchmark timing measurement");
    }

    samples.push(elapsed);
  }

  const total = samples.reduce((sum, value) => sum + value, 0);

  if (!Number.isFinite(total) || total <= 0) {
    throw new Error("Benchmark duration must be greater than zero");
  }

  return {
    name,
    iterations,
    averageMs: total / samples.length,
    medianMs: median(samples),
    minMs: Math.min(...samples),
    maxMs: Math.max(...samples),
    p95Ms: percentile(samples, 0.95),
    operationsPerSecond: iterations / (total / 1000),
    samples
  };
}

export function exportBenchmarkJSON(
  results: BenchmarkResult[]
): string {
  return JSON.stringify(
    {
      application: "CipherLab",
      generatedAt: new Date().toISOString(),
      results
    },
    null,
    2
  );
}

export function compareBenchmarks(
  first: BenchmarkResult,
  second: BenchmarkResult
) {
  return {
    first: first.name,
    second: second.name,
    faster: first.averageMs <= second.averageMs
      ? first.name
      : second.name,
    speedRatio:
      Math.max(first.averageMs, second.averageMs) /
      Math.max(Math.min(first.averageMs, second.averageMs), Number.EPSILON)
  };
}
