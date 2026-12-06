## What this file is for
Lines: 1-14
This file defines types for tracking changes to a schema: changesets, snapshots, removal categories, history metadata and semantic change kinds. The header says the server package uses them for Firestore storage and consumers use them for type safety. It sits in the types folder of the TypeScript shell's core package, and imports six types only, from the schema, orbital, trait, entity, page and expression modules.

## Changes and changesets
Lines: 15-88
ChangesetValue is a union of a JSON-shaped payload, a single schema fragment such as an Orbital, Trait, Entity, Page or OrbitalSchema, and arrays of those fragments. A union type lets one field hold several shapes while the compiler still checks every use.

SchemaChange records one change: an id, an operation union of add, modify, remove and rename, a target, a path of strings and numbers, optional before and after values, a description and optional reason and dependsOn. ChangeAuthor tells an agent from a user. ChangeSummary counts added, modified and removed. ChangeSetDocument ties them together with a version, timestamp, source union, author, optional trigger, the changes, a summary, a status of applied, reverted or pending, and a description. The comment gives the Firestore path where it is stored.

```mermaid
classDiagram
ChangeSetDocument --> SchemaChange : changes
ChangeSetDocument --> ChangeAuthor : author
ChangeSetDocument --> ChangeSummary : summary
SchemaChange --> ChangesetValue : before and after
```

## Snapshots and protection
Lines: 90-135
SnapshotDocument stores a whole OrbitalSchema with a reason and an optional version. CategorizedRemovals sorts removals into critical, standard and minor lists of SchemaChange, and a list of PageContentReduction. The comments say critical removals, such as states, pages and entities, always need confirmation, standard ones are snapshotted automatically, and minor ones are only tracked. PageContentReduction counts components, actions and displays removed from a page, with before and after section and action counts and an isSignificant flag.

## History metadata and semantic changes
Lines: 137-197
HistoryMeta and ValidationMeta are small interfaces stored in the main app document for quick access, holding the latest ids and counts and the error and warning counts.

SEMANTIC_CHANGE_KINDS is a constant tuple of fourteen kind strings ended with as const, such as orbital-added, trait-config-changed and render-ui-changed. SemanticChangeKind is derived from it with an indexed access type. SemanticSchemaChange names what concept changed and where, with the kind, the orbital name and optional trait, transition event and field names. The comment says canvas focus derivation, CLI narration and selective re-verification use it.

## How the crate uses it
Lines: 197-197
The app types import CategorizedRemovals from this file for save results. The server package named in the header stores these documents. The schema and orbital types are defined elsewhere.
