## What this file is for
Lines: 1-26

This file defines EventFlowEdge, the React Flow edge used by the FlowCanvas. The header says it shows the event name and, when the edge starts from a specific event source handle, the label of the trigger element, written as a button label, an arrow and the event, so that the link between a UI element and a transition is clear. It is in the avl molecules folder of the web renderer.

The imports are React, getBezierPath, EdgeLabelRenderer and the EdgeProps type from the xyflow package, avlTint and CONNECTION_COLORS from the theme, createLogger from the logger package and the EventEdgeData type from lib/avl-preview-converter. A logger named almadar:ui:nan-coord is created, which tells you its purpose: catching bad coordinates.

## Data and a coordinate guard
Lines: 27-69

EventFlowEdgeInner is a React.FC of EdgeProps. It destructures the id, the source and target ids, the handle ids, the coordinates, the positions and the marker. The data is typed by a cast: props.data as EventEdgeData or undefined. A type assertion tells the compiler to trust the writer; it does no runtime check. Two flags come from optional chaining and the nullish operator: backward and cross orbital.

If any of the four coordinates is not finite, checked with Number.isFinite, the component logs a warning with all the ids, coordinates, positions and event details it has, but keeps rendering. The log is for diagnosis and does not stop the draw.

## Path, color and label
Lines: 70-92

getBezierPath returns the path and midpoint. The stroke color is chosen by nested ternaries: cross orbital edges use the emit listen color, backward edges the backward color, others the forward color. The dash is six four for cross orbital, six three for backward and none otherwise, and the width is 1.5 for cross orbital and 2 otherwise. The label starts as the event or an empty string. If the data has a trigger label, it becomes the trigger label, an arrow written as a unicode escape, and the event.

```mermaid
flowchart LR
A[EdgeProps data] --> B{Cross orbital}
B -->|yes| C[emitListen color]
B -->|no| D{Backward}
D -->|yes| E[backward color]
D -->|no| F[forward color]
```

## The rendered edge
Lines: 93-141

The component draws a plain path element, rather than BaseEdge, with the id, the stroke, the dash, the marker and pointer events on the stroke. If there is label text, EdgeLabelRenderer draws an HTML div at the midpoint moved by a centering transform, with styles written inline: size, weight, color, a card background, a small border tinted with avlTint and no wrapping. An optional faded bracket text shows the trigger pattern type before the label.

The exported EventFlowEdge is the inner component wrapped in React.memo, which skips re-rendering when the props are shallowly equal. The last line sets displayName on the memo wrapper.

## How the crate uses it
Lines: 139-140

The file exports only EventFlowEdge. The FlowCanvas, named in the header, is expected to register it as an edge type; that lives in another file.
