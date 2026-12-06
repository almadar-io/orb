## What this file is for
Lines: 1-46
This file draws a carousel of slides on iOS, with swipe, arrows, dots and optional autoplay. It sits in the molecules folder of the SwiftUI renderers, and the comment says a molecule is a grouped container styled by tokens only. CarouselMoleculeView is a struct that conforms to View with the props as an AnyCodable value, an onEvent closure, the theme and the reduce-motion setting from the environment.

It keeps four State values: the current index, the measured width and height, and the item count at which more slides were last requested. A GestureState named drag holds the live drag distance and resets to zero by itself when the gesture ends. A Timer publisher stored in a constant is created in the init with an interval from the autoPlayInterval prop, at least one second. Computed properties read the items, the slide change event, the loop flag, the orientation and the load-more event.

The body shows nothing when there are no items. Otherwise it draws the track with an arrows overlay and a dots overlay, and an onReceive on the autoconnected timer that moves to the next slide when autoPlay is set. onReceive runs a closure for each value a Combine publisher sends.

```mermaid
flowchart LR
A[items] --> B[track]
B --> C[arrows overlay]
B --> D[dots overlay]
E[timer] --> F[go next]
```

## Tracks and slides
Lines: 48-116
The track picks a vertical or horizontal layout. Both put every slide in a stack as wide or high as the container and move the whole stack with an offset equal to minus the index times the size, plus the live drag distance. An animation modifier animates index changes unless reduce motion is on, using a duration from the theme motion tokens. The horizontal track measures its width with a zero-height clear view and a GeometryReader in the background, and the vertical track measures inside its own GeometryReader. A DragGesture with the updating modifier writes the drag state, and onEnded moves forward or back when the drag passes a threshold from the theme spacing.

The slide method reads the template, which is the renderItem or children prop, and draws RenderChild, a view defined elsewhere, for the node at that position in an array or for a single node.

```mermaid
stateDiagram-v2
[*] --> Resting
Resting --> Dragging : drag starts
Dragging --> Resting : released below threshold
Dragging --> NextSlide : released past threshold
NextSlide --> Resting : index animates
```

## Arrows, dots and movement
Lines: 118-200
arrows draws previous and next ghost buttons, hidden at the ends unless looping, in a column or a row. The arrow method builds a ButtonRenderer with an icon, a label, the slide change event and a payload for the target slide, and its closure calls go. dots draws a circle per slide, larger and primary for the active one, with a tap that goes to that slide and accessibility labels.

target wraps the index around when looping and clamps it otherwise. payload merges the index with the configured slideChangePayload. go sets the index, sends the slide change event if one is configured and calls requestMoreIfNear. That method sends the load-more event once per page, using the requestedAt value, when the viewer comes within a number of slides from the end and the props say there is more and nothing is loading. Two guard statements exit early on each failing condition.

## The renderer entry point
Lines: 203-210
CarouselRenderer is a ViewBuilder function that wraps the molecule in AnyView, with the signature shared by every renderer in this folder, so a registry elsewhere can look it up by pattern name.
