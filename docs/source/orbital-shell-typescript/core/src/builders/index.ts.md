## What this file is for
Lines: 1-12

This is the index module of the builders folder in the TypeScript core package. It holds no logic. Its header calls it the builders module and says it gathers the reference-form builders and the plan's wiring and layout types, and that composing programs into an app is done by the Rust composer through the orb compose command.

In TypeScript, an index file re-exports names from sibling files so that other code imports from one place. The first three exports pull in applyTraitConfigOverrides from the apply-config-overrides file, the LayoutStrategy type from layout-strategy, and the EventWiringEntry type from event-wiring. The export type form marks an export that exists only for the type checker and is erased when compiled.

```mermaid
flowchart LR
A[builders index] --> B[apply-config-overrides]
A --> C[layout-strategy]
A --> D[event-wiring]
A --> E[builders module]
A --> F[layout-trait]
```

## Re-exports from the main builders module
Lines: 13-30

The comment says these are mirrored from the main builders file for a dual-export convention, so a consumer importing from the package builders subpath and one importing from this index get the same symbols. The names are the option types MakeTraitRefOpts, MakePageRefOpts, MakeOrbitalWithUsesOpts, MakeAtomOrbitalOpts and MakeAtomOrbitalTraitOverrides, written with an inline type keyword, then the functions makeTraitRef, makePageRef, makeOrbitalWithUses and makeAtomOrbital, the constant ORBITAL_VALUE_IMPORT_ALIAS, and the functions orbitalImportFromValue and parseProgram.

Mixing type and value names in one export list is allowed, because each type marker is applied per name.

## Layout trait helpers
Lines: 31-42

The last block re-exports from the layout-trait file the type MakeLayoutTraitOpts and the functions makeSlot, makeRenderUI and makeLayoutTrait. The comment says the std layout-shell molecules use them to build the canonical inline layout trait that wraps embedded atom traits through slot references.

The rest of the package imports from this index, and the definitions live in the sibling files named above.
