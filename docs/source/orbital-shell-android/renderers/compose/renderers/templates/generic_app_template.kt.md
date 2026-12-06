## What this file is for
Lines: 1-27
This file defines GenericAppTemplateRenderer, a templates-tier Compose renderer for a plain page: a header with a title, subtitle and actions, a scrolling body of children and an optional footer. It has the usual props, Modifier and onEvent signature. It reads the palette, the root object, the entity, the subtitle and the footer node, read with a safe cast.

## Header
Lines: 28-42
A Column fills the screen. Its first Row has two parts. The left Column holds the title in a large heading and the subtitle, shown only when it is not empty, in a secondary colour. The right Row holds the headerActions node, drawn by AlmadarNode, which accepts a null node and draws nothing. A divider follows.

```mermaid
flowchart LR
A[title] --> D[header row]
B[subtitle] --> D
C[headerActions] --> D
```

## Body and footer
Lines: 43-55
The body is a Column with weight one, so it takes the remaining space, bounded by almadarPageBounded and made scrollable with verticalScroll and a remembered scroll state. Each child is drawn by RenderChild at full width. The footer is shown only when it exists and is not JsonNull. It sits under a divider in a Box with the muted background and is drawn with AlmadarNode.

The template makes no decisions of its own beyond layout: the props say what appears, and events from children go straight to the runtime through the shared onEvent.

```mermaid
sequenceDiagram
Shell->>GenericAppTemplateRenderer: props
GenericAppTemplateRenderer->>RenderChild: each child
RenderChild->>onEvent: child events
```

The shell resolves this renderer by pattern name. RenderChild, AlmadarNode and AlmadarDivider are defined elsewhere in the package.
