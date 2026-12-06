## What this file is for
Lines: 1-10
This file renders the page transition molecule, a wrapper that replays an enter animation whenever the page location changes. It lives in the iOS shell's SwiftUI renderers in the molecules tier.

PageTransitionMoleculeView is a struct conforming to View with props, onEvent and the theme read from the environment.

## The body
Lines: 11-19
The body reads a locationKey string. A left aligned VStack with no spacing holds the AtomChildren, which render the child nodes. The stack stretches to full width. The modifier call applies AlmadarSurfaceEnter, a ViewModifier defined elsewhere, with the shape pageEnter, the page timing and a replayKey equal to the location key. The idea is that when the key changes the modifier restarts its animation, so each new route plays the enter effect.

```mermaid
flowchart LR
A[locationKey] --> B[Surface enter modifier]
C[Children] --> B
B --> D[Animated page]
```

## The public renderer
Lines: 21-28
PageTransitionRenderer is the ViewBuilder entry returning AnyView with props, an unused modifier and an escaping onEvent. The shell's registry, defined elsewhere, uses it to wrap page content.

```mermaid
sequenceDiagram
participant R as Runtime
participant P as PageTransition
participant A as Enter animation
R->>P: new locationKey
P->>A: replay
```
