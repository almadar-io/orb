## What this file is for
Lines: 1-47
This file turns the client effects the kernel returns into writes on UI slots. It is the one owner for how a client effect tuple becomes a slot write, and it replaced an inline function in an older hook and two copies in a preview component. It handles a bare trait reference string payload, and the navigate and navigate-back effects. Two entry points exist: flushSlot takes a grouped list of patterns for one trait and slot, and applyClientEffects takes the per trait effect list that an event response carries.

The imports bring in the row set resolver, a rows-changed notifier, a host ask answerer, React hooks, core types, paintsInTraitFrame, a logger, a lambda conversion helper and slot types. FlushSlotSource holds an optional event, state and entity. WrittenSlot is a discriminated union with kinds render, trait and clear. Its types use Parameters and ReturnType, TypeScript utility types that derive the argument types of useUISlots functions without restating them. SlotCheckpoint is a readonly Map of written slots.

## Handle and pattern unwrapping
Lines: 48-72
SlotFlushHandle is an interface of four functions: checkpoint, rollback, flushSlot and applyClientEffects. A checkpoint is a snapshot of the writes so far, and rollback undoes the writes made since. unwrapPattern takes a pattern node, a string or null. A string is a bare trait reference. Null yields an empty result. Otherwise it splits the type and children from inline props using object rest destructuring and returns a pattern type and a props object.

```mermaid
flowchart LR
A[unwrapPattern] --> B[flushSlot]
A --> C[applyClientEffects]
B --> D[UI slots]
C --> D
```

## flushSlot
Lines: 74-142
useSlotFlush keeps the latest values of its inputs in refs, assigned on every render, so the callbacks can stay identity stable while reading fresh data. writtenRef is a Map from a key of slot and trait, joined by a null character, to what was last written.

flushSlot reads the slots and embedded set. With no patterns it clears by source and records a clear entry. Otherwise it takes the last pattern, unwraps it, merges props, converts function form lambdas in the props and asks paintsInTraitFrame whether this trait paints in its own frame. An embedded trait gets updateTraitContent; others get slots.render with a config. Both record what they wrote and call notePaint when the source has an event.

## applyClientEffects
Lines: 144-203
This function loops over the tagged effects, skipping any whose trait is not mounted on this page when an activeTraits set is given; that is the client half of scoping an off page effect. It then reads the effect tuple's first element as its kind and branches. render-ui destructures the slot and pattern, clears on a null pattern, writes embedded content or renders, and notifies row sets when the effect asks for a rows-changed repaint. navigate calls the callback with route, params and crumb using optional chaining. navigate-back calls its callback. host-ask answers the ask through answerHostAsk and logs a failure in a catch handler.

## Checkpoint, rollback and the handle
Lines: 205-236
The comment says the handle must be identity stable, because a fresh object per render once refired the page INIT in a storm. checkpoint copies the map. rollback walks current writes against the checkpoint and either clears a render, warns that an embedded frame has no clear API, or re applies what was there, then restores the map. The hook returns a memoised object, and the file re-exports two types.

```mermaid
sequenceDiagram
participant K as Kernel outcome
participant F as useSlotFlush
participant S as UI slots
K->>F: client effects
F->>S: render or update
F-->>K: checkpoint for rollback
```

The page composer, defined elsewhere, calls this hook and passes its handle on to the dispatch code.
