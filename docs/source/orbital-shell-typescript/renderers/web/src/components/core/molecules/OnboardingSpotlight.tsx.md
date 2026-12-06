## What this file is for
Lines: 1-35

This file defines OnboardingSpotlight, a first-run tour. It dims the page, leaves a hole around the element for the current step, and shows a Coachmark bubble with Next and Skip buttons. It sits in the web renderer's molecules folder and reuses the Coachmark molecule from a sibling file, along with its useAnchorRect hook and its anchor and placement types.

The import uses an inline type modifier, so CoachmarkAnchor and CoachmarkPlacement are imported as types alongside the runtime Coachmark and useAnchorRect names in one statement.

SpotlightStep is an interface with an anchor, an optional placement, a title and a body. OnboardingSpotlightProps holds the steps array, a stepIndex, three callbacks onNext, onSkip and onFinish, and a cutoutPadding. An out-of-range index hides the spotlight, and the default padding is six pixels.

DIM is a shared class string for the dim rectangles: fixed position, a z-index, and the scrim color.

## Computing the cut-out
Lines: 36-73

The component reads the current step with array indexing, which yields undefined when out of range. useAnchorRect takes the anchor, using an empty string if there is no step, and a flag saying whether to track it, and it returns a rectangle or nothing. Hooks run before the early return, which keeps the hook order stable.

The early return gives null when there is no step or no document, which protects server rendering. isLast checks whether this is the final step.

The backdrop is built with a ternary. When the rectangle is known, an immediately invoked arrow function computes padded edges, clamping top and left at zero with Math.max, and returns four absolutely sized rectangles above, below, left and right of the anchor, which leaves a hole. A fragment, written with empty angle brackets, groups them without an extra DOM node. When the rectangle is not yet known, a single full-screen rectangle is shown, so there is no flash of an unlit page.

```mermaid
flowchart LR
A[useAnchorRect] --> B[backdrop]
B --> C[ThemedPortal]
C --> D[Coachmark]
```

## The Coachmark and how the crate uses it
Lines: 74-108

The result is the backdrop inside ThemedPortal, which renders into the theme-synced portal root, followed by a Coachmark. The Coachmark gets the anchor, a placement defaulting to bottom, a centered fallback, and the title. Dismiss and the secondary button both call onSkip. The primary button calls onFinish on the last step and onNext otherwise, and its label switches between a done and a next translation.

The children are the body text and a row of dots, one per step, built by mapping the steps. The current dot uses the primary color and the others use the border color. The index is the key, which is fine since steps do not reorder.

Who owns stepIndex is defined elsewhere. This component is controlled: it holds no state, and the parent advances the tour through the three callbacks.

```mermaid
sequenceDiagram
Coachmark->>onNext: onPrimary
Coachmark->>onFinish: onPrimary on last step
Coachmark->>onSkip: onDismiss
```
