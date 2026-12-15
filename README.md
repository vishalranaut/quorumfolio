# quorumfolio

Five votes can depend on just three racks. Model an entire rack failing at once and inspect the minimal outages that would take the system offline.

## Try the example

Use Node.js 24.12 or newer. There are no runtime dependencies. Run these commands from this directory.

```sh
node src/cli.mjs example.json
node --test
node bench.mjs
```

The command also accepts JSON on stdin using `node src/cli.mjs -`. Invalid input produces a diagnostic on stderr and exit code 1.

## Development checks

Run `npm ci --ignore-scripts` and then `npm run check` to verify source formatting, strict TypeScript and all tests. Development tool versions are locked in package-lock.json.

## Input

Each voter needs a unique id, a failure domain and a positive integer weight. Give each domain an outage probability from zero to one and specify the voting weight needed for quorum.

[Sample input](example.json) · [Typed API](src/index.ts)

```ts
import { solve } from "./src/index.ts"
import sample from "./example.json" with { type: "json" }
console.log(solve(sample))
```

## Reading the result

The sample loses quorum if any two of the three domains fail. Its unavailability under the supplied independent domain probabilities is 0.033. The distribution maps surviving vote counts to probability mass.

```json
{
  "total": 5,
  "unavailable": 0.033,
  "cuts": [
    [
      "east",
      "north"
    ],
    [
      "east",
      "west"
    ],
    [
      "north",
      "west"
    ]
  ],
  "distribution": {
    "0": 0.0010000000000000002,
    "1": 0.019000000000000003,
    "2": 0.013000000000000001,
    "3": 0.24700000000000003,
    "4": 0.036000000000000004,
    "5": 0.684
  }
}
```

## Design

Collapse co-located votes into a single domain. Enumerate disjoint states so overlapping failure sets contribute only once. A losing set is minimal exactly when bringing back its lightest failed domain suffices to reach the threshold. All other failed domains weigh at least as much.

[Architecture](docs/architecture.md) · [Decision record](docs/adr/001-engine.md)

## Test and benchmark

100 weighted fixtures compare each minimal cut to a brute-force subset check. The suite also checks probability conservation. See [tests](test/core.test.mjs). The benchmark times 12 domains and 4096 outage states after eight warm-up calls. The [local run](validation.json) records the machine, runtime, iteration count, median and p95. Parsing and file I/O are excluded. This is one local measurement.

## Limits and next step

Time is O(v + d × 2^d) for v voters and d domains. The domain count is capped at 18. The number of cuts can be exponential. Probabilities use floating point. Dependencies between domains, network partitions and elections are outside the model.

Next step — Compress cuts into decision diagrams.

[Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [Apache 2.0](LICENSE)
