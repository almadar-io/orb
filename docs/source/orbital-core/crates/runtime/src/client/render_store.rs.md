## What this file is for
Lines: 1-26

This file keeps what each mounted trait last rendered, so that a change to an entity can repaint the slots that depend on it. On the web, a render-ui leaf that reads the entity, and not the payload, is treated as a marker and re-evaluated against the live entity on every paint. A kernel hands its host fully resolved content, so it has to keep the same split itself. For each rendered slot it remembers the unresolved source, the bindings it was flushed with, and the entity it was resolved against.

The method RenderStore::stale does the repainting: it re-resolves only the marker leaves against the entity as it is now. The imports show the dependencies. They include EvalError and Value from the base crate, BindingContext and get_operator from the evaluator, a row_sets_in helper from a sibling module, and Arc and ordered collections from std.

CONFIG_HOPS is a constant that bounds how many at-config forwards are followed when looking for an entity leaf. A knob can forward to another knob, and the bound stops a knob that forwards to itself from looping forever.

## RenderedSlot and Reads
Lines: 27-149

RenderedSlot is a private struct with the slot name, the unresolved source, an Arc of the BindingContext it was flushed with, a SharedEntity, the resolved content, the row-set references that content carries, a dirty flag for rows, and a Reads value. Sharing the context through Arc means several slots can hold one copy without cloning it, and the last owner frees it.

Reads is an enum with two variants: All, for a leaf that reads the whole entity, and Fields, holding a BTreeSet of field names. Its methods use match on tuples. union merges two Fields sets and falls back to All otherwise. changed compares a before and a now value, either through equals_sharing for All or field by field for Fields. A nested fn inside the method is a helper scoped to that method, with a lifetime parameter v that ties the returned reference to the input value.

entity_reads walks a source value the same way resolve_deferred does and works out which fields it reads. For a string it checks whether the value is a marker, follows a config forward within the hop bound, or reads nothing. For an array it looks at the head as an operator name. A fn lambda is left for the renderer, a known operator is a marker or not, and any other array is folded with union over its items. fields_named scans a string for the at-entity token and collects the field name that follows, returning All for a bare token or an index.

```mermaid
classDiagram
RenderedSlot --> Reads : reads
Reads <|-- All
Reads <|-- Fields
RenderedSlot --> BindingContext : flushed
```

## The store and its record method
Lines: 151-255

Instance is a type alias for a pair of trait name and entity id. Repaint is a crate-visible struct with a slot, the new content, and a flag saying the rows changed. RepaintFault is a public struct for a slot whose repaint failed to resolve, which then keeps its last paint, as the comment says in reference to a gap code. Stale is an alias for a tuple of trait name, entity id, repaints and faults.

RenderStore derives Debug and Default and holds five maps and sets: the instances with their slots, host_paints, guest_view_traits, rows_written and maps. The maps field keeps the map memo for each slot, which lets a repaint skip rows that did not change. A free function holds_guest_view recurses through a value to find a node whose type is guest-view.

The record method takes a transition's render-ui effects as tuples of slot, source, resolved content and an optional local scope. It builds one shared Arc of the flushed context, and finds or creates the instance entry with entry and or_default. For each render it removes any host paint, shares allocations with the previous source, drops the old slot, and, for a null source, clears the slot and its memo. Otherwise it pushes a new RenderedSlot. If the instance ends up empty it is removed, and the guest-view set is refreshed.

## Sharing, painting and forgetting
Lines: 256-404

share_with_previous and share_source_with_previous return the new value with every part equal to the previous one handed back as the same allocation, through shared_with. A later stage can then skip an unchanged part by comparing identity. map_memo returns the memo a slot resolves under and begins a render on it, taking the lock on a shared handle.

shows_guest_view and refresh_guest_views keep a set of traits whose shown content holds a guest-view. held returns what a trait last painted on each slot. shown adds the host's own paints. host_painted records content the host painted from a server leg, replacing whatever the kernel rendered there, and a null clears the slot. The code uses Option::filter to treat null as none.

forget_slot, forget_traits and clear drop state. forget_traits takes an impl IntoIterator of string references with a lifetime parameter, so callers can pass an array, a set or any iterator. mark_rows_changed records written entity types and flags slots holding a row-set reference to one of them. take_rows_written uses std::mem::take to hand out the set and leave an empty one behind, which moves ownership without cloning.

```mermaid
sequenceDiagram
participant K as Kernel
participant S as RenderStore
participant H as Host
K->>S: record
K->>S: mark_rows_changed
H->>S: host_painted
S-->>H: held and shown
```

## stale and resolve_deferred
Lines: 406-579

stale is the heart of the file. It takes four closures as impl Fn parameters: reads_live says whether the client owns an instance's entity bindings, entity_now reads the current entity or answers None when nothing was written, and rebind_user rebuilds a context for a new user. user_now is the session's user value. Taking closures keeps the store free of kernel types.

For each instance it picks the slots that need work: those whose user changed, or whose rows are dirty, or whose read fields changed. For each it may rebind the user, then it builds a live context with the new entity and a memo, and calls resolve_deferred. A failure is pushed as a RepaintFault and the loop continues, so the slot keeps its previous paint. A success is shared with the old resolved value, and a Repaint is pushed only when the allocation differs or the rows changed. The store updates itself to what it returns, so a second call with nothing new returns nothing.

same_allocation compares by identity for objects and arrays and by pointer for strings. holds_token checks that a name like at-entity is a whole path root, followed by a dot, a bracket or the end. is_marker says a leaf reads the entity and no payload. resolve_deferred splits the work the same way the web does. Marker leaves are read against the live context and everything else against the flushed one. It returns Result, uses the question mark operator to propagate EvalError, and collects an iterator of Results into a Result of a collection.

```mermaid
flowchart LR
A[stale] --> B[pick changed slots]
B --> C[resolve_deferred]
C --> D[live context]
C --> E[flushed context]
D --> F[Repaint]
```

## The tests
Lines: 581-900

The test module has helpers ctx and val that build contexts and values from JSON. The first tests check holds_token and that, with the same entity on both sides, the split walk equals plain resolution. Others check that an unset config knob is an absent prop in a repaint just as in the first paint, that an entity-only leaf follows the live entity, and that a leaf that also reads the payload stays at the flushed entity.

More tests cover a config forward that uncovers an entity leaf, a self-forwarding knob that terminates thanks to the hop bound, and a render lambda that is left for the renderer. The allocation tests check that a repaint keeps the allocation of every part the change did not touch.

The map memo test counts computed and reused rows across a repaint and across steps, and shows that a cleared slot keeps nothing. The reads tests check which fields are named, that a change to an unread field does not repaint, and that an unwritten instance is not read yet a new user still repaints it.

## The last tests and how the crate uses the store
Lines: 901-934

The final tests check three things. A trait the client does not own is skipped, because reads_live answers false. A null source clears its slot, so no repaint follows. Forgetting a trait drops only that trait, and the other still repaints.

RenderStore and Repaint are crate-visible, so only the runtime's own kernel code uses them. The kernel and client core record each transition's renders, call stale when entities change, and send the resulting repaints to the host. Those callers are defined elsewhere in the crate.
