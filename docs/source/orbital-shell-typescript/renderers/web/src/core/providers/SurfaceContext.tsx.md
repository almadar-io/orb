## What this file is for
Lines: 1-22
This file keeps content blocks such as tables, calendars, lists and charts from painting a background box inside another box. Every block paints the theme owned surface-content class by default, so a patterned page never shows through one block and not the next. Anything that already is a surface, such as a Card, a dialog or a panel, marks its subtree, and blocks inside stay flat. The rule is declared ancestry, so a surface never nests inside another.

The imports take React and the SurfaceMode type from @almadar/core, which is re-exported with export type. SurfaceContext is a React context holding a boolean, defaulting to false. SurfaceBoundary is a component that provides true to its children, using the shorthand JSX attribute value with no right hand side, which means true.

```mermaid
flowchart LR
A[SurfaceContext] --> B[SurfaceBoundary]
A --> C[useContentSurface]
A --> D[useOnSurface]
```

## The hook
Lines: 24-43
ContentSurface is an interface with a className that is a string or undefined and a provide function that wraps a node. useContentSurface takes a SurfaceMode that defaults to auto. It reads the context, and the block paints only when the mode is auto and no ancestor is a surface. It returns the class when painting and a provide function that wraps the node in a boundary when painting or in a plain fragment otherwise. Returning an object with a function lets the component use one call for both decisions. useOnSurface exposes the context value directly.

Blocks and cards elsewhere in the renderer call these hooks, and the core index re-exports the file.
