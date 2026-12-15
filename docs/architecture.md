# Execution model

```mermaid
flowchart TD
  A["JSON file or stdin"] --> B["Parse input"]
  B --> C["Validate domain aggregation input"]
  C --> D["weighted quorums"]
  D --> E["subset enumeration"]
  E --> F["availability distribution"]
  C -->|invalid| G["Exit with status 1"]
  F --> H["JSON result"]
```

Collapse co-located votes into a single domain. Enumerate disjoint states so overlapping failure sets contribute only once. A losing set is minimal exactly when bringing back its lightest failed domain suffices to reach the threshold. All other failed domains weigh at least as much.

## Operating limits

Time is O(v + d × 2^d) for v voters and d domains. The domain count is capped at 18. The number of cuts can be exponential. Probabilities use floating point. Dependencies between domains, network partitions and elections are outside the model.
