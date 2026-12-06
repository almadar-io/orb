## What this file is for
Lines: 1-22
This file renders the svg-lobe pattern, a decorative shape made of pairs of ellipses, one above the other, in nested shells, which looks like the lobes of a brain or a flower. It is one of the svg atoms that can be a full svg or a group inside a larger svg. SvgLobeRenderer is a unit struct with an associated NAME constant, and the trait implementation returns it as the pattern name.

## Reading props and shells
Lines: 23-58
render reads the centre, the two radii, a rotation, a shell count, a colour and an opacity. The shell count is read as a number, cast to usize and clamped between one and three, so a program cannot ask for an absurd number of shells. A rotate transform string is built with format, rotating about the centre.

The shell specs are built with a range and map. The first shell has full scale and opacity. Each later shell is scaled down by thirty percent per step and drawn at half opacity. Each tuple holds the two radii for that shell, the y centres of the upper and lower ellipse, which are one radius above and below the centre, and the opacity. The tuples are collected into a Vec of five number tuples.

```mermaid
flowchart LR
A[shell count] --> B[scale per shell]
B --> C[ellipse pair]
C --> D[g with rotate]
```

## Root or group
Lines: 59-81
The asRoot, width, height and shared attributes follow the same pattern as the sibling svg atoms. The outer group carries the class, opacity and rotation, and an inner group for each shell draws the two ellipses with no fill and a stroke. A for loop with destructuring unpacks each tuple. If as_root is true, the group is wrapped in an svg with a view box, otherwise it is returned alone.

The registry, defined elsewhere, registers this renderer under the name svg-lobe.
