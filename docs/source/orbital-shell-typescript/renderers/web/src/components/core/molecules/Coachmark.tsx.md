## What this file is for
Lines: 1-54
Coachmark is a molecule for onboarding hints. The header says it is a controlled popover that points at an element it does not own, such as a tab button or a canvas node, found through a ref, a CSS selector or a DOMRect. Unlike a Popover, it is driven by an open prop and does not wrap its own trigger. It is drawn into the shared portal root so that it escapes transform contexts in the canvas.

Imports include React hooks, atoms, the useTranslate hook, ThemedPortal from lib, and A11yProps. CoachmarkPlacement is a union of four sides. CoachmarkAnchor is a union of a ref object, a string selector or a DOMRect, which lets the caller choose how to point.

CoachmarkProps extends A11yProps. open and anchor are required, with a placement, a title, children, a required onDismiss, optional primary and secondary actions with labels, a showBeacon flag, fallbackCentered and className. The comment on fallbackCentered explains it guarantees the dismiss control is always reachable even if the anchor is missing, so a user is never trapped behind a dimmed backdrop.

```mermaid
classDiagram
CoachmarkProps --|> A11yProps
CoachmarkProps --> CoachmarkAnchor : anchor
CoachmarkProps --> CoachmarkPlacement : placement
Coachmark --> CoachmarkProps
```

## Finding and tracking the anchor
Lines: 56-110
GAP and EDGE are pixel constants. resolveAnchorRect narrows the union: a string is looked up with document.querySelector, a DOMRect is returned as it is by an instanceof check, and a ref is read through its current field with optional chaining. Each path ends with null when nothing is found.

useAnchorRect is an exported custom hook that keeps the live rectangle in state while active. read is a memoised function. The effect updates the rectangle at once, then listens to scroll in the capture phase, so scrolls inside any container count, and to resize. It also polls with requestAnimationFrame for up to 40 tries when the first read finds nothing, so a selector that appears just after activation, such as a freshly shown tab, still resolves. The cleanup removes both listeners and cancels the pending frame.

## Placing the card
Lines: 112-143
placeCard takes a placement, the anchor rectangle and the card size, and returns a top and left. It reads the viewport size with a fallback when window is missing. A switch computes the position for top, left, right and bottom, with bottom as the default case that also catches unknown values. Then the result is clamped with Math.max and Math.min so the card stays EDGE pixels inside the viewport. It is a pure function, so it is easy to test.

## The component
Lines: 145-201
Coachmark uses a ref to the card, the anchor rectangle from the hook, and a position state. centered is true when open without a rectangle and fallbackCentered is on. A useLayoutEffect measures the card after render with offsetWidth and offsetHeight and sets the position through placeCard. useLayoutEffect runs before the browser paints, which avoids a flash at the wrong place. A second effect listens for the Escape key while open and calls onDismiss, with a comment that a coachmark must never trap focus or the screen.

The component returns null when closed, when there is no document, or when there is no rectangle and no centered fallback. The card style is a centered transform, the computed position, or a far off screen position before the first measurement, so the card can be measured without being seen.

```mermaid
sequenceDiagram
participant C as Coachmark
participant H as useAnchorRect
participant P as placeCard
C->>H: anchor and open
H->>C: rect
C->>P: placement rect size
P->>C: top and left
```

## The markup and the portal
Lines: 203-279
The card is a Box with role dialog and an aria-label from the props or the title, fixed positioning, opacity zero until positioned and a transition. A ghost close Button with a translated label sits in the corner. The title, the children and an optional footer follow. The footer shows a ghost secondary Button and a primary Button, whose labels default to translated skip and got it texts.

The beacon is a fixed dot placed over the centre of the anchor, using an animate-ping span for the pulse, hidden from assistive tools. The return value wraps the beacon and card in ThemedPortal. displayName closes the file.

## How the rest of the crate uses it
Lines: 279-279
The header names OnboardingSpotlight as a user of fallbackCentered, and the useAnchorRect hook is exported for other components that need to track an element. ThemedPortal is defined elsewhere in lib.
