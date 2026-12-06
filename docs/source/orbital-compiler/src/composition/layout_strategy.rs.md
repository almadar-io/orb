## What this file is for
Lines: 1-35
This module picks a layout for a composed application from the number of orbitals and the topology of the event wiring. It is a port of the TypeScript layout-strategy builder.

LayoutStrategy is a Copy enum with five variants: Sidebar, Tabs, Dashboard, WizardFlow and Single. The serde attribute rename_all kebab-case makes the JSON names lowercase with hyphens, and WizardFlow is renamed explicitly to wizard-flow. Deriving Copy and PartialEq lets callers pass it by value and compare it with equality, since the variants hold no data.

```mermaid
stateDiagram-v2
[*] --> Single : one orbital
[*] --> Tabs : two to four
[*] --> Sidebar : five or more
[*] --> WizardFlow : chain found
```

## Chain detection
Lines: 36-134
has_sequential_chain decides whether the wiring forms a chain A to B to C of three or more nodes. It returns false for fewer than two entries.

It builds an adjacency map from each from name to its targets. To match the order of JavaScript Map and Set, which keep insertion order, it keeps a Vec of keys beside the HashMaps and HashSets, since a Rust HashMap has no stable order. Roots are the sources that are never targets, with all sources as the fallback when no root exists.

From each start it walks the first unvisited successor in a loop, counting length and tracking a visited set, which also guards against cycles. The let else form breaks out when a node has no successors. A length of three or more returns true.

## Public detection
Lines: 136-184
detect_layout_strategy takes a slice of Orbital and an optional slice of wiring. detect_layout_strategy_from_values does the same for JSON Value slices so input fields stay untouched. Both only use the count, and delegate to detect_layout_strategy_inner.

The inner function checks the chain first, which takes priority and gives WizardFlow. Otherwise one orbital or fewer is Single, up to four is Tabs, and more is Sidebar. Dashboard is never auto detected here. It only comes from an explicit override.

```mermaid
flowchart LR
A[detect_layout_strategy] --> C[inner]
B[from_values] --> C
C --> D[has_sequential_chain]
```

compose_behaviors calls the values variant when the strategy is missing or auto, and the composition module re-exports the typed function and the enum.
