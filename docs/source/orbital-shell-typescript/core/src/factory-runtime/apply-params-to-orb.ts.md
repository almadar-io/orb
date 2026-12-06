## What this file is for
Lines: 1-60

This module holds applyParamsToOrb, the pure runtime overlay that takes a resolved orbital program and a set of caller parameters and produces an orbital definition with those parameters applied. The header says it equals the body that the std codegen used to emit inline for every std factory, lifted out so that team-published behaviors stored in Firestore can use the same overlay and so std factories can become one-line wrappers. It is data in, data out, with no input or output.

The imports are large. A type-only block brings in effect, entity, expression, orbital, schema, page, trait and config types from the types index. A value block brings in guards and helpers: isCallSiteConfigDeclaration, isConfigFieldSchema, mergeCallSiteConfigOverrides, overrideDeclaredKnobs, persistenceModeAllowsOverrides and ledgerRename. The builders supply makeOrbitalWithUses, makePageRef and makeTraitRef, and the data-bearing module supplies orbitalTouchesOwnRecord. The manifest and factory parameter types come from sibling files.

## Validating parameters
Lines: 61-135

validateOrbitalFactoryParams takes a manifest and a raw object and returns a ParamValidationResult. That type is defined in the types file and is a result object with an ok flag, either carrying the params or an error with a kind tag. This is the explicit-result style of error handling: instead of throwing, the function returns a value that a caller must inspect.

It rejects null and arrays, builds a Set of allowed keys from the manifest's paramFields, and returns an unknown-key error for any other top-level key. It then checks traitOverrides is an object whose keys are in the manifest's traitNames, and checks config is an object whose keys are in the manifest's configKeys, defaulting to an empty list. A cast to OrbitalFactoryParams follows only after the structural checks.

OverlayContext is a small interface with readonly fields: the canonical entity name, the canonical entity and a data-bearing flag.

```mermaid
flowchart LR
A[raw params] --> B[validateOrbitalFactoryParams]
C[OrbitalParamsManifest] --> B
B -->|ok| D[OrbitalFactoryParams]
B -->|error| E[ParamValidationResult]
```

## Entity construction
Lines: 136-238

assertResolvedEntity throws an Error when an orbital's entity is still a string reference or an extends call, because the overlay needs a resolved program. findOrbitalOrThrow finds an orbital by name or throws with a list of the available names. Throwing is used for programmer errors, while validation uses result values.

buildEntity merges the canonical fields with extra fields from the params. It checks each extra enum field has a non-empty values array and each relation field has an entity and a cardinality of one or many. The merged list keeps canonical fields whose names are not overridden and appends the extras. persistenceModeAllowsOverrides, defined elsewhere, decides whether persistence and collection may change given the canonical persistence and the data-bearing flag. The result is a new Entity with the effective name, persistence and fields, with a collection derived from the entity name when a runtime record is made persistent.

## Rewriting entity names inside trait bodies
Lines: 239-430

Type aliases TraitOrInline, PageOrRef and TraitRefObject are derived from OrbitalSchema with indexed access types and Extract, so the file never restates shapes. isTraitReferenceObject and isPageRefObject are type guards.

rewriteInlineLinkedEntity is generic over a type with an optional linkedEntity, returning the same type. ENTITY_POSITIONAL_OPS lists operators whose entity is positional: fetch and spawn at index one, and persist at index two when the action is create, update or delete. ENTITY_VALUED_PROPS names object keys that hold an entity.

rewriteEntityInSExpr recursively rewrites an S-expression, the nested array and object form the language uses. A string that is the old binding or begins with it plus a dot gets the new name. An array whose first element is a known operator and whose entity slot equals the old name gets the new name in that slot, and everything else maps recursively. rewriteEntityInSExprMap does the same for object values. Smaller helpers rewrite payload field types, event contracts, listeners and ticks. rebindInlineTraitEntity and rewriteEntityInInlineTrait apply all of that to a trait's state machine transitions, initial effects, ticks, emits and listens, returning a new trait and doing nothing when the names are equal.

```mermaid
flowchart LR
A[rebindInlineTraitEntity] --> B[rewriteEntityInInlineTrait]
B --> C[rewriteEntityInSExpr]
B --> D[rewriteTick]
B --> E[rewriteEventContract]
B --> F[rewriteListener]
```

## Trait renames by id
Lines: 431-633

rebuildTraits and rebuildPages pass inline traits through unchanged and normalize reference objects through makeTraitRef and makePageRef. The comment states the stamp-before-rename rule: traits and pages are emitted under canonical names, and renames are applied afterwards to declarations only.

WalkableData is a recursive type alias describing the JSON-like trees a walker visits. rewriteTraitRefToken rewrites one at-trait-dot-name string with a boundary check so a longer name is not matched by prefix. rewriteTraitRefsInTree applies that to any tree, copying as it goes. rekeyTraitEmbedIds moves keys of a side map from old to new names, copying only when needed.

applyDeclarationTraitRenames takes a schema, a map of renames and a timestamp. It renames trait declarations, walks each for embed tokens, re-keys the embed id side map, rewrites page trait references, and records each renamed trait id so the ledger entries are updated through ledgerRename. The long comment explains why: a rename that touched only the declaration once left a dangling reference while validation stayed green.

## Entity renames and ledger healing
Lines: 634-801

declaredEntityName returns the name of an inline entity or the entity of an import reference. EntityDeclarationRename is a pair of from and to. applyDeclarationEntityRename renames only the visible declaration surface: the entity name and each trait and page linkedEntity equal to the old name. Body tokens and stamped ids stay as they are, because readers resolve them by id. It also updates the ledger.

healEntityLedgerRows and healTraitLedgerRows walk the schema and, where a declaration with an id disagrees with the ledger entry's current name, call ledgerRename so a corrective rebuild does not leave a name mismatch behind. The trait version derives a name from the name field or the last segment of the ref.

```mermaid
stateDiagram-v2
[*] --> Canonical
Canonical --> Stamped : stamp ids
Stamped --> Renamed : declaration rename
Renamed --> Healed : ledger rows agree
```

## The overlay itself
Lines: 802-915

applyParamsToOrb takes the program, an orbital name, an unused manifest, and the parameters. It finds the orbital, asserts a resolved entity, computes the effective collection, and builds an OverlayContext. Then it calls makeOrbitalWithUses with the orbital's uses, expects, a built entity and rebuilt traits and pages. The expects pass through untouched because they name sibling entities.

After that it folds the orbital's own declared config knobs through overrideDeclaredKnobs, applies traitOverrides to reference traits by name, merging config with mergeCallSiteConfigOverrides, checking that events is a record of strings, and setting linkedEntity, emitsScope and listens. The comment says the name override is deliberately not applied here. Finally it applies a page path to the first page reference.

The rest of the crate reaches this through the factory runtime index, which re-exports it with the other helpers. Other files of the factory runtime define the manifest and params types. The std factories and persisted behaviors call it.
