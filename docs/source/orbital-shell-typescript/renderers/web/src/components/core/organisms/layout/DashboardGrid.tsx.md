## What this file is for
Lines: 1-38

DashboardGrid is a multi-column grid for widgets and stat cards, with cells that can span several columns or two rows. The header says it uses the wireframe theme styling. It is a layout organism in the layout folder.

The imports include the A11yProps type from the core package, the cn class helper, domPassthrough, the Box component and useContentSurface with its SurfaceMode type, and DisplayStateProps from the parent types file.

DashboardGridCell is an exported interface for one cell: an optional id, content as a React node, a column span restricted to the literal numbers one to four and a row span of one or two. Using a union of literal numbers means the compiler rejects a span such as five, and the same union is used later to index the style tables. DashboardGridProps adds the surface mode, a column count of two to four, a gap of three sizes and the required array of cells.

## Style tables
Lines: 40-65

Four plain objects map the allowed values to Tailwind class strings: gapStyles, columnStyles, colSpanStyles and rowSpanStyles. The comments explain the idea of a viewport ladder: two columns at the small breakpoint, three at medium and four at large. The classes that start with at-max add overrides so that the grid also narrows when it sits inside a narrower container, which lets it respond to its container width and not only the window width.

Column spans follow the same ladder, so a wide cell never asks for more columns than the grid currently has.

## The component
Lines: 67-110

DashboardGrid is a React.FC with defaults of three columns, a medium gap and an automatic surface. useContentSurface returns an object with a className, which is set when the grid should paint its own surface, and a provide function. The component returns contentSurface.provide called with the Box tree, which wraps the tree in a context that tells nested blocks they sit on a surface.

The outer Box spreads domPassthrough(rest) and joins the grid classes. Each cell is a Box keyed by its id when it has one, using a loose comparison with null to catch both null and undefined, and by index otherwise. The cell class chooses the surface class or a hairline border when the grid is already on a surface, the column span, and the row span. The column span is clamped with Math.min so it never exceeds the number of columns, and a cast to the literal union is needed because Math.min returns a plain number. The content is cast to a React node. The file sets displayName and also exports the component as the default.

```mermaid
flowchart LR
A[cells prop] --> B[colSpanStyles]
A --> C[rowSpanStyles]
D[columns prop] --> E[columnStyles]
B --> F[DashboardGrid]
C --> F
E --> F
```

How the crate uses it: the layout index re-exports it, and the generated component registry maps the dashboard-grid pattern name to it.
