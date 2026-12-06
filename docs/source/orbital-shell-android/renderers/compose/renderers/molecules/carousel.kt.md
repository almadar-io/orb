## What this file is for
Lines: 1-60

This file renders a carousel on Android: one slide at a time with arrows, dots, swipe, optional autoplay and optional loading of more items. It is a molecule renderer in the Compose shell with the usual props, Modifier and onEvent arguments.

CarouselRenderer reads the items, their total, flags for loop and vertical orientation, the slide change event and the load-more event. The slide template is the renderItem or children prop, read from the root JSON object with the elvis operator. Remembered state holds the active index, the accumulated drag distance and the size of the list when more was last requested. The swipe threshold is a spacing token converted to pixels.

goTo is a lambda taking a requested index. It wraps around when looping, or clamps with coerceIn, stores the target as active, and sends the slide change event with the index and any extra payload from the props. It also sends the load-more event when the author named one, there is more to load, nothing is loading and the target is within a set number of slides of the end. The requestedAt value makes it ask only once for each list size.

A LaunchedEffect keyed on the autoplay settings runs a loop that delays for the interval and moves to the next slide. The effect restarts when a key changes and its loop is cancelled when it leaves composition.

```mermaid
flowchart LR
A[swipe or arrow or dot] --> B[goTo]
B --> C[active index]
B --> D[slide change event]
B --> E[load more event]
```

## The slides, arrows and dots
Lines: 61-139

When there are items, the index is clamped and the previous and next availability are computed. A Box fills the width and installs a pointerInput handler keyed on the total, loop and orientation. It picks a vertical or horizontal drag detector, adds the delta, and on drag end moves one slide when the drag passed the threshold.

The current slide comes from a when over the template type: an array is indexed by the current slide, an object is used as is, and otherwise there is nothing. RenderChild draws it. Arrows are a local composable lambda that draws a ghost icon button on a translucent card, placed at the sides, or at top and bottom when vertical. The arrow action is local when no slide event is named. Dots are drawn with repeat, each a small Box that is larger and fully opaque when active, clickable with a Tab role and an accessibility label.

The pattern registry, defined elsewhere, maps the pattern name to this function.
