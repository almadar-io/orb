## What this file is for
Lines: 1-11
This file renders the box pattern, the generic container with padding, background, border, shadow, optional marquee and tap handling. It sits in the atoms tier of the iOS shell. BoxAtomView stores props and onEvent, reads the theme from the environment and keeps a State flag called revealed for the hover toggle.

## Reading the props
Lines: 12-26
The body reads the action and hoverEvent strings, a radius from AtomKit.radius, and a role: pill when rounded is full, otherwise container. AtomRole is defined elsewhere. A shape is made from the role and radius. Padding comes from the edge helper and margin from the margin helper, a maximum width from AtomKit.length, and the children nodes from AtomKit.nodes.

The nodes are split with filter into layers, those whose position prop is absolute, and flow, the rest. The closure uses the shorthand argument dollar zero. The marquee prop, if present, is read as an optional dictionary.

## Building the content
Lines: 27-61
The content is a Group. If marquee exists, bound with if let, it builds AlmadarMarquee with direction, speed, clip and loop values and renders the flow children inside. Otherwise it is a VStack. ForEach over indices renders each child through RenderChild.

Modifiers then add padding, and a background drawn in a topLeading ZStack for the absolute layers. A layer whose className contains inset-0 fills the box; otherwise it sits at the corner. Further modifiers set frame limits, background color, clip shape, border, elevation and outer margins.

```mermaid
flowchart LR
A[BoxAtomView] --> B[flow children]
A --> C[absolute layers]
A --> D[marquee]
B --> E[RenderChild]
```

## Tap handling
Lines: 62-77
If neither action nor hoverEvent is set, the box is returned as is. Otherwise it gains a content shape so the whole area is tappable and an onTapGesture. The tap sends the action with eventEnvelope(props), and for a hover event it flips revealed and sends the event with a payload carrying a hovered bool. The view is marked as a button for accessibility and tagged with atomAction.

```mermaid
sequenceDiagram
participant User
participant Box as BoxAtomView
participant Host as onEvent
User->>Box: tap
Box->>Host: action
Box->>Host: hoverEvent with hovered
```

## Token helpers and the renderer
Lines: 79-120
The edge helper reads a padding token with a fallback key and converts it with AtomKit.space. The margin helper does the same but treats auto as zero. The background function switches on the bg prop and maps primary, secondary, muted, accent, surface, overlay, inverse and gradient to theme colors, with clear as the default. The shadow function maps sm, md and lg or xl to the theme's card, popover and dialog elevations. BoxRenderer wraps everything in AnyView for the registry.
