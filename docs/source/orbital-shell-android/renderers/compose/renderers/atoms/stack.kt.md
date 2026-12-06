## What this file is for
Lines: 1-21
stack.kt defines StackRenderer, the Compose function for the stack pattern, the one layout atom behind hstack and vstack. It lays children in a row or column with a gap, alignment, justification, wrapping, reversal, flex sharing and an optional click action. It is in generated.patterns.core under atoms. An OptIn annotation accepts the experimental layout API for FlowRow. The signature is the shared renderer one.

## Reading layout props
Lines: 22-32
The function reads the gap through almadarSpaceFor (default md), align (default stretch), justify (default start), the direction, wrap, flex and action. horizontal is true when direction is horizontal. The nodes are the children, reversed with asReversed inside a let when reverse is set. asReversed gives a reversed view without copying.

styled is a var Modifier that fills the size when flex is set. If an action exists, it adds clickable that sends the action with eventEnvelope, and a verification tag. The whole stack sits in a Box with an aria label and propagateMinConstraints.

## The horizontal branch
Lines: 33-65
For a horizontal stack, a when on justify builds an Arrangement: center and end use spacedBy with an alignment, between, around and evenly use the built in Space arrangements, and the default is plain spacedBy with the gap. A when on align gives the vertical alignment.

Three cases follow. With wrap, a BoxWithConstraints measures the row width and a FlowRow wraps its children; each child gets widthIn with that maximum so a wrapped item is never wider than the row and its text wraps instead of clipping. Without wrap, when flex is set or the justify value is not start, a plain Row is used, and in flex mode each child gets weight 1 to share the width evenly. In the default case, AlmadarFlexRow from AtomKit.kt is used, which mimics a CSS flex row by sizing each child from its intrinsic widths.

```mermaid
flowchart LR
A[horizontal] --> B[wrap]
A --> C[flex or justify]
A --> D[default]
B --> E[FlowRow]
C --> F[Row]
D --> G[AlmadarFlexRow]
```

## The vertical branch
Lines: 66-88
For a vertical stack the same two tables are built again: an Arrangement for justify and a horizontal Alignment for align, with start as the default. A Column draws the children. In flex mode each child shares the height with weight 1. When align is stretch, each child also fills the width.

The two branches repeat similar when expressions, once per axis, because Compose uses different types for each axis, Alignment.Vertical against Alignment.Horizontal and the arrangement types for Row against Column.

```mermaid
sequenceDiagram
participant Props
participant Stack
participant Child as RenderChild
Props->>Stack: direction gap align
Stack->>Child: each node with modifier
```

HstackRenderer and VstackRenderer call this function with a fixed direction, and the registry maps stack here.
