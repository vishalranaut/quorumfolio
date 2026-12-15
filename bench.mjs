import { solve } from "./src/index.ts";
import { platform, arch, cpus } from "node:os";

const input = {
  threshold: 7,
  voters: Array.from({ length: 12 }, (_, i) => ({
    id: String(i),
    domain: String(i),
    weight: 1,
  })),
  outages: Object.fromEntries(
    Array.from({ length: 12 }, (_, i) => [String(i), 0.04]),
  ),
};
for (let i = 0; i < 8; i++) solve(input);
const samples = [];
for (let i = 0; i < 60; i++) {
  const start = performance.now();
  solve(input);
  samples.push(performance.now() - start);
}
samples.sort((a, b) => a - b);
const quantile = (q) =>
  Number(samples[Math.ceil(samples.length * q) - 1].toFixed(5));
console.log(
  JSON.stringify(
    {
      workload: "12 domains and 4096 outage states",
      node: process.version,
      os: platform(),
      arch: arch(),
      cpu: cpus()[0]?.model,
      iterations: samples.length,
      warmup: 8,
      medianMs: quantile(0.5),
      p95Ms: quantile(0.95),
    },
    null,
    2,
  ),
);
