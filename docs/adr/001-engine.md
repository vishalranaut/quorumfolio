# Decision 1 · weighted quorums

Accepted for the local engine.

## Problem

Five votes can depend on just three racks. Model an entire rack failing at once and inspect the minimal outages that would take the system offline.

## Decision

Collapse co-located votes into a single domain. Enumerate disjoint states so overlapping failure sets contribute only once. A losing set is minimal exactly when bringing back its lightest failed domain suffices to reach the threshold. All other failed domains weigh at least as much.

## Consequences

Time is O(v + d × 2^d) for v voters and d domains. The domain count is capped at 18. The number of cuts can be exponential. Probabilities use floating point. Dependencies between domains, network partitions and elections are outside the model.

## Validation

100 weighted fixtures compare each minimal cut to a brute-force subset check. The suite also checks probability conservation.
