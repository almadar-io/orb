## What this file is for
Lines: 1-21
This file draws the container molecule on iOS: a centered column with a maximum width and horizontal padding. It sits in the molecules folder of the SwiftUI renderers, and the comment says a molecule is a grouped container styled by tokens only. ContainerMoleculeView is a struct that conforms to View with the props as an AnyCodable value, an onEvent closure and the theme from the environment, all supplied or defined elsewhere.

The body reads a size from the maxWidth prop, then from the size prop, with large as the final default, and asks limit for the cap. It builds a BoxRenderer with a horizontal padding token, a full width flag and the children from the props, and passes the children through unchanged. Two frame modifiers follow. The first caps the width, with the top-leading alignment, and the second expands to the full available width and aligns the capped box to the center unless the center prop is false. Two nested frames are how SwiftUI makes a centered box with a maximum width.

```mermaid
flowchart LR
A[props children] --> B[BoxRenderer]
C[size] --> D[width cap]
B --> E[capped frame]
D --> E
E --> F[centered frame]
```

## Helpers and the entry point
Lines: 23-47
The private limit method maps a size name to a CGFloat with a switch: xs from AlmadarSizes, sm, md, xl and 2xl from AlmadarBreakpoints, full as infinity and large as the default. These constants are defined elsewhere in the shell. The padding method maps the padding prop to one of the known tokens with a chain of conditional expressions, so an unknown token becomes md. A closed list of tokens keeps stray values from reaching the box renderer.

ContainerRenderer is a ViewBuilder function that wraps the view in AnyView and has the signature shared by every renderer in this folder, so a registry elsewhere can look it up by pattern name.

```mermaid
classDiagram
class ContainerMoleculeView
class BoxRenderer
ContainerMoleculeView --> BoxRenderer : draws children
```
