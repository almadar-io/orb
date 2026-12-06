## What this file is for
Lines: 1-32
control_button.kt defines ControlButtonRenderer, the Compose function for the control-button pattern: a square or round button for game style controls that sends one event when pressed and another when released. It is in generated.patterns.core under atoms. The imports add detectTapGestures, pointerInput, AsyncImage and several semantics helpers. The signature is the common renderer one.

## Props and held state
Lines: 33-63
The function reads the palette, a pressEvent, a releaseEvent, disabled, label, icon and an assetUrl. spoken is the accessible name: aria-label, else the label, else the icon name, using ifEmpty. A var held by remember and mutableStateOf tracks a finger that is down. pressed prefers the pressed prop and falls back to held, so a host can force the look.

extent is the default icon size times a factor from a when on size. The corner is a pill for circle shapes and the interactive corner otherwise. A when on the variant gives the container color, switching to a hover color while pressed, and another when gives the content color. press and release are lambdas that send their event with eventEnvelope only when the event name is not empty.

```mermaid
flowchart LR
A[variant and pressed] --> B[container color]
A --> C[content color]
D[pressEvent] --> E[press]
F[releaseEvent] --> G[release]
```

## Semantics and gestures
Lines: 64-89
A Surface holds the button. The modifier chain sets the size, a disabled alpha, a verification tag and a border colored by state: the foreground when pressed, primary for the primary variant, else the border color. Two input paths follow.

The semantics block with mergeDescendants true gives the node the Button role, a content description and an onClick action. That action runs press then release in order and returns true, so an accessibility service that triggers a click gets a full press and release pair. The pointerInput block, keyed on disabled and the two events, uses detectTapGestures with an onPress handler. It sets held, calls press, suspends in tryAwaitRelease until the finger lifts, clears held and calls release. tryAwaitRelease is a suspend function, so the coroutine waits without blocking the UI.

```mermaid
sequenceDiagram
participant Finger
participant Button
participant App as onEvent
Finger->>Button: down
Button->>App: pressEvent
Finger->>Button: up
Button->>App: releaseEvent
```

## Content
Lines: 90-96
Inside a centered Box, the button draws an AsyncImage when an asset URL exists, else an icon, else the label in bold. Each is sized at one and a half times the default icon size where it applies.

The registry maps control-button here, and the game pad style patterns compose it through RenderChild.
