## What this file is for
Lines: 1-27

This is the barrel file of the templates folder. It has no logic: every line is an export-from statement that makes a template visible from one path. The templates are full-page or feature-level components built from organisms and atoms.

The first line re-exports the TemplateProps type with the export type form, which exports a type only and removes it at compile time. The layout templates follow: DashboardLayout with its props and NavItem types, and AuthLayout with its props.

```mermaid
flowchart LR
A[templates index] --> B[DashboardLayout]
A --> C[AuthLayout]
A --> D[CounterTemplate]
A --> E[GenericAppTemplate]
A --> F[GameShell]
```

## Feature and game templates
Lines: 8-27

CounterTemplate comes next with its props, size and variant types, then GenericAppTemplate with its props type. GameShell and its props type are re-exported from a path in the game templates folder, so the game folder owns the component and this file only republishes it.

The last comment records that the genre-specific game view templates were removed, since game boards are now authored as lolo compositions of the game shell and not as React components. This is the repo's rule that composition is done in the language, not in per-genre React code.

How the crate uses it: code that imports a template takes it from this index. The same components also appear in the generated component registry by name.
