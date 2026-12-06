## What this file is for
Lines: 1-26
box.kt defines BoxRenderer, the Compose function for the box pattern, the general purpose container of the UI tree. It handles padding, margin, background, rounding, shadow, border, click and hover events, absolutely positioned layers and an optional marquee. It is in generated.patterns.core under atoms. The imports add background, border, clickable, clip, shadow and Color.

## Spacing and colors
Lines: 27-66
The function reads the palette, an action name and a hover event name. padding and margin default to none, and paddingX, paddingY, marginX and marginY fall back to them, each turned into a Dp by almadarSpaceFor. The bg token goes through a when expression to a palette color, with overlay as a translucent card and inverse as the foreground color, and a second when picks the matching text color. Transparent is the default branch.

The rounded prop is read twice, once into a Shape through almadarShape and once into an AlmadarCorner enum value for the border. The two tables are written out separately, which is duplicated logic but keeps each result in its own type.

## Shadow and the modifier chain
Lines: 67-81
The shadow prop picks one of the theme's elevation layers: sm is the card, md the popover, and lg or xl the dialog, otherwise a hairline meaning none. A var named styled holds a Modifier that is built up step by step. In Kotlin a Modifier is an immutable chain, so each call returns a new one and the result is reassigned. The chain adds fillMaxWidth or fillMaxHeight on request, the margin as padding, a shadow when the depth exceeds a hairline, then clip and background, then an optional border, then clickable with a verification tag when there is an action.

```mermaid
flowchart LR
A[Props] --> B[Spacing]
A --> C[Colors and shape]
A --> D[Shadow]
B --> E[styled modifier]
C --> E
D --> E
```

## Hover, layers and content
Lines: 82-107
If a hover event exists, almadarHover adds a press detector that calls onEvent with a payload holding hovered as a boolean, built with eventEnvelope and JsonObject. The children are split by partition into absolute positioned layers and the normal flow.

A Box wraps everything with propagateMinConstraints and provides LocalContentColor through CompositionLocalProvider so descendants pick up the foreground. Absolute children are drawn first, filling the box with matchParentSize when their class name contains inset-0 and otherwise aligned to the top start. The flow is a Column at full width inside the styled modifier, or, when a marquee object exists, AlmadarMarquee draws it instead.

```mermaid
sequenceDiagram
participant Box
participant Layers as Absolute layers
participant Flow as Flow column
Box->>Layers: draw behind
Box->>Flow: draw children
```

The registry maps box to this function, and RenderChild reaches it for every box node in a page.
