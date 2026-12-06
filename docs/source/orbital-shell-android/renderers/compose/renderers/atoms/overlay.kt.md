## What this file is for
Lines: 1-16
overlay.kt defines OverlayRenderer, the Compose function for the overlay pattern, a full screen scrim that can blur what is behind it and send an event when tapped. It is in generated.patterns.core under atoms. Imports add background, clickable and RectangleShape. The signature is the shared one.

## Building the scrim
Lines: 17-34
The function reads the action name and draws only when isVisible is true, which defaults to true. scrim is a var Modifier that fills the screen. When blur is set, it adds almadarBackdrop with a rectangle shape and the constant ALMADAR_OVERLAY_BLUR, which AtomKit.kt documents as the fixed four dp blur of Tailwind's backdrop-blur-sm. It then adds a background in the theme's scrim color. The order matters: the backdrop is drawn behind the fill, so the scrim tints the blurred page.

When an action exists, the scrim becomes clickable with indication set to null, so no ripple shows, and a MutableInteractionSource created in remember. Its click sends the action with eventEnvelope, and a verification tag from almadarActionId marks it as a test target.

## Layering
Lines: 35-40
A Box fills the size. Inside, one Box draws the scrim and the children are drawn after it, so they sit on top. Each child goes through RenderChild with a plain Modifier and the same onEvent. Clicks on a child do not reach the scrim because the child is a sibling, not a descendant of the clickable.

```mermaid
flowchart LR
A[Props] --> B[Scrim box]
A --> C[Child layers]
B --> D[Backdrop blur]
B --> E[Click action]
```

```mermaid
sequenceDiagram
participant User
participant Scrim
participant App as onEvent
User->>Scrim: tap outside
Scrim->>App: action envelope
```

The registry maps overlay to this function, and modal patterns elsewhere use it to dismiss on an outside tap.
