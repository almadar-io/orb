## What this file is for
Lines: 1-22
This file renders the svg-grid pattern, a grid of dots with some dots highlighted, used as a background or diagram piece. It is one of the svg atoms that can be a full svg or a group placed in another svg. SvgGridRenderer is a unit struct with an associated NAME constant, and the trait implementation returns it as the pattern name.

## Reading props
Lines: 23-39
render reads the origin x and y, the number of columns and rows, clamped to zero or more and cast to usize, the spacing, the node radius, the colour and the opacity. highlights is an array of dot indices, read with get_array.

## Computing the dots
Lines: 40-57
The circles are produced by an iterator chain. A range over the rows is flat mapped, so that each row produces a range over the columns, mapped into pairs of a row and a column. The inner closure uses move so each pair captures its row by value. Then each pair becomes a tuple of x, y, radius and opacity. A dot is highlighted when any highlight value, read as an integer with as_int, equals row times columns plus column. Highlighted dots get a radius 1.6 times larger and full opacity, and others get opacity 0.4. The result is collected into a Vec of four number tuples with a type annotation.

```mermaid
flowchart LR
A[rows and cols] --> B[flat_map]
B --> C[dot tuples]
D[highlights] --> C
C --> E[circles]
```

## Root or group
Lines: 58-77
The asRoot flag, width and height follow the same pattern as the sibling svg atoms, and the shared root attributes are placed on the outermost element only. The group holds a circle element for each tuple, destructured in the for loop. If as_root is true, the group is wrapped in an svg with a view box, otherwise it is returned alone.

The registry, defined elsewhere, registers this renderer under the name svg-grid.
