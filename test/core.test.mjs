import { test } from "node:test";
import assert from "node:assert/strict";
import { solve } from "../src/index.ts";
import example from "../example.json" with { type: "json" };

test("co-located voters share the same failure and overlapping cuts count once", () => {
  const result = solve(example);
  assert.equal(result.total, 5);
  assert.deepEqual(result.cuts, [
    ["east", "north"],
    ["east", "west"],
    ["north", "west"],
  ]);
  assert.ok(Math.abs(result.unavailable - 0.033) < 1e-12);
});
test("deterministic failures and zero outage domains", () => {
  assert.equal(
    solve({ ...example, outages: { east: 1, west: 1, north: 0 } }).unavailable,
    1,
  );
  assert.equal(
    solve({ ...example, outages: { east: 0, west: 0, north: 1 } }).unavailable,
    0,
  );
});
test("rejects malformed and excessive states", () => {
  for (const patch of [
    { threshold: 6 },
    { outages: { east: 1 } },
    { outages: { ...example.outages, west: -1 } },
    { voters: [...example.voters, example.voters[0]] },
  ])
    assert.throws(() => solve({ ...example, ...patch }));
  const voters = Array.from({ length: 19 }, (_, i) => ({
    id: String(i),
    domain: String(i),
    weight: 1,
  }));
  assert.throws(() =>
    solve({
      threshold: 1,
      voters,
      outages: Object.fromEntries(voters.map((v) => [v.domain, 0])),
    }),
  );
});
test("100 weighted configurations agree with exhaustive subset containment", () => {
  let seed = 417;
  const rand = (n) => (seed = (seed * 16807) % 2147483647) % n;
  for (let trial = 0; trial < 100; trial++) {
    const n = 1 + rand(7);
    const voters = Array.from({ length: n }, (_, i) => ({
      id: String(i),
      domain: String(i),
      weight: 1 + rand(4),
    }));
    const threshold = 1 + rand(voters.reduce((s, v) => s + v.weight, 0));
    const outages = Object.fromEntries(voters.map((v) => [v.domain, 0.5]));
    const { cuts, unavailable, distribution } = solve({
      voters,
      outages,
      threshold,
    });
    const lost = [];
    for (let m = 0; m < 2 ** n; m++) {
      const working = voters.filter((v, i) => !(m & (1 << i)));
      if (working.reduce((s, v) => s + v.weight, 0) < threshold) lost.push(m);
    }
    const minimal = lost.filter(
      (m) => !lost.some((b) => m !== b && (b & m) === b),
    );
    assert.deepEqual(
      cuts.map((group) => group.reduce((m, x) => m | (1 << Number(x)), 0)),
      minimal,
    );
    assert.equal(unavailable, lost.length / 2 ** n);
    assert.equal(
      Object.values(distribution).reduce((a, b) => a + b, 0),
      1,
    );
  }
});
