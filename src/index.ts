export type Input = {
  threshold: number;
  voters: { id: string; domain: string; weight: number }[];
  outages: Record<string, number>;
};

/** A domain fails as one unit. Distinct domains fail independently. */
export function solve({ threshold, voters, outages }: Input) {
  if (!Array.isArray(voters) || !voters.length || voters.length > 100000)
    throw Error("Invalid voters");
  if (!outages || typeof outages !== "object" || Array.isArray(outages))
    throw Error("Invalid probabilities");
  const ids = new Set<string>();
  const groups = new Map<string, number>();
  let total = 0;
  for (const { id, domain, weight } of voters) {
    if (
      typeof id !== "string" ||
      !id.trim() ||
      typeof domain !== "string" ||
      !domain.trim() ||
      ids.has(id)
    )
      throw Error("Invalid or duplicate voter");
    if (!Number.isSafeInteger(weight) || weight < 1)
      throw Error("Invalid weight");
    ids.add(id);
    groups.set(domain, (groups.get(domain) ?? 0) + weight);
    total += weight;
  }
  if (
    !Number.isSafeInteger(total) ||
    !Number.isSafeInteger(threshold) ||
    threshold < 1 ||
    threshold > total
  )
    throw Error("Invalid quorum");
  const names = [...groups.keys()].sort();
  if (names.length > 18 || Object.keys(outages).length !== names.length)
    throw Error("Check domain count");
  const weights = names.map((name) => {
    const p = outages[name];
    if (!Object.hasOwn(outages, name) || !Number.isFinite(p) || p < 0 || p > 1)
      throw Error("Invalid outage probability");
    return groups.get(name)!;
  });
  const cuts: string[][] = [];
  const distribution = new Map<number, number>();
  let unavailable = 0;
  // State probabilities are disjoint even when several minimal cuts overlap.
  for (let mask = 0; mask < 2 ** names.length; mask++) {
    let votes = total;
    let probability = 1;
    let lightest = Infinity;
    for (let i = 0; i < names.length; i++) {
      const down = Boolean(mask & (1 << i));
      const p = outages[names[i]];
      probability *= down ? p : 1 - p;
      if (down) {
        votes -= weights[i];
        lightest = Math.min(lightest, weights[i]);
      }
    }
    distribution.set(votes, (distribution.get(votes) ?? 0) + probability);
    if (votes >= threshold) continue;
    unavailable += probability;
    // Restoring even the lightest lost domain must restore quorum.
    if (votes + lightest >= threshold)
      cuts.push(names.filter((_, i) => mask & (1 << i)));
  }
  return {
    total,
    unavailable,
    cuts,
    distribution: Object.fromEntries(distribution),
  };
}
