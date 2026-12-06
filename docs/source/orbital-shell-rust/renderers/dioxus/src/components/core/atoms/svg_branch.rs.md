## What this file is for
Lines: 1-22
This file renders the svg-branch pattern, a small diagram piece that shows a line splitting into several lines, merging several lines into one, or a diamond shape. It is one of a family of svg atoms that can be used as a standalone svg or as a group inside a larger svg. SvgBranchRenderer is a unit struct with an associated NAME constant, and the trait implementation returns it as the pattern name.

## Reading props
Lines: 23-41
render reads the position x and y, a variant with a default of fork, a branch count clamped to zero or more and cast to usize, a size scale, a colour through get_color_or and an opacity. The three lengths, the incoming line, the outgoing line and the vertical spread, are all multiples of the size, so one number scales the whole shape. The x position of the junction is the start plus the incoming length.

## Building the paths
Lines: 42-86
paths is a Vec of strings with capacity for one path per branch plus one. For a fork, the first path is a straight line to the junction, and each branch is a cubic Bezier curve from the junction to an end point. The fraction goes from minus one to one across the branches, with a special case for one branch to avoid dividing by zero, and the end height is the centre plus fraction times the spread. For a merge, the paths run the opposite way: each curve goes from a start point on the left to the junction, followed by a straight line out. The strings are SVG path data, with M, L and C commands. A diamond is built as a points string for a polygon.

```mermaid
flowchart LR
A[variant] --> B[fork paths]
A --> C[merge paths]
A --> D[diamond points]
B --> E[g element]
C --> E
D --> E
```

## Root or inner
Lines: 87-106
The asRoot prop, true by default, decides whether this atom is its own svg. The inner group gets the shared root attributes only when it is not the root, using an if expression that gives an empty Vec or the attributes. The group draws the diamond when asked, a path for each stored string, and a junction circle for forks and merges. When as_root is true, the group is wrapped in an svg with a view box built from the width and height, and the shared root attributes. Otherwise the group is returned on its own, so it can be placed inside another svg, which is composition by returning a different element type from one function body.

The registry, defined elsewhere, registers this renderer under the name svg-branch.
