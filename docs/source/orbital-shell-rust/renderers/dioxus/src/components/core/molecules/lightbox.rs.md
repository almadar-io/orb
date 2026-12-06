## What this file is for
Lines: 1-29
This file renders the lightbox pattern for the Dioxus renderer: a full-screen dark overlay that shows one image at a time, with previous and next buttons, a close button, a counter and a caption. LightboxRenderer is a unit struct. LightboxProps derives Props, Clone and PartialEq, which Dioxus needs to compare props between renders.

overlay_button builds a ghost icon button spec that is absolutely positioned, with an icon, a position class and an aria-label.

## State and reading props
Lines: 31-72
Lightbox is a function component. It keeps its state in a signal made with use_signal, holding a pair: the index that the program last gave and the index the user has moved to. If the program's currentIndex differs from the stored first value, the program's value wins, so a program can still move the lightbox, while the user's own clicks move it between program updates. A tuple in a signal is a small way to detect a change of input.

When the lightbox is closed or has no images, the component returns an empty element. Otherwise the index is clamped to the last image with min, and has_prev and has_next are computed. The image source, alt and caption are read from the current image. The attributes from shared_root_attrs have role and aria-label removed, because the component sets its own.

```mermaid
stateDiagram-v2
[*] --> Image0
Image0 --> Image1 : next
Image1 --> Image0 : previous
Image1 --> Image2 : next
```

## Closing and building specs
Lines: 73-107
close_event comes from closeAction, and close is a move closure that sends it through the sink with an empty payload. The closure is cloned for the click and key handlers, which is allowed because the closure captures only Copy and cloneable data.

The close, previous and next buttons are overlay_button specs. The counter is a typography spec showing the position as a number out of the total. The caption spec is built with map on an Option, so it exists only when there is a caption.

## The markup and use
Lines: 109-176
The root div has the dialog role, aria-modal, a label and a keydown handler. A match on the key closes on Escape and moves with the arrow keys when a neighbor exists, using match guards. Clicking the dark background closes it. Each button is wrapped in a div with display contents, whose click handler stops propagation, so a click on a button does not also close the lightbox. The image is drawn in a box that also stops clicks.

LightboxRenderer implements DioxusPatternRenderer and wraps Lightbox in rsx with owned copies of props, view and registry. The registry module registers it under lightbox, and gallery patterns open it with isOpen and images props.

```mermaid
flowchart LR
A[Escape key] --> B[close event]
C[arrow keys] --> D[state set]
E[background click] --> B
```
