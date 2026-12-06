## What this file is for
Lines: 1-22
SvgGrid draws a rectangular grid of dots, with chosen dots drawn larger and brighter. It belongs to the svg atom family. SvgGridProps extends A11yProps with x, y, cols, rows, spacing, nodeRadius, color, opacity, className, a highlights array of numbers, asRoot, width and height. As in the other atoms of this folder, asRoot decides whether the component draws its own svg.

## The component
Lines: 24-79
SvgGrid is a React.FC with defaults of four columns, three rows and a spacing of twenty units. The highlights default is an empty array. The accessibility attributes come from domPassthrough. A Set is built from the highlights so that lookups are fast and simple: has answers membership.

The grid is built with two nested Array.from calls. The first makes the rows and the inner one makes the columns, each using a length object and a mapping function whose first argument is unused. The result is an array of arrays of circles, which React renders as nested lists. The index of a dot is the row times the number of columns plus the column, and that index is both the React key and the value tested against the highlight set.

Each circle is placed from the origin plus the column or row times the spacing. A highlighted dot has a radius 1.6 times larger and full opacity, while others have 0.4 opacity.

```mermaid
flowchart LR
A[rows and cols] --> B[index]
C[highlights] --> D[Set]
B --> E[circle]
D --> E
```

The usual asRoot step follows: an svg wrapper with a viewBox from width and height, or the bare group. Marketing graphics elsewhere in the crate use the grid as a background pattern.
