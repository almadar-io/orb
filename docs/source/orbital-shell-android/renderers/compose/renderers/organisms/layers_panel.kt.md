## What this file is for
Lines: 1-22
This file defines LayersPanelRenderer, an organism-tier Compose renderer that lists the orbitals of a program as a layers panel, with the traits and pages of each underneath. It has the usual props, Modifier and onEvent signature and is annotated Composable.

## Reading the program
Lines: 20-23
The orbitals come from the schema prop and its orbitals array, kept as JSON objects, or an empty list through the elvis operator when anything is missing. The selected id and the select event name come from the selectedId and onSelect props. The outer Column is padded and spaced by theme tokens.

```mermaid
flowchart LR
A[schema] --> B[orbitals]
B --> C[name button]
B --> D[traits]
B --> E[pages]
```

## Listing orbitals, traits and pages
Lines: 24-36
For each orbital, an AlmadarButton shows the name and sends the select event with the name as an id payload. It uses the secondary variant when the orbital is the selected one and ghost otherwise, which marks the selection. Then each trait is drawn as indented muted caption text; the name falls back to the ref when empty, using ifEmpty on a safe call chain. Each page is drawn as its path, also indented.

The structure follows the unit the runtime defines, an orbital with traits and pages. The panel only renders it, and selection is owned by the runtime, which sends back a new selectedId.

```mermaid
sequenceDiagram
User->>Name button: tap
Name button->>onEvent: onSelect with id
Runtime->>Panel: selectedId updated
```

The shell resolves this renderer by pattern name. AlmadarButton, AlmadarText and almadarJson are defined elsewhere in the package.
