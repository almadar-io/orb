## What this file is for
Lines: 1-30

This is a small test module for EmbedIndex, a structure defined elsewhere in the kernel module and reached through use super::star. EmbedIndex::build takes a map of trait definitions and inverts the traitEmbedIds that hosts declare, so that for any trait you can ask for its ancestors, the hosts that embed it.

The helper trait_def builds a TraitDefinition from JSON with only the fields the index reads: name, id, an empty state machine, and optionally a traitEmbedIds object mapping an embed token to a child id. It builds the object with an iterator map and collect into a serde_json Map, then parses with from_json_value and expect. The helper defs turns a Vec of definitions into a HashMap keyed by name using into_iter, map and collect.

```mermaid
flowchart LR
A[trait_def] --> B[defs]
B --> C[EmbedIndex build]
C --> D[ancestors]
```

## The inversion and chain tests
Lines: 31-53

embed_index_inverts_trait_embed_ids shows a Host that embeds child-1 makes Host the only ancestor of Child, while Host and an unknown name have none. The comparison uses a slice of String, so ancestors returns a borrowed slice, not an owned Vec.

embed_index_transitive_chain_innermost_first adds a Grandhost that embeds host-1 and expects the ancestors of Child to be Host then Grandhost: innermost first, outward to the root.

## The cycle guard and how it is used
Lines: 54-65

embed_index_cycle_guard_terminates builds two traits that embed each other, which no authoring path produces, and asserts the ancestor lists are at most two long. The real assertion is that the call returns instead of looping forever. The index is used by the kernel's dispatch to walk hosts, as the neighboring bubble dispatch tests show; this file is only compiled in tests.

```mermaid
stateDiagram-v2
[*] --> Walk
Walk --> Visited : seen before
Visited --> [*] : stop
Walk --> Walk : next host
```
