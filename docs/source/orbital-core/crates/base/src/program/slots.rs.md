## What this file is for
Lines: 1-14
This module is the single source for what kind of UI slot a name is. A render-ui effect targets a named slot such as main, modal or toast. The canonical slot list lives in the TypeScript core package, and this Rust module mirrors it and classifies every slot into the layout role that each renderer consumes. It sits in the program part of the base crate of orbital-core.

The imports show two language ideas. A cfg attribute brings in the standard prelude only when the std feature is off, which is how a crate supports builds with and without the standard library. The schema types OrbitalSchema and TraitReference are defined elsewhere, and serde's Serialize and Deserialize are imported for the derive macros.

## Roles and slot constants
Lines: 15-63
SlotRole is a Copy enum with ten variants, one per visual treatment: Main, Sidebar, Drawer, Modal, Overlay, Toast, HudTop, HudBottom, Floating and System. It derives Debug, Clone, Copy, PartialEq, Eq, Serialize and Deserialize. Derive macros generate trait implementations at compile time; Copy lets values be duplicated by plain assignment.

Four public constants are slices of static string slices: OVERLAY_SLOTS, the slots the closed-circuit validator requires to be cleared on exit; MAIN_SLOTS; SHARED_OVERLAY_SLOTS, which sibling traits may share; and SELF_OVERLAY_PATTERN_TYPES, a mirrored list of pattern types that carry their own overlay chrome. The comments say these are mirrored constants and that a registry should hold them later, an item defined outside this file.

## Classifying a slot name
Lines: 65-104
slot_role matches on a string slice. The first arm uses a match guard, n if MAIN_SLOTS.contains, to bind the name and test a condition. Literal arms cover the named slots, and the arms with starts_with fold game sub-slots such as hud.health and overlay.dialogue into their family. The wildcard arm makes any unknown name Main.

is_portal_slot uses the matches! macro on five names. is_floating_slot calls slot_role and matches the result against several variants joined with the or pattern, so it is defined in terms of the classifier and the two cannot drift.

```mermaid
flowchart LR
A[slot_role] --> B[SlotRole]
C[is_floating_slot] --> A
D[is_portal_slot] --> E[five names]
```

## Slot transitions and open paths
Lines: 106-248
SlotTransition is a plain struct that records one transition into a non-main slot: trait name, optional linked entity, source state, event, slot and whether a guard is present. non_main_slot_transitions walks a schema, skipping any trait that is not TraitReference::Inline using let else with continue. For each transition it parses every effect with parse_effect, whose error is propagated by the question mark operator, and keeps RenderUi effects whose slot is not Main and whose content is not null. A BTreeSet removes duplicate slots and gives a stable order. The function returns Result with a LanguageDataError defined elsewhere.

ModalOpenPath describes how a slot is opened: the source trait and event, the modal trait, slot, the event fired, and an optional payload mapping. modal_open_paths first builds a HashMap index from the modal trait and its triggered event to the listens routes that feed it. A local type alias, ListenRoute, with a lifetime parameter names the tuple of borrowed strings, so the index borrows from the schema instead of cloning. Then each slot transition either fans out to every listen route found or opens directly. The last arm moves fields out of st instead of cloning, because it is the final use. listen_source_trait pulls a trait name out of a ListenSource enum with an or pattern.

```mermaid
sequenceDiagram
participant A as modal_open_paths
participant B as non_main_slot_transitions
participant C as listen index
A->>C: build routes
A->>B: ask transitions
B->>A: SlotTransition list
```

## Overlay-only traits
Lines: 250-308
overlay_only_traits returns a HashSet of trait names that render nothing in their initial state and render only into non-main slots afterwards. For each inline trait it finds the initial state with find and or_else, then scans transitions. A transition counts as initial rendering when its event is INIT and its from matches the initial state. The trait qualifies when it never rendered at start and every render slot is not Main. The comment explains why close arms that clear an overlay must not disqualify it.

## Tests and how the crate uses it
Lines: 310-488
The test module checks the five portal slots, every one of the 23 canonical slot names, the floating predicate, and that dock is both an overlay and floating slot. Two further tests build a schema from a json literal through from_json_value: one confirms that a close arm with null content is not enumerated as an open transition, the other that a modal opened from two listen routes keeps both.

Elsewhere in the crate and its renderers, slot_role and the predicates classify slots, while the planner and the render probe share non_main_slot_transitions and modal_open_paths so there is one walk instead of two.
