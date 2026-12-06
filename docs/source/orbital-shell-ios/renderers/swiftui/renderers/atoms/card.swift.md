## What this file is for
Lines: 1-11
This file renders the card pattern, a surface with an optional title and subtitle, children, a border, elevation and an optional tap action. It is in the atoms tier of the iOS SwiftUI renderers. CardAtomView holds props and onEvent and reads the theme from the environment.

## Choosing the look
Lines: 12-22
The body reads title, subtitle, action, look (default elevated) and variant (default bordered). The radius comes from a nested conditional on look: no radius for borderless-divider, the pill radius for chip, the interactive radius for invoice, and the container radius otherwise. The role is pill for a chip, otherwise container. The flags flat and raised are derived from look and variant.

All of these are plain constants. A let in a SwiftUI body is evaluated each time the body runs, so the view is a pure function of its props and theme.

## Building the card
Lines: 23-64
The card is a VStack. If there is a title or subtitle, an inner VStack shows the title as a heading with the header accessibility trait and the subtitle in a muted color. AtomChildren renders the children prop; that helper is defined elsewhere. Modifiers add padding, an optional surface image, the card background, a backdrop, a clip shape, a border that is dashed for the ticket look and heavier for invoice, a bottom hairline rule for borderless-divider, and a loading overlay that renders SpinnerRenderer with an overlay prop.

The final modifier adds elevation. The result is stored in a constant named card. If no action is set, the card is returned as is. Otherwise it gets a content shape, an onTapGesture that sends the action with eventEnvelope(props), the button trait and atomAction.

```mermaid
flowchart LR
A[CardAtomView] --> B[title and subtitle]
A --> C[AtomChildren]
A --> D[SpinnerRenderer]
A -->|action set| E[tap gesture]
```

## Padding, elevation and the renderer
Lines: 67-95
The padding function returns zero for the tile-image-first look, else switches on the padding prop: none, sm and lg map to the theme density values and anything else to cardPaddingMd.

The elevation function switches on the shadow prop: none gives AtomKit.noShadow, and sm, md and lg map to the card, popover and dialog elevations. By default a raised, non-flat card gets the card elevation. The type AlmadarTheme.ElevationScale.Shadow is a nested type defined in the theme elsewhere.

CardRenderer wraps the atom in AnyView for CorePatternRegistry, under card.

```mermaid
flowchart LR
A[shadow prop] --> B[noShadow]
A --> C[cardElevation]
A --> D[popoverElevation]
A --> E[dialogElevation]
```
