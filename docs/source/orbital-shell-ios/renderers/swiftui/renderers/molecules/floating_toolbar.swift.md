## What this file is for
Lines: 1-12
This file renders the floating toolbar molecule for the iOS shell. It sits in the SwiftUI renderers under the molecules tier, whose comment says a molecule is a grouped container styled by tokens only.

FloatingToolbarMoleculeView is a struct that conforms to View. It stores props as AnyCodable, an onEvent closure, and the theme through the Environment property wrapper. A private computed property called items reads the items array from the props dictionary, falling back to an empty array through the nil coalescing operator.

## The toolbar body
Lines: 13-34
The body reads a position string and turns its suffix into a HorizontalAlignment. A HStack then holds three things in order: a ButtonRenderer per item, an optional vertical DividerRenderer, and the AtomChildren block that renders any child nodes.

The divider shows only when there are both children and items, so a toolbar with only one kind never draws a stray separator. ForEach over the indices with Swift's index based identity is used because the items are dynamic values with no stable id.

Modifiers chain in order. Padding, a translucent card background, a Capsule clip, a border overlay, a popover shadow, and an accessibility container marker are applied to the stack. A final padding and a frame with an Alignment push the whole bar to the requested edge. Order matters in SwiftUI because each modifier wraps the view produced by the previous one.

```mermaid
flowchart LR
A[Items] --> B[Buttons]
B --> C[Divider]
C --> D[Children]
D --> E[Capsule bar]
```

## Turning an item into button props
Lines: 36-50
The private buttonProps function converts one item into props for ButtonRenderer. The action comes from the item's action key, or its event key if that is missing. The payload is the item's actionPayload, or a dictionary with the item's id as actionId.

The variant is primary when the item is active and ghost otherwise. The size is small, and icon, aria-label, aria-pressed and disabled are copied over. The action name passes through AtomKit.eventOrLocal, a helper defined elsewhere, and local is true when no action was given, so an item with no event is handled inside the shell.

```mermaid
sequenceDiagram
participant V as Toolbar
participant B as ButtonRenderer
participant R as Runtime
V->>B: buttonProps
B->>R: onEvent name and payload
```

## The public renderer
Lines: 53-60
FloatingToolbarRenderer is the free function the rest of the shell calls. Marked ViewBuilder, it takes props, an unused optional modifier, and an escaping onEvent closure, and returns AnyView, the type erased view wrapper. It simply builds the molecule view. The registry that maps pattern names to these functions is defined elsewhere.
