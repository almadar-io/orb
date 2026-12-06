## What this file is for
Lines: 1-79

This module holds the orbital builders of the TypeScript core package: pure functions that construct and compose orbitals. Its header says it adds no new types. Everything uses existing core types such as Entity, Trait, Page, OrbitalDefinition and OrbitalSchema, which are imported with type-only imports from the types folder. A type-only import is erased at compile time, so it adds no runtime dependency.

The file groups its functions into builders for an entity and a page, utilities, and composition helpers. The top re-exports pull in applyTraitConfigOverrides, the LayoutStrategy and EventWiringEntry types, and the layout trait helpers from the builders folder, so this file stays the public face of that folder.

ensureIdField returns the given fields with an id field of type string added when none is present, using spread to prepend without mutating. plural appends an s. resolveEntityNameForBuilder is private and handles three shapes of EntityRef: a bare reference string, an entity call with an extends field, and an inline entity. It relies on guard functions imported from the orbital types, which are type predicates, functions whose boolean result tells the compiler how to narrow the argument.

```mermaid
flowchart LR
A[ensureIdField] --> B[makeEntity]
C[plural] --> B
D[resolveEntityNameForBuilder] --> E[pipe]
C --> E
```

## Entity, page and orbital builders
Lines: 80-148

MakeEntityOpts is an options interface with a name, fields, optional persistence, collection and seed instances. makeEntity ensures an id field, defaults persistence to runtime, and adds a collection only for persistent entities, derived from the lower-cased plural of the name. It uses conditional spreads, where a spread of an empty object adds nothing, so absent keys never appear as undefined.

MakePageOpts and makePage build a page bound to one trait through a traits array holding a ref. makeOrbital assembles name, entity, traits and pages into an OrbitalDefinition using a type assertion.

## Reference-form builders
Lines: 149-330

The comment explains the composition model: an imported orbital is a callable unit, and a reference site is a call site whose sibling fields are arguments. The compiler's inline pass applies those overrides to a clone of the imported unit. The helpers here are factories for the reference payloads and they omit undefined optionals so the result keeps the present-means-override rule.

MakeTraitRefOpts lists the overridable surfaces: from, ref, name, linkedEntity, linkedEntityId, events, typeArgs, fields, effects, listens, emitsScope and config. MakeTraitRefOptsTyped is generic over EventKey, ConfigShape and ListenKey, each with a bound or default. It extends an Omit of the plain options, which removes the four widened keys, then re-declares them with narrowed types. Generics with extends bounds let a caller fix the allowed names while the runtime stays unchanged.

makeTraitRef copies each field with an if check against undefined. MakePageRefOpts, MakePageRefOptsTyped and makePageRef do the same for pages.

```mermaid
classDiagram
MakeTraitRefOpts <|-- MakeTraitRefOptsTyped
MakePageRefOpts <|-- MakePageRefOptsTyped
MakeTraitRefOpts --> TraitReference : makeTraitRef
MakePageRefOpts --> PageRefObject : makePageRef
```

## Orbitals with uses and orbital values
Lines: 331-445

MakeOrbitalWithUsesOpts describes an orbital with a uses header, an entity reference, optional expects, auxiliary entities, trait references, optional pages and optional config. makeOrbitalWithUses builds the definition, threads the optional pieces with conditional spreads, and defaults pages to an empty array. The comment says derivation of expects lives in the orb command and builders never compute it.

ORBITAL_VALUE_IMPORT_ALIAS is the constant Source. orbitalImportFromValue takes an OrbitalValue and builds the import orbital it stands for. It destructures the value with a rest element to keep the remaining body, throws an Error when a use already carries the alias Source, maps trait overrides through Object.entries and Object.fromEntries, and merges config with mergeCallSiteConfigOverrides. The result has a reference body that holds the recorded override data.

parseProgram accepts program data. When it is an object with an orbitals array, each entry that passes isOrbitalValue is turned into its import orbital after parsing with OrbitalValueSchema, and everything else must already be IR; the final parse goes through parseOrbitalSchema.

## Atoms and composition helpers
Lines: 446-612

MakeAtomOrbitalTraitOverrides and MakeAtomOrbitalOpts describe the common atom shape. makeAtomOrbital builds one trait reference bound to the entity by linkedEntity, optionally one page reference, and calls makeOrbitalWithUses with a single uses entry. The comment says the entity binding lets the inliner rewrite every fetch and path reference inside the atom.

makeSchema wraps definitions into a schema with version 1.0.0 using a rest parameter. asDefinitions and asDefinition are private helpers that accept either a schema or a definition and use flatMap and the in operator to tell them apart. mergeOrbitals collects traits from several sources and clones each with structuredClone, so nothing is mutated. wire clones two traits, adds an emit to the source with a default internal scope and a listen to the target, and returns a tuple. extractTrait clones the first trait.

```mermaid
flowchart LR
A[makeAtomOrbital] --> B[makeTraitRef]
A --> C[makePageRef]
A --> D[makeOrbitalWithUses]
D --> E[makeSchema]
```

## Connect, compose and pipe
Lines: 613-799

connect clones two orbitals, adds an emit with default external scope to the first trait of the first and a listen to the first trait of the second, with a default trigger of INIT, and returns both clones as a tuple.

ComposeConnection and ComposePage are small interfaces. compose clones the orbitals, then for each connection finds the orbital owning the emitting trait and the one owning the listening trait by trait name, and adds the emit and listen. It then assigns pages to each orbital by checking which of the page's trait names the orbital holds, and returns a schema named Application unless a name is given.

pipe chains orbitals in order. It throws an Error unless the number of events is one fewer than the number of orbitals, wires each adjacent pair, generates one page per orbital named after the entity with a lower-cased plural path, marks the first as initial, and assigns them back.

Other modules in the crate and the generated std factories call these builders, since the header says everything else composes through them. The callers are defined elsewhere.
