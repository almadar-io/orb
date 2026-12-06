## What this file is for
Lines: 1-11

This is the barrel file for the layout organisms. Its comment says it exports the layout pattern components for adaptive UI. It contains only export-from lines, so it has no logic, and it lets other code import every layout component from one path.

```mermaid
flowchart LR
A[layout index] --> B[SplitPane]
A --> C[MasterDetailLayout]
A --> D[DashboardGrid]
A --> E[TabbedContainer]
A --> F[DockLayout]
```

## The exports
Lines: 7-11

Five lines each export one component with its types. SplitPane comes with SplitPaneProps. MasterDetailLayout comes with its props type. DashboardGrid is exported with its props and the cell type. TabbedContainer comes with its props and TabDefinition. The last line is the largest: it exports DockLayout together with the useDockLayout hook, the useCompactLayout hook, the COMPACT_MEDIA_QUERY constant, and the DockLayoutProps and DockLayoutContextValue types.

The inline type keyword on the type names marks them as erased at compile time, while components, hooks and the constant are real values. Exporting the hooks and the constant from the index is what lets other parts of the renderer share the single compact threshold instead of repeating it.

How the crate uses it: the organisms index re-exports this whole file with a star export, so anything listed here is also visible from the organisms index.
