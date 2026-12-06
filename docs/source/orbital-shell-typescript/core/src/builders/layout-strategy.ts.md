## What this file is for
Lines: 1-13

This very small file defines the LayoutStrategy type in the builders folder of the TypeScript core package. The header says it lists the layout strategies that the orb compose command accepts with its layout flag, and that the compiler's composition module is where they come from. Choosing one from the wiring is the Rust composer's job, so TypeScript only names the allowed values.

LayoutStrategy is a union of five string literals: sidebar, tabs, dashboard, wizard-flow and single. A union of string literals restricts a value to exactly those spellings, so a typo is a compile error. The type is erased at runtime.

```mermaid
flowchart LR
A[LayoutStrategy] --> B[sidebar]
A --> C[tabs]
A --> D[dashboard]
A --> E[2 more]
```

## How the crate uses it
Lines: 13-13

The builders index and the main builders module re-export the type, so code that prepares a plan can type its layout choice. What each strategy produces is decided by the Rust composer, defined elsewhere.
