import type { BenchmarkResult } from "../benchmarkEngine";

interface Props {
  results: BenchmarkResult[];
}

const COLORS = ["#8b6cf6", "#32b8a6", "#e5a84b", "#e47791", "#5799e8", "#a4b66b"];

const formatMs = (value: number) =>
  value < 1
    ? `${(value * 1000).toFixed(2)} µs`
    : `${value.toFixed(3)} ms`;

export default function BenchmarkCharts({ results }: Props) {
  if (!results.length) return null;

  const groups = [
    {
      title: "Cryptographic operations",
      description: "AES encryption, AES decryption, and SHA hashing.",
      items: results.filter((item) => !item.name.includes("Random generation")),
    },
    {
      title: "Random generation",
      description: "Separate fixed 1 KB workload.",
      items: results.filter((item) => item.name.includes("Random generation")),
    },
  ];

  return (
    <div className="benchmark-charts">
      <header className="benchmark-charts-header">
        <h3>Performance visualization</h3>
        <p>Average latency per operation. Each group is scaled independently.</p>
      </header>

      {groups.map((group) => {
        if (!group.items.length) return null;
        const max = Math.max(...group.items.map((item) => item.averageMs), 0.001);

        return (
          <section className="benchmark-chart" key={group.title}>
            <h3>{group.title}</h3>
            <p className="benchmark-chart-description">{group.description}</p>

            <div className="benchmark-chart-list">
              {group.items.map((item, index) => (
                <div className="benchmark-chart-row" key={item.name}>
                  <div className="benchmark-chart-label">
                    <span>{item.name}</span>
                    <strong>{formatMs(item.averageMs)}</strong>
                  </div>
                  <div
                    className="benchmark-chart-track"
                    role="img"
                    aria-label={`${item.name}: ${formatMs(item.averageMs)} average latency`}
                  >
                    <div
                      className="benchmark-chart-bar"
                      style={{
                        width: `${Math.max(1, (item.averageMs / max) * 100)}%`,
                        backgroundColor: COLORS[index % COLORS.length],
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        );
      })}

      {groups.map((group) => {
        if (!group.items.length) return null;
        const max = Math.max(
          ...group.items.map((item) => item.operationsPerSecond),
          0.001,
        );

        return (
          <section className="benchmark-chart" key={`${group.title}-throughput`}>
            <h3>{group.title} throughput</h3>
            <p className="benchmark-chart-description">
              Completed operations per second. Each workload group is scaled independently.
            </p>

            <div className="benchmark-chart-list">
              {group.items.map((item, index) => (
                <div className="benchmark-chart-row" key={item.name}>
                  <div className="benchmark-chart-label">
                    <span>{item.name}</span>
                    <strong>{item.operationsPerSecond.toLocaleString(
                      undefined,
                      { maximumFractionDigits: 2 },
                    )} ops/sec</strong>
                  </div>
                  <div
                    className="benchmark-chart-track"
                    role="img"
                    aria-label={`${item.name}: ${item.operationsPerSecond.toFixed(2)} operations per second`}
                  >
                    <div
                      className="benchmark-chart-bar"
                      style={{
                        width: `${Math.max(1, (item.operationsPerSecond / max) * 100)}%`,
                        backgroundColor: COLORS[index % COLORS.length],
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        );
      })}

      <section className="benchmark-chart">
        <h3>Latency distribution</h3>
        <p className="benchmark-chart-description">
          Median, P95, and maximum execution time. Markers use each operation's own scale.
        </p>

        <div className="benchmark-distribution">
          {results.map((item) => {
            const max = Math.max(item.maxMs, 0.001);

            return (
              <div className="benchmark-distribution-row" key={item.name}>
                <span>{item.name}</span>
                <div
                  className="benchmark-distribution-track"
                  role="img"
                  aria-label={`${item.name}: median ${formatMs(item.medianMs)}, P95 ${formatMs(item.p95Ms)}, maximum ${formatMs(item.maxMs)}`}
                >
                  <div className="benchmark-distribution-range" />
                  <div
                    className="benchmark-distribution-median"
                    style={{ left: `${(item.medianMs / max) * 100}%` }}
                  />
                  <div
                    className="benchmark-distribution-p95"
                    style={{ left: `${(item.p95Ms / max) * 100}%` }}
                  />
                </div>
                <small>
                  Median {formatMs(item.medianMs)} · P95 {formatMs(item.p95Ms)} · Max {formatMs(item.maxMs)}
                </small>
              </div>
            );
          })}
        </div>

        <div className="benchmark-chart-legend">
          <span><i className="legend-median" /> Median</span>
          <span><i className="legend-p95" /> P95</span>
          <span><i className="legend-range" /> Maximum range</span>
        </div>
      </section>
    </div>
  );
}
