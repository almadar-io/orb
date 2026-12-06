## What this file is for
Lines: 1-33
This file draws the connection block on iOS: a callout titled Building On What You Know that shows lesson text linking to earlier knowledge. It sits in the molecules folder of the SwiftUI renderers, and the comment says a molecule is a grouped container styled by tokens only. ConnectionBlockMoleculeView is a struct that conforms to View with the props as an AnyCodable value, an onEvent closure and the theme from the environment, all supplied or defined elsewhere.

The body is an HStack with a success-colored link icon and a VStack. The VStack holds a fixed heading and a MarkdownContentRenderer child built with AtomKit.child from the content prop, so the block reuses the markdown renderer and does not parse text itself. The inner column takes the full width with a left alignment.

The outer container uses the theme's spacing for padding, a success-colored background at ten percent opacity, and a left overlay rectangle with the heavy border width, which makes the colored bar on the left edge. The shape is clipped with AtomKit.shape for the container tier, and the container is an accessibility container.

```mermaid
flowchart LR
A[props content] --> B[MarkdownContentRenderer]
C[link icon] --> D[ConnectionBlock]
B --> D
```

## The renderer entry point
Lines: 35-42
ConnectionBlockRenderer is a ViewBuilder function that wraps the view in AnyView and ignores the modifier argument. It has the signature shared by every renderer in this folder, so a registry elsewhere can look it up by pattern name. The activation block and the bloom quiz block in the same folder follow the same callout shape with other colors.

```mermaid
sequenceDiagram
participant R as Registry
participant F as ConnectionBlockRenderer
participant V as MoleculeView
R->>F: props and onEvent
F->>V: build
V->>R: AnyView
```
