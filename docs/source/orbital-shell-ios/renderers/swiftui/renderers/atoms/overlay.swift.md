## What this file is for
Lines: 1-11
This file renders the overlay pattern, the dim layer behind a modal or drawer. It is in the atoms tier of the iOS SwiftUI renderers. OverlayAtomView holds props and onEvent and reads the theme.

## The body
Lines: 12-33
The body reads the action event name. A ZStack shows the layer only when isVisible is true, which is the default. The layer is either an ultra thin blur material with the theme's scrim color on top, when the blur prop is set, or just the scrim color. It ignores the safe area so it covers the whole screen, has a rectangular content shape so every point is tappable, and sends the action with eventEnvelope(props) on tap.

For accessibility, an overlay with no action is hidden, and one with an action is a button labeled Dismiss. atomAction tags it for the verifier, and a transition of opacity makes it fade in and out. The outer animation uses the theme's enter motion and follows changes of the visible flag. SwiftUI plays a transition only when a view is added or removed inside an animated change, which is why the if sits inside the ZStack.

```mermaid
stateDiagram-v2
[*] --> Hidden
Hidden --> Visible : isVisible true
Visible --> Hidden : isVisible false
```

## The renderer
Lines: 36-43
OverlayRenderer wraps the view in AnyView and CorePatternRegistry stores it under overlay. The kernel owns whether the overlay is visible; the atom only reports a tap, so a modal is closed by the program's own event and not by shell code.

```mermaid
sequenceDiagram
participant User
participant Overlay as OverlayAtomView
participant Host as onEvent
User->>Overlay: tap scrim
Overlay->>Host: action
```
