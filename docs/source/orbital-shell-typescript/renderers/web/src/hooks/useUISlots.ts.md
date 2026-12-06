## What this file is for
Lines: 1-47
This file is the slot manager of the web renderer. Traits paint content with a render-ui effect into named slots: main, sidebar, modal, drawer, overlay, center, toast, hud-top, hud-bottom and floating. This file holds the store that keeps what each slot currently shows and tells subscribers when it changes. The exported hook is useUISlotManager; components normally get the manager from a context instead.

The header explains a multi-source model. Earlier code kept one content per slot, so the last writer silently replaced another trait's frame. Now each slot keeps a record keyed by source trait, and consumers see an aggregate: one content for a single source, or a synthetic stack wrapper when two or more sources are active. This mirrors the page layout of the compiled path.

Imports bring in React hooks, a helper isNotificationSlot, the RENDERED_SLOTS list and several types from core, a logger and reconcileSlotProps from lib. A comment explains the logger: it records each write and clear so a missing log means the manager never saw the call.

## Prop and content types
Lines: 52-173
UISlot is re-exported with export type. SlotCallback is a function type taking never[] arguments. A parameter of type never[] accepts any caller shape because it is contravariant, which means a function that accepts less is assignable where more is passed. SlotPropValue is a recursive union: primitives, Date, null, undefined, a lambda tuple, a callback, a React element, a row set marker, a readonly array of itself, and an object whose values are the same type. The comment says there is no unknown escape hatch.

SlotProps is a record of those values. SlotContent holds an id, a pattern name, props which may be a bare string for a whole-slot trait embed, a priority and optional fields for auto-dismiss time, dismiss callback, source trait, node id, slot, transition event, from-state and entity. SlotRenderConfig is the input to render. SlotChangeCallback and TraitChangeCallback are the subscriber types; the second carries only new content because each trait has exactly one entry.

## The manager interface
Lines: 175-255
UISlotManager lists the manager's API. slots is a partial record of aggregate content. render returns an id. Clearing comes in four forms: by slot, by slot and source, by id and all. subscribe, hasContent and getContent read and watch slots. getTraitContent and subscribeTrait back the @trait.X binding that a TraitFrame component uses. updateTraitContent writes only the per-trait sidecar, for embedded traits whose parent layout owns the slot. setDeclaredTraitOrder, notePaint, traitPaints and subscribeTraitPaints deal with stacking order and counting transition paints.

Two sentinel constants name the default source key and the synthetic stack's trait.

```mermaid
classDiagram
UISlotManager --> SlotContent
UISlotManager --> SlotRenderConfig
SlotContent --> SlotProps
SlotProps --> SlotPropValue
```

## Defaults and aggregation
Lines: 257-347
ALL_SLOTS is the shared RENDERED_SLOTS list. DEFAULT_SLOTS and DEFAULT_SOURCES are built with reduce over that list, one entry per slot, using an empty object cast as the starting value. NO_DECLARED_ORDER is an empty Map.

aggregateSlot turns a slot's sources into one content. It sorts entries by the declared order index, with Infinity for undeclared traits, and a trailing or zero keeps equal keys stable. Zero entries give null, one gives that entry. For two or more it builds children: a string payload stays a string, because spreading a string would split it into indexed characters, and otherwise an object with the pattern as type, the props and a _sourceTrait sidecar. A long comment explains why each child needs it: otherwise the wrapper has no single owner and clicks inside could not be scoped to their trait. The result is a stack pattern, vertical with a large gap, with an id made from the writer names.

## Hook state and subscriptions
Lines: 353-451
useUISlotManager keeps canonical state in useState: a record per slot of sources. Refs hold the subscriber set, auto-dismiss timers, a per-trait index, the last write for each slot and source, trait subscribers, paint counts and paint subscribers. setDeclaredTraitOrder builds a Map from trait to position and returns early when it equals the held one, so equal orders cause no render.

slots is derived with useMemo by aggregating each slot. An effect clears timers on unmount. notifySubscribers and notifyTraitSubscribers loop over callbacks inside try and catch, so one failing subscriber does not silence the others. indexTraitRender and unindexTrait set and delete the trait's entry.

## Writing a slot
Lines: 453-613
render builds a content whose id is deterministic: slot-content then the slot and source. A comment explains that a stable id lets React reconcile the same subtree each time a ticking behavior re-emits, instead of remounting, which had caused flicker. It then skips the write altogether when nothing changed, comparing priority, pattern, event, state, entity, node and dismiss presence, and using reconcileSlotProps to compare props deeply.

For auto-dismiss, it clears any earlier timer for the id and sets a new one. The timer removes the source only if the stored content is the same object, so a newer replacement is not dismissed by an old timer. The setSources call uses a functional update. Inside it a higher-priority existing entry from the same source wins and the write is dropped with a warning. Another structural-sharing check reuses identities and bails when equal. Otherwise it stores the new content, logs a contention warning when a second writer appears, updates the trait index unless the slot is a notification slot, and notifies subscribers with the new aggregate.

```mermaid
stateDiagram-v2
[*] --> Empty
Empty --> Single : first source writes
Single --> Stacked : second source writes
Stacked --> Single : one cleared
Single --> Empty : cleared
```

## Clearing and the rest
Lines: 615-874
clear wipes every source in a slot after clearing timers, calling each onDismiss and unindexing traits. clearBySource removes one source and, when the source is absent, clears an embedded trait's sidecar when it was painted in that slot. clearById searches all slots. clearAll resets everything to DEFAULT_SOURCES.

subscribe, hasContent, getContent, getTraitContent, subscribeTrait and updateTraitContent are simple. updateTraitContent uses a per-trait id and the same bail-out check. notePaint increments a counter and calls paint subscribers; traitPaints reads it; subscribeTraitPaints follows the same add and cleanup pattern as the other subscriptions.

The hook returns one object built with useMemo, with a comment explaining that effects key on the manager and a new object each render would refire them every commit. The file ends by exporting DEFAULT_SLOTS. Other renderer code uses the manager through the UI slot context, and the circuit's useSlotFlush paints kernel effects through render and clear.
