## What this file is for
Lines: 1-27
This file defines RuntimeDebuggerRenderer, an organism-tier Compose renderer that shows a collapsible debugging panel listing the orbitals and traits of a running program. It has the usual props, Modifier and onEvent signature.

It reads the palette, the schema object and a mode with default floating. The collapsed flag is remember state: it starts true in verify mode, and otherwise takes the defaultCollapsed prop, default true. The orbitals are read from schema as JSON objects, with an empty list as the fallback through the elvis operator.

## Header and toggle
Lines: 28-43
An AlmadarPanel frames the debugger. Its header Row holds a bug glyph, the title Runtime debugger, and a badge showing the mode. A local ghost button flips collapsed, with a chevron icon and an accessibility label that change with the state. The button is local, so toggling never sends an event to the runtime.

```mermaid
stateDiagram-v2
Collapsed --> Expanded : press chevron
Expanded --> Collapsed : press chevron
```

## Body
Lines: 44-62
When not collapsed, a divider and a scrollable Column appear with a maximum height. If there are no orbitals it shows Waiting for transitions. Otherwise each orbital name is drawn in bold monospace text, and under it each trait, either from a scalar value or the name field of an object, in a muted colour. This is a plain listing of what the program contains.

```mermaid
flowchart LR
A[schema] --> B[orbitals]
B --> C[orbital name]
B --> D[trait names]
```

The shell resolves this renderer by pattern name. AlmadarPanel, AlmadarMonoText and almadarScalar are defined elsewhere in the package.
