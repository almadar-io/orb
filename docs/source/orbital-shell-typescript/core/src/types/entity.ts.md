## What this file is for
Lines: 1-32
This file defines the entity types of an Orbital Unit. The header calls OrbitalEntity the nucleus of the unit. It sits in the types folder of the TypeScript shell's core package and imports zod, the entity id schema and type, field types, the semantic asset reference, JSON types and the S-expression schemas.

EntityPersistence is a two-member string union, persistent or runtime. The comment says persistent entities are stored in a database and have a collection, and runtime entities exist only at runtime. EntityPersistenceSchema is a z.enum of the same two names.

## The OrbitalEntity type
Lines: 34-146
OrbitalEntity is an object type with a required name and a list of fields, and many optional members. Each has a doc comment. The members include a dual-carry id, persistence, shared, identity, browser and store flags, four policy expressions named read_policy, create_policy, update_policy and delete_policy, access_waivers, invariants, indexes, collection, instances, localeInstances, timestamps, softDelete, description, visual_prompt and assetRef.

The policies are S-expressions, meaning data held as nested arrays. The comments say read_policy is a per-row predicate that is anded with any call-site filter and cannot be bypassed. access_waivers records a declared omission, which behaves like no policy but tells a lint that the author considered it. invariants and indexes are declarations that change checking and cost but not results. The flags are orthogonal: shared, identity and browser can combine with persistence in different ways, as the comments explain.

```mermaid
classDiagram
OrbitalEntity --> EntityField : fields
OrbitalEntity --> SExpr : policies
OrbitalEntity --> SemanticAssetRef : assetRef
OrbitalEntity --> EntityRow : instances
```

## The zod schema and aliases
Lines: 148-212
OrbitalEntitySchema is a z.object that mirrors the type. Comments warn about a hazard: z.object strips unknown keys rather than rejecting them, so a field that exists only in the Rust serde struct works on the compiled path and silently vanishes on the interpreter path. The schema therefore has to stay in step with the Rust EntityDefinition, and the policies and waivers use snake_case keys because Rust has no rename on that struct. persistence has a default of persistent, applied by the schema.

OrbitalEntityInput is the pre-parse type. Entity and EntitySchema are preferred aliases. instancesForLocale takes a Pick of two members, looks up the locale block with optional chaining and falls back to the general instances, then to an empty array.

## Persistence helpers
Lines: 214-275
isRuntimeEntity tests whether persistence equals runtime. isClientResident is true for a runtime entity or a browser entity, and the comment says it is the twin of a Rust function. storesRowsInBrowser tests the browser flag, and the comment says a runtime entity's rows stay in the server's per-session store. persistenceModeAllowsOverrides takes a persistence mode and a dataBearing flag with a default of false, and allows overrides for persistent, undefined or a data-bearing runtime entity. A default parameter value is used when the caller omits that argument.

## Field values and rows
Lines: 277-384
FieldValue is an alias of JsonValue, with FieldValueSchema as its twin. A date is its ISO string and an absent field is an absent key. ControlValue is a deliberately separate transport type: what a form control puts on the bus, listed as string, number, boolean, null, string array or FileValue. The long comment explains the separation, saying the open type stays at the boundary and conversion happens in the receiving transition.

isFieldValue is a recursive type predicate that accepts null, scalars, arrays and plain objects whose members are all field values, and rejects dates. EntityRow is the intersection of an object with an optional string id and a record of string keys to field values. EntityRowSchema uses z.object with catchall of the field value schema. EntityWith takes a type parameter S bounded by object, and intersects EntityRow with S. The comments explain that the same declaration both makes TypeScript check required fields and lets the pattern-sync tool write the entity prop's shape into the registry. EntityData is a record of entity names to row arrays.

## How the crate uses it
Lines: 384-384
The bus, row-query and service modules import EntityRow, FieldValue and their schemas from here. The Rust EntityDefinition twin is defined in orbital-core and is not part of this file.
