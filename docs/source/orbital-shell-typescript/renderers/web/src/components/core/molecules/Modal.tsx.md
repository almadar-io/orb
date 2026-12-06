## What this file is for
Lines: 1-37

This file defines the Modal molecule, a dialog with an overlay, header, scrolling content and footer. It lives in the web renderer's molecules folder and builds on atoms such as Box, Button, Dialog and Typography, plus hooks and a portal helper from the shared core and lib folders.

Most imports are values, but EventEmit and A11yProps arrive through import type, so they vanish after compilation. actionTestId comes from the core package and is used later to build a stable test id.

ModalSize is a union of string literals for content scale. ModalLook is a second union for visual treatment: centered-card, top-sheet, side-drawer and full-screen. The comment says the two are orthogonal, meaning any size can be combined with any look.

## The props interface
Lines: 38-70

ModalProps extends A11yProps and lists everything a caller may set. Most fields are optional with a question mark. isOpen defaults to true because a slot wrapper renders the modal only when it should be shown. onClose is injected by that wrapper. onExited fires after the exit animation, and the JSDoc tag at-notification marks it as an event that tells the host something rather than asking it to do something.

closeEvent has the type EventEmit of a record whose values are never, a TypeScript trick for an empty payload. The contained flag means the modal renders inside the nearest positioned ancestor, for preview frames, instead of over the whole window.

```mermaid
classDiagram
ModalProps <|-- A11yProps
ModalProps --> ModalSize : size
ModalProps --> ModalLook : look
ModalProps --> EventEmit : closeEvent
```

## Style tables
Lines: 71-103

Three constant lookup tables are typed as Record keyed by a union. Record<ModalSize, string> forces the object to have exactly one entry per size, so adding a size without a class is a compile error. sizeClasses sets a maximum width. minWidthClasses sets a floor with a CSS min function that caps it at one hundred percent, and the max-sm variant drops the floor on phones. The comment says these stay as Tailwind classes, not inline styles, so media-query overrides can win. lookStyles holds a delta for each non-default look, and centered-card is an empty string because the base already looks like that.

## State, effects and presence
Lines: 104-188

Modal is a React.FC with destructured defaults. It reads the event bus, a translate function and a media query that decides whether to show a mobile bottom sheet. useRef holds mutable values that do not trigger a render: the dialog element, the layer element, and the drag start position. useId makes a unique id for the title. useState holds dragY.

usePresence keeps the dialog mounted through the exit animation and returns mounted, exiting, a class name and an animation-end handler. The element is not removed until the animation ends.

emitClose emits a UI: event when closeEvent is set, then calls onClose. useDialogBehavior wires Escape handling and focus around the dialog element.

The first useEffect, for contained mode, walks up through parent elements and sets overflowY to hidden on every scrolling ancestor, saving each previous value in an array of tuples. The function it returns is a cleanup, which React runs when dependencies change or the component unmounts, and it restores the saved values. The second effect locks body scroll for the non-contained case, again with a cleanup.

useVisibleBand finds the part of a tall contained frame that is on screen. Two early returns bail out when there is no document, which protects server rendering, or when the modal is not mounted. Animation classes are then chosen from presence state, and handleOverlayClick closes only when the click target is the backdrop itself.

```mermaid
stateDiagram-v2
[*] --> mounted : isOpen true
mounted --> exiting : isOpen false
exiting --> [*] : onExited
```

## Building the dialog
Lines: 189-309

placement picks flex alignment for a sheet, full screen, or the normal case. The Dialog element is open all the time here because mounting is controlled by presence. Its className is composed with cn, a class-joining helper, from the base frame, size tables, max height, the sheet overrides, the look delta, the caller's class and the animation. Spreading domPassthrough of rest forwards only allowed DOM attributes. The aria-labelledby attribute is added through a conditional spread that evaluates to false when there is no title.

Inside the dialog there is a drag handle for the bottom sheet. Pointer handlers use setPointerCapture so the drag keeps tracking when the pointer leaves the element. A drag beyond 100 pixels closes it. The header shows the title as an h2 and a close Button whose data-event and data-testid come from actionTestId. The content area wraps children in SurfaceBoundary, defined elsewhere, and the footer renders only when given.

## The layer and how the crate uses it
Lines: 310-337

layer is the backdrop div. It is absolute in contained mode and fixed otherwise, with scrim color and the overlay animation. Contained mode adds an inner band div positioned from the visible band.

The component returns the layer directly when contained, and wraps it in ThemedPortal otherwise. A portal renders children into a different DOM node, here a theme-synced root, so the dialog escapes parent stacking and overflow while keeping the theme.

Who mounts Modal is defined elsewhere. From this file, a slot wrapper supplies isOpen and onClose, and the closeEvent prop lets a trait close the modal through the event bus.

```mermaid
flowchart LR
A[Modal] -->|not contained| B[ThemedPortal]
B --> C[layer]
C --> D[Dialog]
D --> E[SurfaceBoundary]
```
