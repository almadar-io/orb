## What this file is for
Lines: 1-22
This file renders the guest-view pattern for the Dioxus renderer. A guest view shows the paint of another program, called the guest, inside the page of an opener. The header comments say the guest, source and deliver props are routing data that the kernel reads and that the renderer never shows or emits. Each guest paint is scoped to the guest trait that drew it, so a control inside dispatches an event named after its painter, and the kernel delivers it to the opener as the view's deliver event.

GuestViewRenderer is a unit struct with an associated constant NAME. guest_event joins a painter name and an event name with a dot, which is the scoped event name the opener sees.

## Reading the guest's data
Lines: 24-65
guest_trait_content builds a ValueMap from the paints array. For each paint with a trait name and non-null content it inserts the content under the trait name. This map is what an at-trait reference inside the guest's content resolves to, so the guest never reads the host's traits. into_iter and flatten turn an Option of an array into a plain loop, with no branch for the missing case.

guest_source reads the page-root trait name, only when it is a non-empty string. guest_roots reads the list of root traits that painted the children, in order. child_painter picks the trait a child is scoped to, with a lifetime a that ties the returned string slice to the inputs: the embed's own painter, else the root with that index. paints_in_slot says whether a paint draws in a slot, which is true unless it is embedded, with toast as an exception.

```mermaid
flowchart LR
A[paints] --> B[guest_trait_content]
A --> C[slot_paints]
D[source] --> E[guest_source]
F[roots] --> G[guest_roots]
```

## Slots and frames
Lines: 67-119
slot_frame matches on the role of a slot, using slot_role and SlotRole from orbital_core, and returns the class string of the contained frame, or None for a slot the view draws no frame for. A tuple match with patterns such as (SlotRole::Modal, "modal") tests two facts at once.

slot_spec decides what a slot paint is drawn as. Patterns that already bring their own overlay, which a list from orbital_core names, are kept and marked contained. Other modal or drawer content is wrapped in a contained modal or drawer spec through a closure called wrapped. slot_paints collects the paints outside the main slot, in painting order, as tuples of slot, painter and content. filter_map with the question mark skips any paint that lacks a slot, trait or non-null content.

## The render method
Lines: 121-183
render builds the guest content and source, copies the opener's sink and defines a closure scoped, which returns an EventSink that renames each event with the painter name before sending it to the opener. A SourceSinkFactory callback hands out a scoped sink for any painter, and falls back to the root trait.

A new DioxusView is built by hand for the guest, with its own trait content, source trait and sinks, and the other fields copied from the host view. Children are drawn with the guest view, each scoped to its painter. Each slot paint is drawn inside a div with a slot id and frame classes. A string paint is rendered as a node, and any other paint goes through slot_spec and the registry.

```mermaid
sequenceDiagram
participant C as guest control
participant S as scoped sink
participant O as opener sink
C->>S: ADD
S->>O: Home.ADD
```

## Tests and use
Lines: 185-253
Unit tests build a props Value from JSON with serde_json. They check that events use the painter name, that embedded traits resolve against the guest's paints, that a cleared paint is absent, that each root child is scoped to its own root, and that a drawer pattern in the drawer slot is painted once. Control cases show the opposite behavior.

## Document tests and how the crate uses the file
Lines: 255-387
A second test module is compiled only for native test builds. It builds a real document with blitz and dioxus_native, renders a page with a host button and a guest view, and simulates mouse events. It checks that the guest's modal and toast paint inside the view, that a click on a guest control reaches the opener as Home.ADD, and that a slot paint is scoped to its own trait. thread_local statics collect the events for each test, and a lock guards the global event converter.

The registry module registers GuestViewRenderer under guest-view. The kernel, which lives elsewhere, decides what to deliver and when, and this file only paints the guest's output and renames its events.
