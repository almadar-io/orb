## What this file is for
Lines: 1-10
This tiny module is inline's call into OrbitalSchema::bind_unlinked_traits_to_host_entity, a method defined in the core base crate. The module comment adds that it also holds the end to end tests of that behavior through inline_schema, matching a parity fixture named dispatch-mode.

The one function, bind_unlinked_traits_to_host_entity, is declared pub(super), which means visible only to the parent module, inline. It takes the schema by mutable reference and forwards to the method of the same name. Keeping a wrapper here gives the inline module a local name to call while the logic stays upstream in core.

```mermaid
flowchart LR
A[inline module] --> B[host_entity wrapper]
B --> C[OrbitalSchema method]
```

## Test helpers
Lines: 11-59
The tests module is built only for tests. Its inlined helper creates a schema from JSON with two orbitals, Frames with a runtime Frame entity and Rows with a Row entity, then fills in the traits and runs inline_schema with the default InlineConfig. trait_named finds an inline trait by name using iter and find_map, whose closure returns Some for a match, and unwraps it. machine builds the JSON of a one state trait with a single GO transition and given effects.

## What the tests show
Lines: 61-122
The first test checks that a trait with no declared entity gets linked_entity set to Frame, the host entity of its orbital, and linked_entity_id equal to the entity's id. The second shows that a declared linkedEntity of Row is left alone and gets no id.

The third test ties the binding to dispatch. It builds three traits, a pure one declared client, one that persists declared optimistic, and one with no declared mode. It calls dispatch_mode on each with the host entity and a Residence built from the entities. The expected modes are HybridClientOnly, RuntimeOptimistic and PersistedAwaited, the last as a control showing that no declared mode runs on the server. The closure mode borrows the schema and frame, showing closures capturing by reference. DispatchMode, Residence and dispatch_mode are defined in the core base crate.

```mermaid
stateDiagram-v2
[*] --> Unlinked
Unlinked --> Bound : host entity set
Bound --> Dispatch : dispatch_mode
```

## How the rest of the crate uses it
Lines: 122-122
Only the inline module calls the wrapper, once per schema. Downstream, the kernel reads the bound entity to decide where each trait runs.
