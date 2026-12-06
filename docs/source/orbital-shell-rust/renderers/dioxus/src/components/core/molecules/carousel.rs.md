## What this file is for
Lines: 1-26
This file renders the carousel pattern, a scrolling strip of slides with arrows, dots, keyboard control and optional autoplay. It mirrors the web Carousel component and sits in the core molecules folder of the Dioxus renderer crate. It imports Delay from the timer module, ScrollBehavior from Dioxus, a HashMap and an Rc.

CarouselRenderer is a unit struct. CarouselProps carries the props, an owned view and the registry.

## Reading props and state
Lines: 27-60
The Carousel component reads many props: the items, orientation, fullHeight, dots, arrows, loop, autoplay and interval, a slide change event and payload, and load-more settings. Several numbers are cast with as after max to avoid negatives.

State is held in signals: the active index, the last announced index, the last load-more request, a top offset in pixels, and a HashMap from slide index to its mounted element, kept in an Rc. A signal is a reactive cell, and a HashMap inside one lets the component remember DOM handles between renders.

## Callbacks
Lines: 61-107
Callback is a clonable function handle. emit_change records the announced index and sends the slide change event with the index added to the payload. go computes the target: with looping the index wraps from the ends, otherwise it is clamped. It sets the active index, emits a change, and scrolls the target slide into view in a spawned async task, logging errors with tracing.

use_future runs an async block once per component instance. When autoplay is on and there is more than one slide, it loops forever: wait for the interval, compute the next index with modulo for loops, and call go. Dioxus drops the future when the component unmounts, which ends the loop.

```mermaid
flowchart LR
A[go callback] --> B[active signal]
A --> C[emit change]
A --> D[scroll to slide]
E[autoplay future] --> A
```

## Load more and slide nodes
Lines: 108-150
use_effect runs when the signals it reads change. It asks for more slides when the user is near the end, there are more to load and none are loading. A requested_at signal remembers the total at the last request, so one request is sent per total. An early return from a closure is plain return, here with nothing.

If there are no items the function returns early with an empty element. Slides come from a render lambda found in renderItem or children, through render_item_lambda, defined elsewhere, and applied to each item with its index. The relay callback receives the arrow button events and calls go with the direction. for_source makes a view whose sink is the relay.

## Styles and arrow specs
Lines: 151-235
Class and style strings are built with format and if expressions for orientation and height. A full height vertical carousel measures its top offset to size itself to the viewport. The arrow closure builds a button spec with an action CAROUSEL_STEP and a payload with the direction. Attributes passed from the shared root attributes are filtered so role and tabindex are not overridden.

```mermaid
sequenceDiagram
participant U as User
participant A as Arrow button
participant R as Relay
participant G as go
U->>A: click
A->>R: CAROUSEL_STEP with dir
R->>G: active plus dir
```

## Markup and registration
Lines: 236-351
The root div has role region, a keyboard handler and a mount handler that measures its rectangle. The keyboard handler picks key slices by orientation, using a tuple of two slices of Key, and calls go with plus or minus one after prevent_default.

The track div handles scroll: it works out the index from the scroll position divided by the size and sets the active index, and emits a change only when the slide is settled within one pixel. Each slide div stores its mounted data in the HashMap. Arrows and dots follow, with the dots as tab elements with aria-selected. The renderer impl at the end mounts Carousel with cloned props, an owned view and a registry clone, and the registry, defined elsewhere, selects it for carousel specs.
