## What this file is for
Lines: 1-21

This module builds a runtime inverse index over the trait_embed_ids field of a TraitDefinition. That field is a host-owned map from an embed token name to the stable id of the embedded child trait. The kernel needs the opposite question at dispatch time: which host or hosts embed trait X. That lets it bubble a UI-originated emit up the chain of embedding hosts, the way the JavaScript path's TraitScopeProvider does. The index is built once per schema registration and nothing here changes dispatch state.

The file uses only TraitDefinition from the base schema types and the standard HashMap and HashSet.

## The EmbedIndex type
Lines: 15-21

EmbedIndex is a struct with one private field, host_chain, a HashMap from a trait name to a Vec of ancestor names, ordered with the innermost first. It derives Debug, Default and Clone. Default gives an empty index, which means no trait is embedded by anything.

## Building the index
Lines: 22-107

build is generic over T with the bound std::borrow::Borrow<TraitDefinition>, so it accepts a map whose values are plain definitions, Arc of definitions, or references. Borrow is the trait for types that can lend a view of another type. build calls build_with and supplies a closure that returns a Cow of the embedded references found in the trait body. Cow, clone on write, lets the closure either borrow stored data or return owned data. build_with takes that function as an impl Fn parameter and has a named lifetime for the Cow.

The algorithm has four steps. First it maps each stable id to a trait name. Second, in sorted host-name order, it walks every host's embed ids, sorts them, finds the child name for each id, and records the host as the child's direct host. entry with or_insert_with keeps the first host in sorted order if a child is embedded by several. Dangling ids are skipped with let-else and continue. Third, it adds children that a host embeds through a config prop, which the compiler's id map does not list. Fourth, for each trait it walks upward through direct hosts, with a visited HashSet and a length bound equal to the number of traits, so a cycle of embeds cannot loop forever.

```mermaid
flowchart LR
A[id to name] --> B[direct host]
C[config prop refs] --> B
B --> D[walk chain]
D --> E[host_chain]
```

## The ancestors lookup
Lines: 109-118

ancestors returns a borrowed slice of the chain for a trait name, or an empty slice when the trait is not embedded. Returning &[String] instead of a Vec avoids copying. The unwrap_or call with &[] works because an empty array literal can live for the static lifetime.

```mermaid
classDiagram
EmbedIndex --> TraitDefinition : reads
EmbedIndex : build
EmbedIndex : ancestors
```

## How the crate uses this file
Lines: 118-118

ClientCore builds an EmbedIndex over its inline trait definitions in embedded_traits and treats every trait with a non-empty ancestors list as embedded, so such a trait never writes the main slot itself. The kernel uses the same index for emit bubbling, as the header says. That code is defined elsewhere in the crate.
