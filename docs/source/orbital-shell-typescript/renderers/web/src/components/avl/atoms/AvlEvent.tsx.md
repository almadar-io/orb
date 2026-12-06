## What this file is for
Lines: 1-10
This file defines AvlEvent, the SVG atom that draws an event in the Almadar Visual Language as a lightning bolt with an optional label. It belongs to the behavioral primitives tier. The file starts with the use client directive and imports React and the AvlBaseProps type from the avl-theme library. AvlEventProps extends that base with an optional size and label.

## The bolt geometry
Lines: 11-31
AvlEvent is a React.FC of its props. It destructures them with defaults: position zero, size 16, the primary color variable and opacity 1. The comment says the lightning bolt is centered at the given point. The component computes a scale s as size divided by 16, so the drawing is designed on a 16 unit grid. It builds the path data as an array of seven path commands, a move and six lines, each with coordinates offset from the center and multiplied by the scale, ending with a close command, and joins them with spaces. Building path data from an array and join keeps each point readable on its own line.

## What it draws
Lines: 32-53
The result is a group holding a path filled with the color and, when a label is given, a centered text element below the bolt, at a position computed from half the size plus 12. The logical and expression renders the text only when the label exists. The file ends by setting displayName.

```mermaid
flowchart LR
A[size] --> B[Scale]
B --> C[Bolt path]
C --> D[Filled shape]
E[label] --> F[Text below]
```

## How the crate uses it
Lines: 53-53
The atoms index re-exports it and the AVL entry exports it. Emit and listen and transition molecules draw it to mark an event. It has no state.
