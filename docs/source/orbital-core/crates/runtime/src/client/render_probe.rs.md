## What this file is for
Lines: 1-61

This file is the second verification layer, the client render contract, and it is renderer-neutral. It runs the shared client circuit, called ClientCore, against a bridge with no window. Then it checks what every renderer must do. The renderer under test only answers two questions: which patterns it draws, and how a game canvas paints.

The module comment lists five checks: renderer_coverage, trait_bindings_resolved, entity_data_bound, game_canvas_renders and overlay_slots_render. Each one becomes a verdict in a RenderReport. The imports pull in the bridge types, ClientCore, the trait_ref_name helper from the recurse module, and the program_machine types such as RenderedNode and RenderedSlot.

GameCanvasOutcome is an enum with Pass, Fail carrying a String, and Skip carrying a String. It derives serde traits with camelCase renaming, so it can cross a wire. Skip exists because an environment with no GPU is inconclusive, not a failure.

RenderTarget is a trait with one required method, supports, and two provided methods. A provided method has a default body that an implementor may override. is_stub defaults to false, and probe_game_canvas defaults to Skip with a message. A new renderer only has to say which patterns it supports.

```mermaid
classDiagram
RenderTarget <|-- TestTarget
RenderTarget --> GameCanvasOutcome : probe_game_canvas
GameCanvasOutcome <|-- Pass
GameCanvasOutcome <|-- Fail
GameCanvasOutcome <|-- Skip
```

## Resolving the trait scope
Lines: 62-137

inline_traits walks every orbital and keeps the trait references that are the Inline variant. It uses flat_map to join the nested lists and filter_map with a match to drop the other variants. It returns a Vec of references into the schema, with the lifetime tied to the borrowed schema by elision.

resolve_trait_names handles the --trait option. A trait can be known by its compiled name or by the bare name it was authored under, held in source_behavior.original_name. The function checks both, uses is_some_and on the Option, and keeps resolved names unique in first-match order. When a name matches nothing, it returns Err with a message listing the available names, sorted and deduplicated. dedup_sorted is a small helper that takes a Vec by value and returns it sorted.

probe_kernel builds a KernelBridge from a clone of the schema and wraps it in an Arc as a trait object, dyn ServerBridge. The probe function is a short wrapper that calls probe_with with that kernel factory.

## probe_with, the main walk
Lines: 138-331

probe_with is generic over a closure type F with the bound Fn from schema and index to a Result of an Arc of a ServerBridge. The where clause states the bound. The closure builds a fresh bridge per orbital, because a shared kernel would carry state between orbitals.

The function first resolves the trait names. It uses Option::transpose to turn an Option of Result into a Result of Option, so the question mark can propagate the error. It then builds a scope set of names. A local closure build_app creates a ClientCore, selects the orbital, runs INIT for all traits and settles the circuit eight times.

The facts are gathered in passes. ProgramFacts computes the union of trait content across orbitals. Pass 2 then walks every populated slot of each orbital, except the system slot, which only holds invisible listeners. For each slot it asks facts.slot_nodes for the rendered nodes and hands them to judge_nodes.

Pass 3 drives every transition that opens a non-main slot, such as a modal or drawer. It finds the orbital that owns the source trait and builds a payload from stored rows. It then drives the source event and checks that the target slot filled. A slot that did not open is logged at debug level and skipped as inconclusive, since a guard or a from-state may explain it. A slot that opened is judged like the others.

At the end the function builds five verdicts using the offenders helper and returns a RenderReport. The offenders helper makes a RenderVerdict with passed set to false and the list of offenders, and the comment says the judging happens later in orb verify.

```mermaid
flowchart LR
A[probe] --> B[probe_with]
B --> C[ProgramFacts]
B --> D[Pass 2 slots]
B --> E[Pass 3 overlays]
D --> F[judge_nodes]
E --> F
```

## ProgramFacts and played_render_facts
Lines: 343-542

ProgramFacts holds three sets: gated, the entities with a declared read policy; linked_entity, a map from trait name to its entity; and overlay_only, the traits that render only after an overlay opens. Its new constructor builds them with iterator chains. It uses std::iter::once and chain to treat the main entity and the auxiliary entities as one stream. The match on EntityRef keeps only inline entities. The overlay_only set comes from a function in the slots module of the base crate, and its error is turned into a String with the error's code.

trait_union initialises every orbital and merges their trait content with entry and or_insert_with, so the first write wins. It takes the build function as a dyn Fn reference, a trait object borrowed for the call. Then slot_nodes builds an AccessScope and calls node_facts to collect the nodes of one slot.

played_render_facts is a second public entry. It plays one request: it finds the trait's orbital, builds the app, and, unless the event is INIT with no seeded entity, seeds the trait's from-state and entity through the bridge and drives the event. It then reports each non-system slot that the trait filled as a RenderedSlot. It can attach the props and any repaint fault when with_props is set. The bool then method turns the condition into an Option, and flatten collapses the nested Option. An embedded trait's main render is held for its host, so a separate step reports it as its own main slot. The allow attribute for too_many_arguments silences a clippy lint.

```mermaid
sequenceDiagram
participant P as played_render_facts
participant B as Bridge
participant A as ClientCore
P->>B: seed_trait
P->>A: drive_blocking
A-->>P: ui_slots
P-->>P: RenderedSlot list
```

## The tree walk
Lines: 544-781

Two constants name the patterns that matter. ENTITY_BOUND_PATTERNS lists data-grid, table-view and data-list. GAME_CANVAS_PATTERNS lists game-canvas-2d and mini-map. Both are static slices of string slices.

owner_entity finds the entity a slot is bound to through the sourceTrait stamped on its props. Its lifetime parameter a ties the returned reference to the linked_entity map, not to the props. AccessScope is a small Copy struct of three references. Its explains method says whether an entity's own read policy can account for an empty list, and descend re-attributes the owner when the walk enters another trait's content. It uses struct update syntax, the dots followed by star self, to copy the other fields. FactCx bundles what every node of a walk is read against.

node_facts walks the tree in pre-order. The in_scope flag is sticky: once true, every descendant stays true. For each child, a draw host skips neutral drawable children, because it paints them itself. A string child is a trait reference. The function records a TraitRef and, the first time a trait is seen, recurses into its resolved content. The visited set stops repeats. Other children recurse directly.

node_fact builds one RenderedNode. A pattern that starts with at is dynamic, so it is not treated as a missing renderer. For entity-bound patterns, a match on the entity prop yields one of the EntityBindingKind variants: Absent, Inline, PayloadUnresolved, ContextUnresolved, Named or Malformed. It also runs the game canvas probe and records failures.

## Judging nodes and the tests begin
Lines: 783-900

Findings is a Default struct of four lists: stubbed, unresolved, unbound and access_scoped_empty. judge_nodes reads each node. A non-dynamic, unsupported node goes to the unreal list, or to stubbed when the target declares a stub. A match on binding kind sends an empty Inline or Named binding to access_scoped_empty when the read policy explains it, and to unbound otherwise. A PayloadUnresolved binding is always unbound. The final arm lists every remaining variant by name, so adding a variant to the enum forces a compile error here. Unresolved trait references that are not overlay-only are collected as misses.

The test module starts with a Target struct holding two static slices and an impl of RenderTarget. A helper builds a one-orbital program from a JSON value. The first tests check that a supported pattern passes coverage and that a pattern the renderer lacks fails it.

## The tests on facts and scope
Lines: 901-1203

The next tests check that a stubbed pattern is reported but not failed, and a facts_of helper builds a FactCx by hand and calls node_facts directly. This shows how the pieces can be tested without a kernel. The entity test lists every binding kind in one tree and asserts the exact tuple for each. It then runs judge_nodes and asserts which entries land in unbound and which in access_scoped_empty.

Another test, tagged with a gap code, checks that a reference to a trait that rendered null counts as resolved while a never-rendered one does not. A third test checks node facts for coverage, stubs, dynamic patterns and trait references, including the rule that an overlay-only embed is not a miss. The played-step test seeds a stored row through the bridge and checks the slot, owner and row count, and it checks that an unknown trait name is refused.

```mermaid
stateDiagram-v2
[*] --> Seeded
Seeded --> Driven : drive_blocking
Driven --> Settled : settle
Settled --> Reported : slots collected
```

## Seeding, translation and embedding tests
Lines: 1204-1353

show_program builds a program whose SHOW event only fires from an armed state. The seed tests check that the request's entity and from-state are applied as a real step does, that a missing seed falls back to the declared default, and that an event the from-state does not handle paints nothing.

The translated tests check that render props hold the text from the program's message catalog in its first declared locale, and that without a catalog the value is null. They also check this for an embedded trait. The embedded_program helper builds a shell trait that embeds NotesView by a trait reference, and the test checks that the embedded trait's main render is reported as its own main slot, with a control for the non-embedded case.

## Props, faults and the closing tests
Lines: 1354-1473

effects_program builds a program from any list of effects, and a facts helper plays INIT. The render props tests show that a prop reading the entity sees the value after a set effect, that a let binding computes a value, and that array filter shows the filtered items. A control test shows that without props requested, the slot has neither props nor fault, and the serialized slot carries only the four node-fact keys.

One test feeds an EventResponse with a repaint-failed rejection into process_response and checks that the typed fault appears on the slot. A later paint clears it. Another test uses a render-ui whose props fail to evaluate and asserts that no slot is painted, citing the rule EXEC-STEP-7. The last test checks that an unknown trait scope is refused with the listed message.

Elsewhere in the crate, the command that verifies a program calls probe or probe_with with a real renderer as the RenderTarget, and the resulting RenderReport is judged by std-render-report. That caller is defined outside this file.
