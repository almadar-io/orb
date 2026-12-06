## What the file is for
Lines: 1-28
This file has one helper that lists an orbital's inline entity definitions. The doc comment says that access policies and the owner of an entity are the kernel's, so this file does not decide who can see what; it only collects the entities. That fits a rule of the project that the kernel owns meaning and TypeScript only carries shapes.

The function orbitalInlineEntities takes an OrbitalDefinition and returns an array of OrbitalEntity. It builds a list of references: the primary entity followed by the auxiliary entities, using the spread syntax and the nullish coalescing operator to treat a missing list as empty. The doc comment explains that an auxiliary entity is one an import brought along, so a linked entity naming an imported atom's own entity resolves here and not among the primary entities alone.

The loop keeps a reference only if it is a non null object with a fields property, which is the form of an inline definition. The in operator checks a property by name. Strings and entity calls are skipped, because they are forms from before the inline phase and the comment says they never reach this function by the time a schema is served. The cast to OrbitalEntity follows the check. The package index re-exports the function.

```mermaid
flowchart LR
A[Orbital] --> B[Primary and auxiliary refs]
B --> C[Keep inline objects]
C --> D[Entity list]
```
