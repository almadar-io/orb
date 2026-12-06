## What this file is for
Lines: 1-29
This file is the static bind-group check in the os_grants module of the host part of the base crate of orbital-core. A gpu bind-group-create call gives a list of entries, and the pipeline it is made for uses certain bindings in its WGSL shader. This module compares the two before the program runs. The pipeline is a sealed handle, so the check traces it back through the trait: a payload field of an event is the handle minted by the calls whose success route is that event, and an entity field is whatever each set of it wrote. A handle that a step of the trace cannot follow, such as another trait's emit, a listen or a computed value, is left to the run-time check, so any finding is a pipeline the program really builds.

The imports bring in finding types from static_check, the IndexMap collection, the WGSL checker from gpu_wgsl, the os operation types and the schema types. Two private structs hold the working state. Call holds an operation, its positional arguments, its success route, its event and a site string for reports. Trace holds the calls, the field sets, the events arriving and the trait's config. Both carry the lifetime parameter a, which means they hold references into the schema and cannot outlive it, so nothing in the schema is copied.

```mermaid
flowchart LR
A[trace_of] --> B[walk]
B --> C[Trace]
C --> D[pipelines]
D --> E[mismatches]
F[binding_mismatches] --> A
```

## Collecting calls and sets
Lines: 31-126
walk recurses over an SExpression, which is the tree form of an effect. It takes the lifetime a on the expression, so references into it can be stored in the trace. For an array it matches on the head: a set effect on an entity field records the field, the value and the event; an emit records the event name that arrives; and any head naming an os operation is split with split_envelope, and the success route of its emit option is read through a chain of and_then calls. It records a Call and then recurses into every child. The function returns a Result, and the question mark operator passes errors up.

trace_of builds a Trace for one trait. It starts from the trait's config, adds the events that listens will deliver, and walks the effects of every transition, skipping a transition whose guard is statically false, because it can never run. It also walks tick effects with no event. Iterating with flat_map and flatten steps through optional lists.

## Tracing a handle to its producers
Lines: 128-191
An impl block on Trace with the lifetime parameter holds two methods. producers answers which calls of a given operation can have minted the handle an expression holds. It returns an Option, where None means cannot be traced. A payload read is traced to the calls whose success route is the event, unless the event also arrives from elsewhere. An entity read is traced through every set of that field, recursing, and a vector called seen records fields already visited so a cycle ends. The question mark operator inside makes the whole answer None as soon as one part cannot be followed.

texts answers which strings an expression can hold: a literal, or each value of a knob the finished program composed, read through config_values. minted_field says which payload field a create operation fills.

## Pipelines and entries
Lines: 193-283
Pipeline is a small struct of WGSL source and the entry point names. pipelines finds every pipeline a bind group can be made for. For each producer of a pipeline it reads the descriptor object, collects the possible entry point names, and builds all combinations with nested flat_map, a closure with the move keyword so each inner closure owns its head. It then finds the shader producers and the possible WGSL texts and records a Pipeline for each combination.

resource_name names a WGSL resource kind. literal_entries reads the bind group's entries as pairs of a binding number and a resource kind, returning None if the list or any binding is computed. It strips an optional list head, checks each item is an object with a non-negative whole number binding, and requires exactly one of buffer, texture or sampler, matched with a slice pattern.

## Comparing entries with the shader
Lines: 285-317
mismatches checks the given entries against the bindings the WGSL declares for a group. It calls check_wgsl and gives up with None if the shader is invalid, because the shader check reports that. It keeps only the declared bindings of the right group that the chosen entry points use, then reports a binding that is not used, one with a different kind of resource, and one the entries leave out. The result is a Vec of problem strings.

```mermaid
sequenceDiagram
participant check
participant Trace
participant check_wgsl
check->>Trace: pipelines for the call
Trace->>check: WGSL and entry points
check->>check_wgsl: source
check_wgsl->>check: declared bindings
check->>check: compare with given entries
```

## Reporting findings
Lines: 319-373
binding_mismatches is the one function visible to the parent module. It loops over every orbital and every inline trait, skips unresolved trait references with let-else, builds the trace, and for each bind-group-create call reads the group number and the literal entries, finds the candidate pipelines, and computes the mismatches. Every non-empty result becomes an OsGrantFinding with the code BindingMismatch and the site, and it is added only if it is not already in the list. Any step that cannot be determined statically just continues, which is how the check avoids false findings.

The static checker in static_check.rs calls binding_mismatches as one of its passes, and the run-time check in the host, defined elsewhere, covers what this trace cannot follow.
