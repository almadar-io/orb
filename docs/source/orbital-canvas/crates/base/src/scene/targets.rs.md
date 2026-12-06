## What this file is for
Lines: 1-36
This module treats render targets as data. A render target is an offscreen surface that some draw commands paint into and other commands read back as a texture. The module comment names four questions it answers: which commands read a target, whether a target's paint depends on the clock, whether targets read each other in a cycle, and what the hash of a run of commands is.

TARGET_PREFIX is a public constant string slice, target colon, marking a sprite texture that names a target. The function visit walks a slice of DrawCommand values and every command nested in them. It takes a mutable dyn FnMut closure as a callback, so the caller decides what to do with each command. The match on the DrawCommand enum recurses into the variants that hold other commands, and uses std::slice::from_ref to turn one borrowed command into a one-item slice without copying. The pattern with vertical bars matches several variants that share a field name. A guard, if into_targets, makes descent into a Target optional.

```mermaid
flowchart LR
A[visit] --> B[reads]
A --> C[has live material]
A --> D[find cycle]
```

## Stamping time and reading targets
Lines: 37-101
stamp_since takes a mutable slice and sets each anchored material's since field to the seconds between its anchor and an epoch in milliseconds. The pattern Some of material binds a mutable reference through the match, so the field is changed in place. It recurses with from_mut for single children and directly for groups, and it reaches Target children as well.

reads returns a BTreeSet of strings, an ordered set, of the target ids that commands read through sprites or materials. The closure passed to visit captures the set mutably. strip_prefix returns an Option of the remainder, so only texts with the prefix count. has_live_material uses the same visit with a flag and reports whether any material is live, meaning it reads the clock.

## Finding a cycle between targets
Lines: 102-140
find_cycle builds a graph: each Target is a node and each read is an edge, collected with the entry API of a BTreeMap and or_default. It then does a depth-first search. A small enum Mark with Open and Done is declared inside the function, and so is the recursive function dfs. Items declared in a function body are private to it. Meeting an Open node means a cycle and returns its id; a Done node is skipped. find_map over the graph keys returns the first cycle found, as an Option of String.

```mermaid
stateDiagram-v2
[*] --> Open : enter node
Open --> Done : all reads checked
Open --> Cycle : met again
Done --> [*]
```

## Hashing commands
Lines: 141-199
hash_commands takes any iterator over references to DrawCommand, through the bound impl IntoIterator with a lifetime a, and a mutable Hasher. It serializes each command to a JSON string and feeds the string into the hasher. It returns a serde_json Result.

hash_commands_from is the position-independent version. It clones the commands, shifts them by minus the origin through transform_group_commands in the animate module, defined elsewhere, and then serializes each into RoundedHash instead of building a string. The constant HASH_STEPS_PER_UNIT is 4096, so a number is rounded to a 4096th of a unit. A run that is moved as a whole therefore hashes the same. RoundedHash is a tuple struct that holds a mutable reference to a generic H bounded by Hasher. The HASH constants are tags written into the stream so that different shapes cannot collide.

## A hashing Serializer
Lines: 200-432
The Serializer trait of serde is how a value describes its own content. Here the file implements it for a mutable reference to RoundedHash, so that serializing a DrawCommand writes into the hasher directly. The associated types declare that sequences, tuples, maps and structs all use the same type, Self, as their helper. Every integer and float method calls number, which rounds. Booleans, text and unit variants hash a tag with the value. serialize_some forwards to the inner value, and none and unit write the null tag.

The helper traits SerializeSeq, SerializeTuple, SerializeTupleStruct, SerializeTupleVariant, SerializeMap, SerializeStruct and SerializeStructVariant are implemented in turn. Each element calls the value's serialize with the same serializer, and end writes HASH_END. Struct fields also hash the field name. The error type is serde_json Error, so results combine with the functions above. This design shows trait implementation with associated types and generic methods with a ?Sized bound.

```mermaid
classDiagram
Serializer <|-- RoundedHash
SerializeSeq <|-- RoundedHash
SerializeMap <|-- RoundedHash
SerializeStruct <|-- RoundedHash
Hasher --> RoundedHash : fed by
```

## Test fixtures, tests and use by the crate
Lines: 433-683
The fixtures module is compiled when testing or when the test-support feature is on, through cfg any. It builds a sprite, a target and a material shape so that other crates that paint targets can reuse them. The tests check stamp_since on anchored, unanchored and nested materials, reads on sprites and materials, find_cycle on a self-read, a loop, a chain and a reordered chain, and the hash functions on moved runs, rounding, structure and order.

Other modules in the crate, defined elsewhere, call reads, find_cycle, has_live_material, stamp_since and the hash functions to decide when a target must be repainted and how to cache what a run of commands draws.
