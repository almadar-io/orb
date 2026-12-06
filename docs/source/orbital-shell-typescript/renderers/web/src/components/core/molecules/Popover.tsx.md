## What this file is for
Lines: 1-73

This file defines Popover, a floating panel that opens from a trigger by click or hover. It sits in the web renderer's molecules folder and relies on hooks and helpers from the shared core folder: usePresence for exit animation, useDialogBehavior for Escape and focus, useTapReveal for touch, and SurfaceBoundary, plus the ThemedPortal from lib.

It exports PopoverPosition and PopoverTrigger as unions of string literals, a constant HOVER_CLOSE_DELAY_MS of 150 milliseconds, and PopoverProps. INTERACTIVE_SELECTOR is a CSS selector string for controls that can take focus. PopoverProps has content, children, position, trigger, showArrow and className, plus open and onOpenChange. The comments say that when open is set the popover is controlled: the host owns visibility and the popover only reports intent.

## Placement math
Lines: 74-122

arrowClasses is a Record keyed by position, holding the Tailwind border classes that draw a triangle on the matching edge. VIEWPORT_EDGE_PADDING and TRIGGER_GAP are constants of eight pixels. Box2 is a local interface for a rectangle.

placePopover is an exported pure function. It takes the requested position, the trigger rectangle, the panel size and the viewport size, and returns the side actually used and the left and top in viewport pixels. A nested clamp closure keeps a value inside the viewport with padding. For left and right, it computes both candidate positions and tests which fit, flipping to the other side when the requested one does not fit but the other does. For top and bottom it does the same vertically, and centers on the trigger across the other axis. The doc comment says all offsets are baked into left and top so no positioning classes fight the fixed panel.

Being pure, this function is easy to unit test, since it takes numbers and returns numbers.

```mermaid
flowchart LR
A[position] --> B[placePopover]
C[Box2] --> B
D[VIEWPORT_EDGE_PADDING] --> B
E[TRIGGER_GAP] --> B
B --> F[side left top]
```

## State, timers and effects
Lines: 123-261

Popover keeps uncontrolled state in useState and derives isOpen from the open prop when it is defined. setIsOpen updates local state only in the uncontrolled case and always calls onOpenChange. It also holds the trigger rectangle, the panel size and two refs for the trigger and panel elements. usePresence keeps the panel mounted through its exit animation.

updatePosition reads getBoundingClientRect from the trigger and offsetWidth and offsetHeight from the panel. handleOpen and handleClose wrap it. Hover close uses a timer ref: scheduleHoverClose sets a timeout of the delay, cancelHoverClose clears it, and hoverOpen cancels and opens. useEffect returns cancelHoverClose as cleanup.

useDialogBehavior receives a spread that adds returnFocusRef only for click triggers, with an explanatory comment that a hover popover never takes focus.

Several effects follow. One updates the position when it opens. One runs a requestAnimationFrame loop while open that compares the trigger's top and left with the last values and calls updatePosition when they change, with cleanup that cancels the frame. One resets the measured size when the panel has fully unmounted. A layout effect without a dependency list runs after every render and corrects the stored size when it differs from the measured one, so the panel is measured before paint. A final effect adds a mousedown listener on document for click triggers and closes when the target is outside both the panel and the trigger, using Node containment checks and removing the listener on cleanup.

```mermaid
stateDiagram-v2
[*] --> scheduleHoverClose : onMouseLeave
scheduleHoverClose --> handleClose : HOVER_CLOSE_DELAY_MS
scheduleHoverClose --> hoverOpen : onMouseEnter
hoverOpen --> [*]
handleClose --> [*]
```

## Trigger wiring and accessibility
Lines: 262-353

useTapReveal opens the popover on a tap when the trigger is hover, since touch screens have no hover. handlerProps is chosen by trigger type: click uses an onClick toggle, hover uses mouse and focus handlers, the pointer down handler and a data attribute.

The code decides whether children need wrapping. React.isValidElement says whether children is an element. If it is not, the content is wrapped in a span. A layout effect searches the span for an inner interactive control with querySelector, and another sets aria-expanded, aria-haspopup and aria-controls on it directly through setAttribute. If there is no inner control, the span itself becomes a role button with tabIndex zero and a key handler for Enter and space.

React.cloneElement then adds the ref, handlers and ARIA props to the chosen element. Casts to ReactElement with an any type argument are used because the child's props are not known, and the child's own pointer down handler is chained so it still runs. This is a spot where the file gives up typing for flexibility.

## The panel and use in the crate
Lines: 354-416

The placement is computed only once a trigger rectangle exists, using window sizes with fallbacks when window is undefined. The panel is a fixed div with left and top from the placement, a max-content width, and visibility hidden until its width is measured, which avoids a flash at the wrong place. It has role dialog, an aria-label taken from string content, and hover handlers that keep it open while the pointer is inside. String content renders as Typography and other content inside SurfaceBoundary. An optional arrow uses the border classes for the chosen side.

The return is a fragment with the trigger and the panel, which goes through ThemedPortal when a document exists. The comment explains why: a transformed ancestor would become the containing block of a fixed element and shift it. Who renders Popover is defined elsewhere, and other files may reuse the exported placePopover and HOVER_CLOSE_DELAY_MS.
