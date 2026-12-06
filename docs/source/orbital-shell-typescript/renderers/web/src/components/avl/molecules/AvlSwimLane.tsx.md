## What this file is for
Lines: 1-33

This file defines AvlSwimLane, an SVG group that frames a state machine in a lane with two side gutters: the left one lists the events the trait listens to and the right one lists the events it emits. It sits in the avl molecules folder of the web renderer and returns a g element, so a parent svg must hold it.

AvlSwimLaneProps has the two event lists, the center width, the height, an optional color and children. The children type is React.ReactNode, which means anything React can render, and here it is the machine drawn in the center. Four constants fix the layout: a gutter width of 120, an event spacing of 24, and the y of the header and of the first event.

Inside the component, useTranslate gives both t and the locale. The right edge of the center lane is the gutter plus the center width, and the total width adds one more gutter. The emit color is read from CONNECTION_COLORS.emitListen.

## The listens gutter
Lines: 34-98

The left block renders only when there are listened events, using the and operator on the length check. A header text takes the translated word and uppercases it with toLocaleUpperCase using the locale, which handles languages whose case rules differ, such as Turkish. Each event is mapped to a row at a y computed from its index. A small polygon triangle points left, then the event text, then a short dotted line to the center lane. The key joins the event name and the index so duplicate names stay unique. A dashed vertical separator line closes the gutter.

```mermaid
flowchart LR
A[Listens gutter] --> B[Center lane]
B --> C[Emits gutter]
```

## The center lane and emits gutter
Lines: 100-177

The center group is shifted by the gutter width with a translate transform and holds the children. After a second separator, the right gutter renders when emitted events exist. It mirrors the left one, but each name uses textAnchor end at a position near the outer edge, as the comment explains, so that long names grow leftward and never run through the right pointing triangle. The triangle and the dotted connector from the lane complete each row. The last line sets displayName.

## How the crate uses it
Lines: 176-176

The file exports the props type and the component. Which parent supplies the lane's height and center width is defined elsewhere.
