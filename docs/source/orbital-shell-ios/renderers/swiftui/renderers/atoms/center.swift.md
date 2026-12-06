## What this file is for
Lines: 1-9
This file renders the center pattern, which places its children in the middle of the available space. It is in the atoms tier of the iOS SwiftUI renderers. CenterAtomView stores props and onEvent. Unlike most atoms it does not read the theme, because it adds no colors or spacing.

## Alignment and sizing
Lines: 10-24
The body reads two booleans, horizontal and vertical, both defaulting to true. A nested conditional turns them into a SwiftUI Alignment value: center when both are true, top when only horizontal is, leading when only vertical is, and top leading when neither. Alignment is a struct with static members such as center and top.

The children go into a ZStack with that alignment, rendered by AtomChildren, defined elsewhere. A frame applies an optional minimum height. The minHeight prop is read as an optional double and mapped to a CGFloat with Optional map, so a missing prop leaves it nil.

If the inline prop is true the content is returned as is. Otherwise a second frame stretches it to the full width, and to the full height when fullHeight is true. Passing nil to a frame dimension means no constraint.

```mermaid
flowchart LR
A[horizontal vertical] --> B[Alignment]
B --> C[ZStack]
C --> D[frame]
```

## The renderer
Lines: 27-34
CenterRenderer wraps the atom in AnyView so the registry can store every renderer with one type. CorePatternRegistry maps center to it, and container renderers reach it through RenderChild.

```mermaid
flowchart LR
A[CorePatternRegistry] --> B[CenterRenderer]
B --> C[CenterAtomView]
```
