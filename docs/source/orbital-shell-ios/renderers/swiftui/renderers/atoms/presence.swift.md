## What this file is for
Lines: 1-11
This file renders the presence pattern, which shows or hides its children with an enter and exit animation. It is in the atoms tier of the iOS SwiftUI renderers. PresenceAtomView holds props and onEvent and reads the theme.

## The body
Lines: 12-24
The body reads show, the animation kind and an animate flag that defaults to true. A ZStack contains the children, drawn by AtomChildren inside a VStack, only when show is true. The transition modifier tells SwiftUI how to animate the view when it is inserted or removed: the transition function result when animating, or .identity for no effect.

The animation modifier uses the theme's enter motion when showing and its exit motion when hiding, tracking changes of show, or nil when animate is false. Choosing a different curve for each direction is a small reminder that the same value change drives both.

```mermaid
stateDiagram-v2
[*] --> Absent
Absent --> Present : show true
Present --> Absent : show false
```

## Transitions
Lines: 26-33
The private function transition returns an AnyTransition from the animation kind. Slide-up and toast move in from the bottom edge and fade, built with move(edge:) combined with opacity. Drawer moves from the trailing edge. Modal and popover scale and fade. Everything else is a plain fade. The combined(with:) method joins two transitions so they play together.

## The renderer
Lines: 36-43
PresenceRenderer wraps the view in AnyView and CorePatternRegistry stores it under presence.

```mermaid
flowchart LR
A[animation kind] --> B[move bottom and opacity]
A --> C[move trailing]
A --> D[scale and opacity]
A --> E[opacity]
```
