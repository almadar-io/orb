## What this file is for
Lines: 1-20
SvgBranch draws a small decorative branching shape in SVG: a fork, a merge or a diamond. It lives in the svg subfolder of the atoms, a family of drawing atoms that share the same props style. The props extend A11yProps and include position x and y, a variant, the number of branches, a size scale, color, opacity, className, a width and height, and asRoot.

The asRoot prop is the key design idea of the whole family. When true, the default, the component wraps its drawing in its own svg element so it shows up anywhere. When false, it returns only the group, so it can sit inside a parent SVG.

## Path builders
Lines: 22-80
buildForkPaths and buildMergePaths are plain functions that return an array of SVG path strings. Both use a scale factor for the lengths. The fork emits one line into a junction, then for each branch computes a fraction between minus one and one, maps it to a vertical offset, and writes a cubic Bezier path from the junction. The merge does the mirror image: curves from spread start points into the junction, then one line out. A single branch gets a fraction of zero to avoid dividing by zero.

buildDiamondPoints returns a points string for a four-corner polygon, built as an array of template strings and joined with spaces.

```mermaid
flowchart LR
A[buildForkPaths] --> D[SvgBranch]
B[buildMergePaths] --> D
C[buildDiamondPoints] --> D
```

## The component
Lines: 82-150
SvgBranch is a React.FC with many defaults. It computes the accessibility attributes once with domPassthrough and stores them in a variable. A variable typed React.ReactNode, called inner, is assigned in one of two branches.

For a diamond, it draws a polygon. Otherwise it picks the fork or merge paths and maps each to a stroked path, plus a small circle at the junction for both fork and merge. The attributes are spread on the inner group only when asRoot is false, using a conditional that gives undefined otherwise; spreading undefined is harmless.

Finally, with asRoot it returns an svg with a viewBox from the width and height, and the same attributes. Without it, it returns the group in a fragment. Marketing and diagram sections elsewhere in the crate compose these shapes.
