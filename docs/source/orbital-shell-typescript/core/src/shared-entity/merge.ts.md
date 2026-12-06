## What this file is for
Lines: 1-32
This module is the shared-entity frame merge. Several traits bound to one shared entity each contribute field writes per frame, and exactly one render trait paints the merged result. The header says both execution paths fold writes through these same functions, the JS interpreter and the generated TypeScript from the Rust shell's code generation, so state merges identically on both.

It imports EntityRow and FieldValue as types. EntityFieldWrite is an interface with readonly field and value members, where the value may be undefined to mean a writer copying an absent field back. EntityFrameState is a type alias of EntityRow, so shared snapshots need no conversion at their boundaries.

## Merging writes
Lines: 34-52
mergeEntityFrame folds an ordered list of writes onto the current state. With no writes it returns the same object. Otherwise it copies the state with the spread operator, so the input is never mutated, and applies each write in order. An undefined value deletes the key and any other value sets it. A later write to a field overwrites an earlier one, and fields that no write mentions are carried over, so disjoint writers never clobber each other. The parameter is a readonly array, which promises the function will not change the list.

```mermaid
flowchart LR
A[current state] --> C[mergeEntityFrame]
B[ordered writes] --> C
C --> D[next state]
```

## Resolving the entity view
Lines: 54-83
resolveEntityView builds what a trait's at-entity binding reads. It takes one input object with optional frame, optional row, optional id and a required list of allowed frame keys, and destructures it. The comment explains the trust rule: a client frame travels on the wire, so it is untrusted and may only contribute keys on the allowed list, and never id. The function loops over the allowed keys, skips id and copies a key only when Object.prototype.hasOwnProperty.call confirms the frame owns it. Then Object.assign copies the row over the view, so a real row column always wins, and an explicit id wins over everything. The layering is declared defaults, then fetched row, then frame, with row and id overriding.

## Stripping frame fields
Lines: 85-96
omitFrameFields copies a row and deletes each listed frame key, so untrusted frame or scratch view state never reaches the store. The delete operator removes a property from the copy only.

```mermaid
sequenceDiagram
Client->>resolveEntityView: frame
resolveEntityView-->>Trait: view
Trait->>omitFrameFields: row
omitFrameFields-->>Store: clean row
```

## How the crate uses it
Lines: 96-96
By the header, both the interpreter and the generated server call mergeEntityFrame, resolveEntityView and omitFrameFields, and both persist paths call omitFrameFields before a store write. Those callers are defined elsewhere.
