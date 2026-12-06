## What this file is for
Lines: 1-17
This file is the top barrel of the components folder in the web renderer. It has no logic, only export star statements, each of which re-exports every public name of another module.

The first four lines pull in the core tiers: atoms, molecules, organisms and templates from the core folder. A comment then says the drawable render-ui patterns, which need no 3D library, are part of the pattern import surface, and a line re-exports the game patterns file. That file, listed by name elsewhere in this folder, supplies the Draw atoms and layers.

```mermaid
flowchart LR
A[components index] --> B[core atoms]
A --> C[core molecules]
A --> D[core organisms]
A --> E[core templates]
A --> F[3 more modules]
```

## Hooks and types
Lines: 9-17
Two empty comment blocks mention utility re-exports, so clients could import helpers such as cn from the index, but no line follows, so nothing is re-exported there. The hooks folder is re-exported with an export star, so a client can import useEventBus from this index. The last line re-exports the slot host manifest types from the types folder: SlotHostRegion, SlotHostManifest and the helper assertUniqueSlotsPerHost, according to the comment.

An export star does not re-export a default export, and when two starred modules export the same name TypeScript reports an ambiguity, so the modules must keep names distinct.

## How the crate uses it
Lines: 17-17
This file does not show its importers. Other code in the web renderer, defined elsewhere, imports components through this single entry. The game molecules barrel is not included here, so game components that are not patterns are imported from their own path.
