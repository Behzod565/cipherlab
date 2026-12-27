import { useState } from "react";
import BenchmarkCharts from "./BenchmarkCharts";
import {
  benchmark,
  compareBenchmarks,
  exportBenchmarkJSON,
  type BenchmarkResult,
} from "../benchmarkEngine";

type Algorithm = {
  name: string;
  run: () => void | Promise<void>;
};

const WARMUP_ITERATIONS = 10;

const payloadOptions = [
  { label: "1 KB", value: 1024 },
  { label: "64 KB", value: 65536 },
  { label: "1 MB", value: 1048576 },
];

export default function BenchmarkPanel() {
  const [results, setResults] = useState<BenchmarkResult[]>([]);
  const [running, setRunning] = useState(false);
  const [iterations, setIterations] = useState(100);
  const [payloadBytes, setPayloadBytes] = useState(1024);
  const [error, setError] = useState("");
  const [runStatus, setRunStatus] = useState<"not-run" | "running" | "completed" | "partial" | "failed">("not-run");
  const [runMetadata, setRunMetadata] = useState<{
    payloadBytes: number;
    iterations: number;
    warmupIterations: number;
    startedAt: string;
  } | null>(null);

  async function createAlgorithms(config: { payloadBytes: number; iterations: number }): Promise<Algorithm[]> {
    if (!globalThis.crypto?.subtle) {
      throw new Error("Web Crypto API is unavailable. Use HTTPS or localhost.");
    }

    const keyMaterial = crypto.getRandomValues(new Uint8Array(32));

    const key = await crypto.subtle.importKey(
      "raw",
      keyMaterial,
      { name: "AES-GCM" },
      false,
      ["encrypt", "decrypt"],
    );

    const plaintext = new Uint8Array(config.payloadBytes);

    // Web Crypto limits each getRandomValues call to 65,536 bytes.
    for (let offset = 0; offset < plaintext.length; offset += 65536) {
      crypto.getRandomValues(
        plaintext.subarray(offset, Math.min(offset + 65536, plaintext.length))
      );
    }

    const encryptionIvs = Array.from(
      { length: config.iterations + WARMUP_ITERATIONS },
      () => crypto.getRandomValues(new Uint8Array(12)),
    );

    let ivIndex = 0;

    const decryptIv = crypto.getRandomValues(new Uint8Array(12));

    const ciphertext = await crypto.subtle.encrypt(
      { name: "AES-GCM", iv: decryptIv, tagLength: 128 },
      key,
      plaintext,
    );

    const shaInput = plaintext.slice();

    return [
      {
        name: "AES-256-GCM Encryption",
        run: async () => {
          const iv = encryptionIvs[ivIndex++];

          if (!iv) {
            throw new Error("Encryption IV pool exhausted.");
          }

          await crypto.subtle.encrypt(
            { name: "AES-GCM", iv, tagLength: 128 },
            key,
            plaintext,
          );
        },
      },
      {
        name: "AES-256-GCM Decryption",
        run: async () => {
          await crypto.subtle.decrypt(
            { name: "AES-GCM", iv: decryptIv, tagLength: 128 },
            key,
            ciphertext,
          );
        },
      },
      {
        name: "SHA-256",
        run: async () => { await crypto.subtle.digest("SHA-256", shaInput); },
      },
      {
        name: "SHA-384",
        run: async () => { await crypto.subtle.digest("SHA-384", shaInput); },
      },
      {
        name: "SHA-512",
        run: async () => { await crypto.subtle.digest("SHA-512", shaInput); },
      },
      {
        name: "Random generation (1 KB)",
        run: () => { crypto.getRandomValues(new Uint8Array(1024)); },
      },
    ];
  }

  async function runBenchmarks() {
    const runConfig = {
      payloadBytes,
      iterations,
      warmupIterations: WARMUP_ITERATIONS,
      startedAt: new Date().toISOString(),
    };

    setRunning(true);
    setRunStatus("running");
    setError("");
    setResults([]);
    setRunMetadata(runConfig);

    const completed: BenchmarkResult[] = [];

    try {
      const algorithms = await createAlgorithms(runConfig);

      for (const algorithm of algorithms) {
        const result = await benchmark(
          algorithm.name,
          algorithm.run,
          {
            iterations: runConfig.iterations,
            warmupIterations: runConfig.warmupIterations,
          },
        );

        completed.push(result);
        setResults([...completed]);
      }

      setRunStatus("completed");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Benchmark failed.");
      setRunStatus(completed.length > 0 ? "partial" : "failed");
    } finally {
      setRunning(false);
    }
  }

  function downloadResults() {
    const blob = new Blob(
      [
        JSON.stringify(
          {
            ...JSON.parse(exportBenchmarkJSON(results)),
            status: {
              state: runStatus,
              completedAlgorithms: results.length,
              expectedAlgorithms: 6,
              complete: runStatus === "completed" && results.length === 6,
            },
            configuration: runMetadata,
            environment: {
              userAgent: navigator.userAgent,
              platform: navigator.platform,
              logicalProcessors: navigator.hardwareConcurrency ?? null,
              deviceMemoryGB:
                "deviceMemory" in navigator
                  ? (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? null
                  : null,
              timer: "performance.now()",
              api: "Web Crypto API",
            },
            methodology: {
              warmupIterations: runMetadata?.warmupIterations,
              measurement: "Individual operation duration",
              throughput: "iterations divided by total measured duration",
              notes: [
                "Results are browser- and device-dependent.",
                "Background activity and thermal conditions may affect measurements.",
                "Random generation uses a fixed 1 KB workload.",
                "AES and hash inputs use cryptographically secure random bytes.",
                "Web Crypto measurements include asynchronous API completion time, not isolated primitive execution time.",
                "AES uses a pre-imported key; key derivation is excluded.",
              ],
            },
          },
          null,
          2,
        ),
      ],
      { type: "application/json" },
    );

    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");

    anchor.href = url;
    anchor.download = "cipherlab-benchmark-results.json";
    anchor.click();

    URL.revokeObjectURL(url);
  }

  const comparison: ReturnType<typeof compareBenchmarks>[] = [];

  for (let i = 0; i < results.length; i++) {
    for (let j = i + 1; j < results.length; j++) {
      comparison.push(compareBenchmarks(results[i], results[j]));
    }
  }

  return (
    <section className="benchmark-panel">
      <header>
        <h2>Cryptographic Benchmark Lab</h2>
        <p>
          Measure browser cryptographic performance using the Web Crypto API.
        </p>
      </header>

      <div className="benchmark-controls">
        <label htmlFor="benchmark-iterations">Iterations</label>

        <input
          id="benchmark-iterations"
          type="number"
          min={10}
          max={10000}
          step={10}
          value={iterations}
          disabled={running}
          onChange={(event) => {
            const value = Number(event.target.value);

            if (
              Number.isInteger(value) &&
              value >= 10 &&
              value <= 10000
            ) {
              setIterations(value);
            }
          }}
        />

        <label htmlFor="benchmark-payload">Payload size</label>

        <select
          id="benchmark-payload"
          value={payloadBytes}
          disabled={running}
          onChange={(event) => setPayloadBytes(Number(event.target.value))}
        >
          {payloadOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        <button onClick={runBenchmarks} disabled={running}>
          {running ? "Running benchmarks..." : "Run benchmarks"}
        </button>

        <button
          onClick={downloadResults}
          disabled={running || results.length === 0}
        >
          Export JSON
        </button>
      </div>

      <div className="benchmark-info">
        <span>Payload: {payloadOptions.find((p) => p.value === payloadBytes)?.label}</span>
        <span>Iterations: {iterations}</span>
        <span>Warm-up: {WARMUP_ITERATIONS}</span>
        <span>Engine: Web Crypto API</span>
        <span>Run status: {runStatus}</span>
        {runStatus === "partial" && (
          <span role="status">Partial results — not all algorithms completed.</span>
        )}
      </div>

      {error && <p role="alert">{error}</p>}

      {running && (
        <p role="status">Running cryptographic measurements...</p>
      )}

      <BenchmarkCharts results={results} />

      <div className="benchmark-results">
        {results.map((result) => (
          <article className="benchmark-result" key={result.name}>
            <h3>{result.name}</h3>
            <p>Average: {result.averageMs.toFixed(4)} ms</p>
            <p>Median: {result.medianMs.toFixed(4)} ms</p>
            <p>Minimum: {result.minMs.toFixed(4)} ms</p>
            <p>Maximum: {result.maxMs.toFixed(4)} ms</p>
            <p>P95: {result.p95Ms.toFixed(4)} ms</p>
            <p>
              Operations/second:{" "}
              {Number.isFinite(result.operationsPerSecond)
                ? result.operationsPerSecond.toFixed(2)
                : "N/A"}
            </p>
          </article>
        ))}
      </div>

      {comparison.length > 0 && (
        <section>
          <h3>Performance comparison</h3>
          <p>
            Raw latency comparison across different workloads. Results are
            not equivalent throughput comparisons.
          </p>
          <ol>
            {comparison.map((item) => (
              <li key={`${item.first}-${item.second}`}>
                {item.faster} is {item.speedRatio.toFixed(2)}x faster
                ({item.first} vs {item.second})
              </li>
            ))}
          </ol>
        </section>
      )}
    </section>
  );
}
