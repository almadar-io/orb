## What this file is for
Lines: 1-34
This module is about call-site payload capture: which embedded child traits a transition must re-render under its own payload. A child trait produced by hoisting JSX reads @callsitePayload.field, the payload of the transition that composed it through @trait.Child in a render-ui. A child renders once, at its own lifecycle event, and never again. So after the composing transition, the server fires the child's lifecycle arm again under the composing payload. This file is the static half of that: the adjacency between traits, the children a set of fired effects compose, and the lifecycle event a repaint may use. The header names its JavaScript twin.

It sits in the kernel module directory but is not declared private from the parent file in the lines shown; kernel.rs imports it by name. The first lines set three string prefix constants, a list of three lifecycle event names tried in order, and the alias Names for a Vec of String that keeps first-seen order. add pushes a name only if it is not already present, which is a linear check but keeps insertion order, which a set would lose. as_json turns any Serialize value into serde_json, using unwrap_or to fall back to Null.

## Scanning JSON for references
Lines: 36-93
The next functions are small recursive walkers over serde_json::Value, each using a match on the String, Array and Object variants. trait_refs finds strings that start with @trait. and records the name before the next dot. config_keys does the same for @config. prefixes. contains_prefixed answers whether any string starts with a given prefix, using any on arrays and objects. The two public functions config_references_callsite_payload and references_callsite_payload use it to ask whether a resolved config, or a trait's config or state machine, reads @callsitePayload.

embedded_trait_refs is pub(crate) and returns the refs part of a scan. TraitScan is a Debug, Clone and Default struct with refs and a boolean. scan converts the config and state machine to JSON once, collects trait references, removes the trait's own name with retain, and records whether the callsite payload is read. Doing one JSON reading for several answers is the point of the struct: registration reads a trait's body once.

```mermaid
flowchart LR
A[TraitDefinition] --> B[scan]
B --> C[TraitScan refs]
B --> D[callsite_payload flag]
```

## Embedding states and rendering
Lines: 118-155
embedding_states finds the states a trait shows a child in. It first notes the config keys whose field value names the child. Then for each transition it looks for @trait references in the effects or for @config keys that are among those config keys, and records the transition's target state. The result is in declaration order. renders answers whether any transition paints a slot. It defines an inner function named paints inside the function, which is how Rust scopes a helper to one use, and recurses through arrays and objects looking for a render-ui head.

## Which children need a repaint
Lines: 157-219
capture_children takes a slice of trait definitions from one orbital and returns a map from each referrer to the children whose subtrees need re-rendering. The comment says one orbital's traits are used, so same-named traits of sibling orbitals do not alias. It scans each trait, then calls capture_children_scanned, which takes already scanned traits. Inside, an inner function reaches_capture does a depth-first search with a seen set to avoid cycles: a child qualifies if it reads the call-site payload or any of its own children reach one. The insert method of the HashSet returns false when the name is already there, which is the cycle guard.

embedded_by_effects returns the children some fired effects compose, directly or through a @config key whose value on the trait holds @trait.X. It collects references from the effects, then follows each config key to its field.

## Repaint lifecycle event
Lines: 221-245
repaint_lifecycle_event returns an Option of a static string. For each of INIT, LOAD and $MOUNT it finds the arms from the current state. If none, it tries the next event. The first event with arms decides: the repaint is allowed only if every arm stays in the state and all its effects are render-ui. The method then_some turns that boolean into Some of the event or None. The comment explains the reason: a repaint must never move a trait or reload it.

## Tests and use in the crate
Lines: 247-355
The tests build trait definitions from JSON with the json macro and from_json_value, through small helper functions named def, host and child. They check that a child reading the capture is a capture child of its referrer, that one that does not is not, that a pass-through to a capturing descendant counts, that composed children come from the effects and from a rendered config knob, and that a repaint uses a stay-and-render arm but never one that moves or reloads. In the rest of the crate, the kernel registration code calls scan and capture_children_scanned, and the cascade code calls embedded_by_effects and repaint_lifecycle_event when it queues a RepaintJob.
