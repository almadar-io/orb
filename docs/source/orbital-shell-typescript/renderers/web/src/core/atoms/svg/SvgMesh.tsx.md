## What this file is for
Lines: 1-20
SvgMesh draws a network graphic: nodes placed on a circle with lines between some of them. It is part of the svg atom family. SvgMeshProps extends A11yProps with cx, cy, the node count, a radius, color, connectionDensity, opacity, className, asRoot, width and height.

## Layout helpers
Lines: 22-52
getNodePositions takes a center, a count and a radius and returns an array of objects with x and y. It uses Array.from with a length object and a mapping function. Each node's angle is its share of a full turn, shifted by minus a quarter turn so the first node is at the top. Cosine and sine convert the angle to coordinates.

getConnections builds every pair of node indexes with two nested loops, where the inner index starts after the outer one, so each pair appears once. The array has the type Array of two-number tuples. The density, clamped to the range zero to one with Math.max and Math.min, decides how many pairs to keep. The function rounds the count and returns the first that many pairs with slice. The choice is deterministic, so the same inputs always draw the same mesh.

```mermaid
flowchart LR
A[getNodePositions] --> C[SvgMesh]
B[getConnections] --> C
C --> D[lines]
C --> E[circles]
```

## The component
Lines: 54-110
SvgMesh is a React.FC with default center sixty, six nodes and a half density. It calls both helpers, then draws a group. The lines come first, mapped from the connection pairs with array destructuring in the parameter, and use low opacity. The circles come after so they sit on top. Each line is keyed by its pair of indexes.

The asRoot logic is the same as in sibling files: a standalone svg with a viewBox when true, or the bare group when false. Illustrations elsewhere in the crate use it to suggest connected systems.
