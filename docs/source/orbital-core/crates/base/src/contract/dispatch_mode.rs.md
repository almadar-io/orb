## What this file is for
Lines: 1-26
This file defines the client dispatch strategy for a trait. The header says DispatchMode decides whether a trait's transitions wait for a server round trip, run only on the client, or commit locally and then reconcile in the background. The only input is the trait's declared mode, written as client, optimistic or nothing, which means server. Nothing is inferred from the linked entity or the effects. Both the compiled path, through OirTrait, and the runtime kernel path, through TraitDefinition, call the compute function here, and a test named dispatch_mode_ir_and_schema_agree guards that.

The file imports serde's derive traits and renames the schema crate's DispatchMode to Declared with an as-style rename in the use statement. That avoids a name clash between the declared mode of the schema and the computed mode of this file. DispatchMode is an enum with three variants: PersistedAwaited, HybridClientOnly and RuntimeOptimistic. It derives Copy and serializes in camelCase.

```mermaid
classDiagram
DispatchMode <|-- PersistedAwaited
DispatchMode <|-- HybridClientOnly
DispatchMode <|-- RuntimeOptimistic
```

## The compute rule and steps_in_browser
Lines: 27-48
compute takes an Option of the declared mode and returns a DispatchMode with one match. Client gives HybridClientOnly, Optimistic gives RuntimeOptimistic, and Server or None gives PersistedAwaited. The or-pattern joins Some of Server with None in one arm, and the comment calls this the one rule. A match must be exhaustive, so a new declared variant would need a decision here.

steps_in_browser takes self by value and a flag saying whether the kernel is a client kernel. A client-only trait steps in the browser everywhere, an optimistic one steps in the browser only on a client kernel, and a persisted trait never does. The comment cites the execution semantics rule EXEC-DIST-14.

```mermaid
flowchart LR
A[declared mode] --> B[compute]
B --> C[DispatchMode]
C --> D[steps in browser]
```

## Tests and how the crate uses it
Lines: 49-186
The tests module checks the rule table and then the behaviour through real types. Helper functions build an entity and a trait definition from JSON using from_json_value, with an optional dispatch key and a list of effects. mode_of calls the trait's dispatch_mode method, which is defined elsewhere, with an entity and an empty Residence value.

The tests show that a server trait stays server whatever the entity or effects, that a trait with no declared mode is server even on a runtime entity, and that client and optimistic stay as declared. Loops over effects lists run each case twice for runtime and persistent entities. Two tests check deserialization: an unknown mode such as local is refused, and the old local flag is refused with the code ORB_SCHEMA_RETIRED_TRAIT_KEY naming dispatch. The last test builds an OirTrait and a schema trait for every combination and checks that both give the same mode as compute.

The rest of the crate uses this file through the dispatch_mode methods on OirTrait and TraitDefinition, which route here. Their definitions and the callers that act on the mode are defined elsewhere.

```mermaid
sequenceDiagram
participant T as test
participant I as OirTrait
participant S as TraitDefinition
participant C as compute
T->>I: dispatch mode
I->>C: declared
T->>S: dispatch mode
S->>C: declared
```
