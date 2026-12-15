# Contributing

Use Node.js 24.12 or later. Run `node --test` from the root. Add a small failing example for behavior changes. 100 weighted fixtures compare each minimal cut to a brute-force subset check. The suite also checks probability conservation. Preserve the oracle when optimizing the engine. Include the workload and platform when comparing `node bench.mjs` results.
