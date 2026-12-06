## What this file is for
Lines: 1-27
This file defines DashboardGridRenderer, an organism-tier Compose renderer that lays out dashboard cells in a responsive grid with column spans. It has the usual props, Modifier and onEvent signature. The cells prop is an array of objects, each with a colSpan and a content node.

The declared column count defaults to three and is clamped between two and four with coerceIn. The gap comes from almadarSpaceFor, and the density, geometry and palette come from composition locals.

## Loading, error and responsive columns
Lines: 28-39
An if chain handles isLoading with a skeleton slot and an error object with error text. Otherwise AlmadarBoxWithConstraints measures the available width. A when without a subject picks the actual column count: one below the small breakpoint, at most two below medium, at most three below large, and the declared count above that. The helper minOf caps the declared count. The layout therefore depends on the box's own width, not the screen's.

```mermaid
flowchart LR
A[maxWidth] --> B[breakpoint check]
C[declared columns] --> B
B --> D[actual columns]
```

## Packing cells into lines
Lines: 40-50
The code builds lines as a mutable list of mutable lists. For each cell the span is clamped between one and the column count. When there is no line yet, or the cell does not fit in the space left, a new line starts and used resets to zero. The cell is added to the last line and used grows by its span. This is a greedy row packing, done on every composition from the props.

## Drawing the grid
Lines: 51-75
A Column spaces the lines. Each line is a Row with intrinsic minimum height so cells in one row share the tallest height. Each cell is a Box weighted by its span, clipped to a rounded shape, bordered and padded from the density tokens, and filled with AlmadarNode, which renders the cell's content JSON. After the cells, any unused columns become a weighted Spacer so partial rows keep their cell widths.

```mermaid
sequenceDiagram
Props->>Packer: cells with spans
Packer->>Row: cells that fit
Row->>AlmadarNode: cell content
```

The shell resolves this renderer by pattern name. AlmadarNode, AlmadarSkeletonSlot and AlmadarBreakpoints are defined elsewhere in the package.
