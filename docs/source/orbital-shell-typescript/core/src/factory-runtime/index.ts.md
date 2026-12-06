## What this file is for
Lines: 1-14

This is the index of the factory-runtime folder in the TypeScript core package. It contains no logic, only re-exports. The header calls the folder the pure data-driven equivalents of the per-behavior factories that the std codegen emits, and says it is the single canonical implementation shared by the std package's factory-runtime, the behaviors package's factory-runtime, and generated factory bodies and dispatch files.

In TypeScript an index file collects exports from sibling modules so that consumers import from one path. Splitting value exports from type exports keeps the type-only names out of the compiled output.

```mermaid
flowchart LR
A[factory-runtime index] --> B[extract-manifest]
A --> C[apply-params-to-orb]
A --> D[apply-params-to-whole-orb]
A --> E[types]
A --> F[manifest-types]
```

## Value exports
Lines: 15-30

From the extract-manifest file it exports extractManifest and paramFieldsFor. From the apply-params-to-orb file it exports a long list: applyParamsToOrb, applyDeclarationTraitRenames, applyDeclarationEntityRename, declaredEntityName, healEntityLedgerRows, healTraitLedgerRows, rebindInlineTraitEntity, rewriteEntityInInlineTrait, rewriteTraitRefsInTree, mergeCallSiteConfigOverrides and validateOrbitalFactoryParams. The type exports EntityDeclarationRename and WalkableData come from the same file with the export type form. From the apply-params-to-whole-orb file it exports applyParamsToWholeOrb.

## Type exports
Lines: 31-37

The types file contributes OrbitalFactoryParams, OrbitalTraitOverride, ParamValidationError and ParamValidationResult. The manifest-types file contributes OrbitalParamsManifest and ParamFieldDescriptor. Each is exported with export type, so it exists only for the compiler.

The std and behaviors packages re-export this index as their own factory-runtime, as the header says, and generated factories import from it.
