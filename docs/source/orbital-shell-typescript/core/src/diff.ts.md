## What this file is for
Lines: 1-33

This module compares two OrbitalSchema objects and protects against destructive changes. The header calls it pure: no input or output, only in-memory schema objects. It holds three families of functions: operational diffs that list structural changes for persistence, semantic diffs that name which language concepts changed, and a higher-level diff that wraps changes in an envelope.

The imports are mostly type-only: the schema, orbital definition, page reference, trait, page, state, transition and effect types, plus the changeset types SchemaChange, ChangeSetDocument, CategorizedRemovals, ChangesetValue, PageContentReduction and SemanticSchemaChange. Two real functions are imported, isInlineTrait from the trait types and isRoutePage and protocolName from the page types.

diffSchemas takes a before and an after schema and returns an object holding a list of changes. It keeps a counter in a closure called changeId, and nextId produces strings such as change-1. A closure is a function that keeps access to variables from the scope where it was created.

```mermaid
flowchart LR
A[diffSchemas] --> B[isDestructiveChange]
A --> C[categorizeRemovals]
C --> D[requiresConfirmation]
```

## Operational diff
Lines: 34-180

diffSchemas first compares the schema name and description and records a modify change with a path array, the before and after values and a readable description. It then builds two Maps from orbital name to the orbital and its index, using map over the array with a tuple per entry. A removed orbital is one present in the before map only, and an added one is present in the after map only. For an orbital present in both, it compares JSON.stringify of each side. When they differ it records a modify and then drills into the entity, the traits and the pages, each with its own JSON comparison, and finally compares services.

Using JSON text as a deep-equality check is simple, and it depends on both sides having the same key order.

## Removals and confirmation
Lines: 181-246

isDestructiveChange uses some to ask whether any change has the remove operation. getRemovals filters those changes. categorizeRemovals loops over the changes and sorts each removal into one of three arrays by the lower-cased target: critical for orbital, entity, state and page, standard for field, action, trait and traits, and minor for anything else. It returns a CategorizedRemovals with an empty pageContentReductions list. requiresConfirmation returns true when the critical list is not empty.

## Page content reduction
Lines: 247-321

detectPageContentReduction compares the pages before and after for implicit loss, where a page is modified without an explicit remove. Its parameters are arrays of unknown, so it uses small local arrow functions to extract a name and to count content with type assertions after runtime checks. Only the number of traits counts as sections, and actions are always zero. It builds a Map of the before pages by name, then for each after page with a before page computes how many sections were removed, and records a PageContentReduction with counts and an isSignificant flag set when any section went away. hasSignificantPageReduction uses some over that flag.

## Semantic diff helpers
Lines: 322-513

jsonEqual compares two values by their JSON text. setsEqual compares size and membership. namedTraitMap builds a Map from the name a trait is known by, so a plain string, an inline trait name, or the name or ref of a composed trait. composedSource returns the atom a composed trait points at, or null for an inline trait. traitConfigOf returns a trait's config. inlinePageMap keeps only inline pages and keys route pages by path and others by protocol and name.

isRenderUIEffect checks whether an effect is an array that starts with render-ui or renderUI. tKey builds a key from the state a transition comes from and its event. diffSemanticTransitions pairs transitions by key and reports guard-changed when the guards differ, and for changed effects reports render-ui-changed when the render-ui effects differ and effect-changed otherwise.

diffSemanticOrbital compares one orbital: entity fields, added and removed traits, a changed source atom reported as a removal plus an addition, trait config changes, event wiring on composed traits, state machine changes by states and transition keys, emits and listens, the theme, and the pages. It returns SemanticSchemaChange objects, each tagged with a kind string.

```mermaid
flowchart LR
A[diffSemanticOrbital] --> B[namedTraitMap]
A --> C[diffSemanticTransitions]
A --> D[inlinePageMap]
C --> E[isRenderUIEffect]
```

## Semantic diff entry point
Lines: 514-572

diffSchemaSemantics produces concept-level changes for canvas focus, command line narration and selective re-verification, unlike diffSchemas, which produces operational changes for persistence. It maps orbitals by name, reports orbital-added and orbital-removed, and when more than one orbital was added reports behavior-composed for the first. For each orbital in both versions it appends the result of diffSemanticOrbital with a spread. An app-level change to the theme or design tokens produces a theme-changed change for every orbital that does not already have one.

## The changeset envelope
Lines: 573-801

SchemaDiffSource is a union of known labels with the member string and an empty object, an idiom that keeps the known names in editor suggestions while still accepting any string. SchemaDiffMode is initial or update. SchemaDiffAuthor, SchemaDiffOptions, SchemaDiffChange, SchemaDiffSummary, SchemaDiffChangeset and SchemaDiff are interfaces for the envelope.

diffOrbitalSchemas accepts a null before. With no before schema every orbital is an add. Otherwise it compares orbitals by name, recording add, merge with previous value and value, and remove operations, and set operations for the name, version, description and summary. It fills the summary buckets, and builds the result through describeDiff, which writes a text such as plus or minus counts, and generateChangesetId, which uses crypto.randomUUID when the global has it and otherwise computes a small hash of the seed, count and time into a chg identifier.

```mermaid
sequenceDiagram
Caller->>diffOrbitalSchemas: before, after, options
diffOrbitalSchemas->>describeDiff: summary and mode
diffOrbitalSchemas->>generateChangesetId: name and count
diffOrbitalSchemas->>Caller: SchemaDiff
```

The rest of the crate and its callers, such as the persistence layer and the canvas, use these functions. They are defined elsewhere.
