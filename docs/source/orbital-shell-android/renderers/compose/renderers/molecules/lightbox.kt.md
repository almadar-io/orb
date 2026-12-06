## What this file is for
Lines: 1-37
This file defines LightboxRenderer, a full-width image viewer with next and previous controls, a close button, swipe gestures and captions. It is a molecule in the Android shell with the usual signature of props, modifier and onEvent.

The function reads the images array, a starting index, a close action and a local flag. The current position is held in var index by remember(start) mutableStateOf(start), Compose state that is reset whenever start changes. If isOpen is false or there are no images, an empty Box is returned. Otherwise shown is index clamped by coerceIn into the valid range, so a bad index never crashes, and image is the object at that position.

```mermaid
flowchart LR
A[images] --> B[shown index]
B --> C[image]
```

## Swipe handling
Lines: 38-55
drag is another remembered float. The swipe threshold is a density token converted to pixels with with(LocalDensity.current), which runs a block with density in scope. The Box background is the scrim color, and pointerInput keyed by shown installs detectHorizontalDragGestures. It resets drag at the start, accumulates the amount while consuming each change, and at the end moves the index by one backwards when dragged right past the threshold and forwards when dragged left, as long as a neighbour exists. Keying pointerInput on shown restarts the gesture handler when the image changes.

## Controls and captions
Lines: 56-94
The picture is drawn through ImageRenderer with contain fit. The close button is an AlmadarButton that sends closeAction through onEvent, or stays local if the local flag is set. Previous and next are AlmadarLocalButton instances that only change the index, so paging never reaches the runtime and the viewer works without kernel events. They show only when a neighbour exists.

A CompositionLocalProvider sets LocalContentColor to the background color so text reads against the dark scrim. A Column at the bottom shows a counter such as 2 / 5 when more than one image exists, and the image caption if there is one.

```mermaid
stateDiagram-v2
[*] --> Hidden
Hidden --> Open : isOpen
Open --> Open : swipe or arrow
Open --> Hidden : close event
```

The renderer registry of the shell maps the lightbox pattern to this function.
