## What this file is for
Lines: 1-23
This file is the Dioxus renderer for the sequence-bar pattern, a row of numbered slots into which a player drops actions to build a sequence. It lives in the game molecules folder of the Dioxus renderer in the Rust shell. It builds slot descriptions and hands each one to render_slot, a function from the sibling trait_slot module, which is defined elsewhere.

The imports bring in merge_class_name, render_slot, shared_root_attrs, the registry, the renderer trait and view, the Dioxus prelude, helpers and Value and ValueMap. SequenceBarRenderer is a unit struct with the pattern name sequence-bar.

```mermaid
flowchart LR
A[SequenceBarRenderer] --> B[slot ValueMap]
B --> C[render_slot]
C --> D[Element row]
```

## Reading props
Lines: 24-41
The render method reads the slots, the per-slot feedback, the maximum number of slots, the playing flag and the current step. The maximum is clamped to zero or more and cast to usize, so a negative number cannot wrap. The current step defaults to minus one and is cast to isize, so it can be compared with an index. Optional size and labels, a colour map and four event names are read. Empty event names are filtered out with filter on the Option, so an empty string counts as no event.

## Building the slots
Lines: 42-89
A range from zero to the maximum is mapped to a Vec of pairs of an index and an Element. For each index the slot content is taken with get and filtered so that Null counts as empty. A ValueMap describes the slot: a one-based number, a locked flag that equals playing, a selected flag when the index equals the current step and a draggable flag that is true when not playing and the slot has an item.

When an item exists it is added as equippedItem, along with the remove events. The drop events, size, labels, colour map and the feedback for that index are added when present. render_slot is called with that map, the one-based number, the view and the registry, and the result is paired with the index. The map and collect produce the Vec in one pass.

## Markup and crate use
Lines: 90-104
The rsx draws a flex div with shared root attributes. A for loop goes over the pairs by value with into_iter. Before every slot except the first, a small arrow span is drawn. Its class is primary for steps that have been reached, meaning the index is at or below the current step, and muted otherwise. This gives a progress effect while a sequence plays. Each slot element follows.

The game registry registers this renderer by its name, and the slot drawing itself, including drag and drop, lives in trait_slot.

```mermaid
stateDiagram-v2
[*] --> Editing
Editing --> Playing : playing true
Playing --> Editing : playing false
Playing --> Playing : current step moves
```
