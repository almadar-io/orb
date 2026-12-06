## What this file is for
Lines: 1-12
This file draws the flex pattern on iOS by translating web flexbox props to the stack renderer. It sits in the molecules folder of the SwiftUI renderers, and the comment on line 4 says a molecule is a grouped container styled by tokens only. It has no view struct: FlexRenderer is one free function marked ViewBuilder. It takes the props as an AnyCodable value, an optional modifier and an escaping onEvent closure, and returns AnyView. The first statement reads the direction prop, defaulting to row, as the CSS name.

## The translation
Lines: 13-27
The function returns a StackRenderer, a renderer defined elsewhere, wrapped in AnyView, and builds its props with AtomKit.child, which carries over context from the owner props. Each web property is mapped to a stack property. A direction that starts with col becomes vertical, and any other becomes horizontal, found with hasPrefix. A direction that ends with reverse sets the reverse flag, found with hasSuffix. The wrap property is true unless it is nowrap. Align defaults to stretch, justify to start and gap to none. The flex flag is true when grow is a true bool or a positive number, so both forms of the web prop work. The children come from props.children(), a helper defined elsewhere.

So the flex pattern has no layout code of its own. Each web property has one place to land in the stack, and any value the stack does not know is handled there. A program written for the web flexbox runs on iOS in the stack renderer.

```mermaid
flowchart LR
A[direction] --> E[StackRenderer props]
B[wrap align justify] --> E
C[gap grow] --> E
D[children] --> E
```

## How the shell uses it
Lines: 27-27
A registry elsewhere in the shell maps the flex pattern name to FlexRenderer, which has the signature shared by every renderer in this folder.

```mermaid
sequenceDiagram
participant R as Registry
participant F as FlexRenderer
participant S as StackRenderer
R->>F: flex props
F->>S: stack props
S->>R: AnyView
```
