## What this file is for
Lines: 1-44

This module has helpers that build the canonical inline layout trait used by the std layout-shell molecules, such as the filtered list and the master-detail layout. Such a trait wraps a set of atom trait references in a render-ui effect that embeds them through slot references. The header describes the shape: it is stateless, with one state called composing, which is initial, and one INIT transition that loops back to itself and carries two effects, a fetch with success and failure emits and a render-ui for the main slot.

The header also includes a usage example with makeSlot and makeLayoutTrait. The imports are all type-only: AnyPatternConfig from the patterns folder, Trait from the trait types, and Effect, FetchEffect, RenderBinding, RenderUIEffect and UISlot from the effect types.

```mermaid
flowchart LR
A[makeSlot] --> B[makeLayoutTrait]
C[makeRenderUI] --> B
D[MakeLayoutTraitOpts] --> B
```

## Slot and render-ui helpers
Lines: 45-76

makeSlot takes a trait name and returns a string that begins with the at sign, then trait, then a dot and the name. The runtime resolves such a string to the matching trait's render-ui inline, so a pattern tree can embed another trait at that position.

makeRenderUI builds a render-ui effect. Effects are tuples, fixed-length arrays whose positions have meaning. The function takes a slot and a root that is either a pattern config, a binding string or null. It returns a three-element tuple of the literal render-ui, the slot and the root. The comment explains that the return is branched into three statements so TypeScript narrows into the correct tuple variant of the RenderUIEffect union. Null clears the slot.

A union of tuple types makes the compiler check each branch against the right arm, which is why the branches look repeated.

## The options interface
Lines: 77-130

MakeLayoutTraitOpts lists what a caller may set. The name, the linkedEntity and the renderUI pattern tree are required. The optional fields are description, fetchEntity, loadedEvent, loadFailedEvent, loadedPayloadSchema, slot and extraEffects. When fetchEntity is set, the layout fetches that entity on INIT and the two event names become required. The default loaded payload is an array of the entity, and the slot defaults to main. extraEffects are appended after the fetch and render pair.

Optional fields are marked with a question mark and may be absent, so code reading them must handle undefined.

## Building the layout trait
Lines: 131-221

makeLayoutTrait starts with the slot, defaulting to main with the nullish coalescing operator, an empty effects list, an empty emits list typed as the emits field of Trait, and event definitions that begin with INIT. The type NonNullable of the stateMachine field's events picks out the event list type from Trait without restating it.

When fetchEntity is set it throws an Error if either event name is missing. Otherwise it resolves the payload schema, pushes two internal emits for success and failure, pushes matching event definitions with names such as the entity name followed by loaded, and creates a fetch effect typed as FetchEffect with an emit map. It then pushes the render-ui effect built by makeRenderUI and any extra effects with spread.

The trait is assembled with name, an optional description, linkedEntity, emits only when non-empty, and a stateMachine of one initial state, the event definitions and a single composing to composing transition on INIT.

```mermaid
stateDiagram-v2
[*] --> composing
composing --> composing : INIT
```

## How the crate uses it
Lines: 221-221

The builders index and the main builders module re-export all four names. The std layout-shell molecules, which the header names, call makeLayoutTrait. The runtime that resolves slot strings is defined elsewhere.
