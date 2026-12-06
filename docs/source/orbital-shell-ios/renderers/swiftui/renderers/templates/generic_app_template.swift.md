## What this file is for
Lines: 1-10
This file draws the generic app template for the iOS shell's SwiftUI renderers: a plain page frame with a header, a scrolling content area and an optional footer. The tier comment says templates are content only, so the file arranges children and holds no business logic.

GenericAppTemplateView is a View struct with props, an onEvent closure and the theme from the environment. It conforms to the View protocol, so it must supply a body.

## The body
Lines: 11-30
body reads the footer slot value, which may be missing. It builds a VStack with no spacing. The header is drawn inside a BoxRenderer with medium padding and full width, followed by a divider. The content is a BoxRenderer inside AlmadarBoundedScrollView, a helper defined elsewhere that bounds a scroll area. The box gets large padding, the entity prop with a null default and the children from props.children(), so a data-bound child can see the entity. When a footer exists, the if let form draws a divider and a muted background box around it. Every BoxRenderer gets its props from AtomKit.child, which merges new keys with the parent props, defined elsewhere.

```mermaid
flowchart LR
A[Header box] --> B[Divider]
B --> C[Scrolling content]
C --> D[Footer box]
```

## Building the header
Lines: 32-43
The private computed property header returns an AnyCodable pattern node, not a view. It starts with a typography node for the title in h3 style, and adds a secondary body2 subtitle only when the subtitle prop is not empty. Both are placed in a vertical stack node. Header actions are read with AtomKit.nodes. When any exist, they go in a horizontal stack. The final node is a horizontal stack with justify between, which pushes the titles left and the actions right. The var keyword makes the arrays mutable so items can be appended.

Building a tree of nodes and passing it to BoxRenderer means the layout is decided by the same pattern renderers used everywhere else, not by a second copy of layout code.

```mermaid
flowchart LR
A[title] --> D[Vertical stack]
B[subtitle] --> D
D --> E[Horizontal stack]
C[headerActions] --> E
```

## How the rest of the crate uses it
Lines: 46-53
GenericAppTemplateRenderer is a ViewBuilder function returning AnyView. Type erasure lets a registry defined elsewhere store every renderer under one signature of props, optional modifier and onEvent.
