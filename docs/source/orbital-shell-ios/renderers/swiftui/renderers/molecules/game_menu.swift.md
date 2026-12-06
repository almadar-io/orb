## What this file is for
Lines: 1-21
This file renders the game menu molecule, a titled card of choice buttons such as New Game and Continue. It is part of the iOS shell's SwiftUI renderers, molecules tier.

GameMenuMoleculeView is a struct conforming to View. Besides props, onEvent and the theme, it reads a second environment value, almadarGameOverlay, named inOverlay, which tells it whether it is drawn on top of a running game.

The options property uses if let with a non empty guard to take the options array, then menuItems, and falls back to three built in entries, each a dictionary with label, event and variant.

## The body
Lines: 22-57
The body looks up a logo URL with AtomKit.assetURL, a helper defined elsewhere. A VStack holds a header group and the choices. The header optionally shows the logo through ImageRenderer, then a centered h1 title defaulting to Menu, and an optional subtitle.

For each option, AtomKit.route turns the option into an event name and optional payload. ChoiceButtonRenderer receives text, a one based index, the disabled flag, the routed action and a payload dictionary. The payload is merged with the option itself, using the merging method whose closure keeps the current value on key conflicts.

Frame and surface modifiers follow: a maximum width, atomSurface padding, full size framing, and a background that is clear when inOverlay is true and the theme background otherwise.

```mermaid
flowchart LR
A[Options] --> B[Route event]
B --> C[ChoiceButton]
D[Title and logo] --> E[Surface]
C --> E
```

## The public renderer
Lines: 60-67
GameMenuRenderer is the ViewBuilder entry returning AnyView, taking props, an ignored modifier and an escaping onEvent closure. The shell's renderer table, defined elsewhere, calls it for the game menu pattern.

```mermaid
sequenceDiagram
participant U as Player
participant C as ChoiceButton
participant R as Runtime
U->>C: tap
C->>R: onEvent routed name
```
