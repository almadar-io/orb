## What this file is for
Lines: 1-4
This file holds small geometry helpers for positioning atoms in composed AVL diagrams. Every function is pure: it takes numbers and returns numbers or a string. There are no imports and no state. The functions cover rings, arcs, radial lines, grids and curve control points.

## Ring positions
Lines: 5-33
ringPositions spreads count points evenly around a circle with centre cx and cy and radius r, with a start angle defaulting to minus pi over two, which is the top of the circle in screen coordinates because y grows downward. It returns an array of objects with x, y and angle. Three early cases handle small counts: zero gives an empty array, one gives the centre, and two gives points to the left and right at 0.7 of the radius so two states do not stack vertically. Otherwise Array.from builds each point with a mapping callback that receives the index and computes the angle as the start plus a full turn times the index over the count, then uses cosine and sine for x and y.

## Arc path
Lines: 35-49
arcPath returns an SVG path string between two angles on a circle. It computes the two endpoints, and the large-arc flag is 1 when the swept angle is more than pi. The string uses M for move and A for an arc command with the radii, a zero rotation, the large-arc flag and a sweep flag of 1.

## Radial positions
Lines: 51-70
radialPositions returns line segments from an inner radius to an outer radius at evenly spaced angles, as x1, y1, x2, y2 and angle. The angle formula is the same as in ringPositions, but this function has no special cases for small counts.

## Grid and curve
Lines: 72-110
gridPositions places count items in rows of cols columns, using the remainder and floor division of the index to get the column and row, and multiplying by the cell size. curveControlPoint finds the midpoint of a line and offsets it perpendicular to the line by a distance. The perpendicular direction is the line's direction rotated by a quarter turn, which means swapping and negating components, divided by the length. The length falls back to 1 with the logical or operator when it is zero, which avoids a division by zero.

```mermaid
flowchart LR
A[ringPositions] --> D[atom diagrams]
B[radialPositions] --> D
C[gridPositions] --> D
E[arcPath] --> D
F[curveControlPoint] --> D
```

## How the crate uses it
Lines: 110-110
The AVL atom components in the renderer import these helpers to place states and draw arcs and curved wires. Those components are defined elsewhere.
