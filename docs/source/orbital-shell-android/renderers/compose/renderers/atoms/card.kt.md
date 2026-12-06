## What this file is for
Lines: 1-23
card.kt defines CardRenderer, the Compose function for the card pattern: a Material card with an optional title, subtitle, loading bar and children, that may also act as a button. It is in generated.patterns.core under atoms and imports the border modifier in addition to the standard set. It uses the shared renderer signature of props, modifier and onEvent.

## Metrics, shape and shadow
Lines: 24-57
The function reads the palette, the density tokens and the elevation tokens from composition locals, then title, subtitle, variant, look, action and loading. A when on the padding prop, with a first step that forces none for the tile-image-first look, picks a padding from the density table. A second when on look chooses the corner kind: chip is a pill, borderless-divider is square, invoice is the interactive corner, and the rest use the container corner. almadarShape turns the corner into a Shape.

The shadow depth comes from a when on the shadow prop, whose default is md for elevated or interactive variants and none otherwise. Cards are flat unless the look is elevated. The border width is heavy for invoices. A when without a subject builds the border modifier: none for borderless-divider, a drawn border when flat or the variant is not default, and an empty Modifier otherwise. CardDefaults then supplies colors and elevation.

```mermaid
flowchart LR
A[look] --> B[corner]
B --> C[shape]
A --> D[flat]
D --> E[elevation]
C --> F[Card]
E --> F
```

## Body and the two cards
Lines: 58-78
body is a composable lambda with ColumnScope as receiver. It draws a linear progress bar when loading, then a Column that paints the theme's card image through almadarSurfaceImage, applies the padding, and shows the title in the heading style, the subtitle in the muted color and then each child through RenderChild. The borderless-divider look adds a horizontal divider below.

A Box carries the accessibility label. If an action exists, a Card with an onClick is drawn that sends the action and eventEnvelope and carries a verification tag. Otherwise a non-clickable Card is drawn. Both apply almadarSurfaceMaterial for the backdrop blur material and the border modifier.

```mermaid
sequenceDiagram
participant User
participant Card
participant App as onEvent
User->>Card: tap
Card->>App: action envelope
```

The registry maps card to this function and the other renderers reuse its output through RenderChild.
