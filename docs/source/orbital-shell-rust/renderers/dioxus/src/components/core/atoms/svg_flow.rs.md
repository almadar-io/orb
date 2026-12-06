## What this file is for
Lines: 1-25
This file renders the svg-flow pattern, a polyline through a list of points with an arrowhead at the end, optionally animated with moving dashes. It belongs to the family of svg atoms that can be a full svg or a group inside another svg.

NEXT_MARKER is a static AtomicU64, starting at one. Each rendered flow needs its own marker id, because SVG markers are found by id across the whole document, and two flows with the same id would share one marker. An atomic counter makes ids unique without a lock. SvgFlowRenderer is a unit struct with a NAME constant, and the trait implementation returns it as the pattern name.

## Reading the points
Lines: 26-62
render checks whether the props have a points key. If so, it reads the array and turns each entry into a pair of numbers inside filter_map, where the question mark operator on Option makes an entry that is not a two number array drop out silently. Without the key, a default of three points is used. With fewer than two points, nothing is drawn.

The path data is built with enumerate: the first point starts with M and the rest with L, then the strings are collected into a Vec and joined with spaces.

## Style and marker
Lines: 63-85
The colour, stroke width, animated flag and opacity are read. The animated flag adds a dash animation class and a dash pattern of eight on six off. The marker id combines a fixed prefix with the next counter value from fetch_add, and the marker_end attribute refers to it as a URL with a hash. The asRoot flag and size follow the pattern of the sibling svg atoms, and the shared root attributes go on the outermost element only.

## The element
Lines: 86-98
The group contains a defs element with a marker that holds a small triangle path, then the main path with rounded joins, the marker at its end and the dash array. When as_root is true, the group is wrapped in an svg with a view box. Otherwise it is returned alone.

```mermaid
sequenceDiagram
participant Render
participant Counter
participant Svg
Render->>Counter: fetch_add
Counter->>Render: unique id
Render->>Svg: marker and path
```

The registry, defined elsewhere, registers this renderer under the name svg-flow.
