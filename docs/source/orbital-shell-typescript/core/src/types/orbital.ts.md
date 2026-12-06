## What this file is for
Lines: 1-69
This file defines the Orbital, the atomic building block of an application. The header gives the formula: an Orbital is an Entity times Traits times Pages. An orbital can import other orbitals with a uses declaration and reach their parts through names such as Alias.entity, Alias.traits.TraitName and Alias.pages.PageName.

The file sits in the types folder of the TypeScript shell's core package, next to entity.ts, trait.ts, page.ts and the rest. The top is a long list of imports. Types and values are imported in separate statements: import type brings in a type that is erased at build time, and a plain import brings in a runtime value such as a Zod schema. Most of the file follows one habit: a TypeScript type, then a Zod schema that validates the same shape at run time.

## Use declarations and lazy pages
Lines: 70-176
UseDeclaration is a type alias for an object with from, as, an optional config override and an optional lazy flag. UseDeclarationSchema checks that from is non-empty and that the alias is PascalCase using a regular expression. The regex is part of the language contract, so aliases like Health or GameCore pass and lower-case ones are rejected.

LazyPage describes a page served by a behavior that is loaded only when the page opens. It records the path, the orbital name, the orbRef file, the links found inside the page, the protocol, which eager orbital came before it, the traits it places, and a list of LazyTrait values. LazyTrait carries a name, a dispatch mode, the events it listens to and whether it has a background tick. Their Zod schemas follow. A comment points at a kernel rule named EXEC-LOAD-2 for why the kernel registers some traits before the behavior loads, and that rule is defined elsewhere.

## Expect declarations
Lines: 177-381
ExpectDeclaration is the consumer-side requirement: a promise that a sibling orbital provides something, with the minimal typed slice this orbital relies on. It is an intersection of ExpectDeclarationShape with an optional strict flag. ExpectDeclarationShape is a discriminated union, a union whose members each carry a literal kind field, here identity, entity, event, page, state, transition and config. Checking kind lets the compiler know which other fields exist.

expectedEntityName switches on kind and returns the entity name for the entity and identity kinds and undefined for the rest. Listing every remaining case in the switch means the compiler flags this function if a new kind is added without a decision here. The comment says the compiler and the lowering crate have Rust counterparts.

ExpectDeclarationSchema mirrors the union with z.discriminatedUnion on kind. ExpectationDiagnosticSchema is a strict object (no extra keys allowed) with four diagnostic kinds, and OrganismExpectationsSchema is a record of orbital names to expectations plus diagnostics. The exported types come from z.infer, which derives a TypeScript type from a schema so the two cannot drift.

```mermaid
flowchart LR
A[ExpectDeclaration] --> B[identity]
A --> C[entity]
A --> D[event]
A --> E[page]
A --> F[3 more kinds]
```

## Entity references
Lines: 382-554
EntityCall is the call form of an entity reference: an extends key naming Alias.entity, with optional rename, extra fields, persistence and collection overrides. EntityRef is a union of an inline Entity, a string and an EntityCall.

isEntityReference, isEntityCall and isEntityReferenceAny are type guards. The first narrows to string, the second checks for the extends key with the in operator, and the third combines them. EntityRefStringSchema is a regex for Alias.entity, or the placeholder form Alias.orbitals.Name.entity. EntityCallSchema adds a refine step that rejects duplicate field names in the override list, with the reason given in a comment: duplicates would silently shadow each other when the inliner merges fields. EntityRefSchema is a z.union of the three forms.

## Page references
Lines: 555-744
PageRefObject is a reference to an imported page with overrides. It can change the path, rebind the linked entity, replace the trait list, and set page modifiers such as access, indexing, title, description, label, icon, roles and image. Several fields have an Id twin that the comments call dual-carry, optional until a later phase.

PageRef is a union of Page, string and PageRefObject. isPageReferenceString, isPageReferenceObject and isPageReference are the guards. The object guard requires a ref key and no name key, which tells a reference from an inline page. PageRefStringSchema, PageRefObjectSchema and PageRefSchema are the Zod forms.

## Orbital references and their overrides
Lines: 745-900
OrbitalRefObject is the long reference form orbital X = Alias.orbitals.Y with a body. Its fields are readonly records and arrays. Readonly marks a value the code may not mutate. The fields rename entities, fields, events and roles, remap pages and add mounts, trim traits with omit and only, add or retype fields with extend and retype, override config, persistence and entity header flags, and add listens into the imported set. Comments name the error codes that guard each override, such as ORB_O_EXTEND_FIELD_COLLISION. The comment says this form is transient: lowering sets it and the compiler's inline phase or the runtime resolver clears it.

OrbitalRefTraitOverride is the per-trait override surface, and OrbitalRefListen is an intersection of TraitEventListener with a trait name. The listing continues in the next part of the file.

## The orbital reference schema and ref parsing
Lines: 901-1070
OrbitalRefStringSchema and OrbitalRefObjectSchema validate the reference form. The object schema mirrors every field of the type, using z.record for the maps. It builds listens by calling TraitEventListenerSchema.extend, which adds the trait field to an existing schema.

parseOrbitalRef, isImportedTraitRef, parseImportedTraitRef, parseEntityRef and parsePageRef each use a regular expression and return a small object or null. Returning null instead of throwing is the error handling style here: the caller decides what an invalid string means. ImportedTraitRefStringSchema accepts a bare trait name or Alias.traits.TraitName.

```mermaid
flowchart LR
A[Reference string] --> B[Regex match]
B -->|match| C[Alias and name]
B -->|no match| D[null]
```

## Events and the Orbital type
Lines: 1071-1233
EventListener is a deprecated legacy interface. EventSource names the trait, transition or tick that emits an event. ComputedEventContract and ComputedEventListener are the computed forms, built by the resolver from trait-level emits and listens, and each has its Zod schema.

Orbital is an alias for OrbitalDefinition, and OrbitalDefinition is the main record. It has an optional id, name, description, visual_prompt, uses, expects and a spec flag, where a spec orbital contains only expects lines and provides nothing.

## The rest of OrbitalDefinition
Lines: 1234-1392
The remaining fields cover theme, services, the primary entity (an EntityRef), auxiliaryEntities that the inline phase fills in for name resolution, the required traits and pages arrays, computed emits and listens, an exposes filter, osGrants, the orbital's own declared config knobs, the transient reference field, domain context, design preferences, suggested guards, and types, a record of named struct aliases flattened to payload field trees. Comments explain which fields are computed by the resolver and which must never reach validation or a committed .orb file.

## Schemas, unwrapping and aliases
Lines: 1393-1510
TypeAliasMembersSchema accepts either an array of payload fields or a one-element tuple whose member has an empty name, used for dictionary, list and union aliases. OrbitalDefinitionSchema is a z.object of every field, with pages defaulting to an empty array. Its superRefine step adds a custom issue when an inline entity has no fields, and skips orbitals marked spec. A long comment explains a past bug where auxiliaryEntities was missing from the schema and zod silently dropped the unknown key.

unwrapTraitRef takes a TraitRef that may be a wrapper with a resolved trait and returns the trait and the call-site config. inlineTraitRefs maps over orbitals and replaces each wrapper with its inline trait, merging call-site config through mergeCallSiteConfigOverrides, using spread syntax to copy objects instead of mutating them. isOrbitalDefinition is deprecated. OrbitalInput is z.input of the schema, and OrbitalUnit and OrbitalUnitSchema are compatibility aliases.

The barrel file index.ts re-exports these names. Other files in the package such as schema.ts build the top-level OrbitalSchema from OrbitalDefinitionSchema, and the compiler and runtime resolver read the reference forms defined here.
