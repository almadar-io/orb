## What this file is for
Lines: 1-24

This small module of the TypeScript core package answers one question about an orbital: does it fetch or persist its own primary record? It imports the OrbitalDefinition, SExpr and TypedEffect types with type-only imports, and the isInlineTrait type guard from the trait types, which is defined elsewhere.

touchesRecord is a private recursive function. It takes an effect, either a typed effect or an expression, and a record name. Effects here are arrays whose first element is the operator, so a value that is not an array cannot touch a record and the function returns false. It returns true when the array starts with fetch and its second element is the name, or starts with persist and its third element is the name. Otherwise it loops over the items and recurses into any item that is itself an array, so nested effects are found too.

Recursion over nested arrays lets one short function search a tree of any depth.

```mermaid
flowchart LR
A[touchesRecord] -->|nested arrays| A
B[orbitalTouchesOwnRecord] --> A
B --> C[isInlineTrait]
```

## The exported check
Lines: 16-24

orbitalTouchesOwnRecord reads the orbital's entity and extracts its name only when the entity is a non-null object with a name property, using the in operator and typeof to narrow the type. When there is no string name it returns false. Otherwise it examines the orbital's traits, treating a missing list as empty with the nullish coalescing operator. It uses nested some calls: some inline trait, which must pass isInlineTrait, whose state machine transitions have some effect that touches the record. The optional chaining operator handles absent state machines and effect lists.

The doc comment says only the orbital's own inline traits count. Other modules of the crate that decide whether an orbital is data bearing call it; those callers are defined elsewhere.
