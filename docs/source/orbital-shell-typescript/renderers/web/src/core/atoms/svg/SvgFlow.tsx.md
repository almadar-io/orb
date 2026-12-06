## What this file is for
Lines: 1-23
SvgFlow draws a polyline through a list of points, ending in an arrowhead, and can animate dashes along the path. It is part of the svg atom family. SvgFlowProps extends A11yProps with points as an array of number pairs, color, strokeWidth, animated, opacity, className, asRoot, width and height.

Two module-level items follow. flowIdCounter is a mutable counter, and DEFAULT_POINTS is a constant array of three points used as the default. Using a constant means the default array is the same object on every render instead of a new one.

## Unique marker ids
Lines: 25-45
SvgFlow is a React.FC. An arrowhead is an SVG marker, and a marker is referenced by id, so each instance needs its own. useMemo with an empty dependency list increments the counter once per component instance and builds an id string. If two instances shared an id, one document would see duplicate ids.

A hook must run on every render, so the code calls useMemo before the early return. The function then returns null when fewer than two points exist, since no line can be drawn.

## Building and drawing the path
Lines: 47-91
pathData maps each point to a move command for the first and a line command for the rest, then joins them with spaces. The inner group has a defs element with a marker: a small triangle path filled with the color. The marker uses auto orientation, so it turns with the line direction.

The main path has no fill, round caps and joins, a markerEnd that refers to the marker with a url hash string, a motion class chosen by svgMotionClass, and a dash array only when animated. As with the other atoms in this folder, asRoot wraps the group in an svg, and otherwise the group is returned alone.

```mermaid
flowchart LR
A[points] --> B[pathData]
C[flowIdCounter] --> D[markerId]
B --> E[path]
D --> E
```

Diagram sections elsewhere in the crate draw flows with this atom.
