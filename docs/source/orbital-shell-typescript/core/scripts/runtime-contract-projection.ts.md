## What the file is for
Lines: 1-14
This file holds the pure function that reduces the patterns registry to its runtime contract, used by generate-runtime-contract.ts. It imports only a type, PatternsRegistry. A recursive type Json is defined as a union of string, number, boolean, null, arrays of itself and objects whose values are Json, which describes any JSON value without using any.

Five constant sets name keys. ENTRY_DESIGN_TIME_KEYS lists the entry level fields that only matter at design time: description, suggestedFor, typicalSize and sourceFile. PROP_DESIGN_TIME_KEYS lists the prop level ones: description, example, enumValues and numericEnumValues. The other three sets say where a prop schema nests: child keys items, mapValue and schema, a map key properties, and a list key callbackArgs. They are typed ReadonlySet, so they cannot be changed. isRecord is a type guard: its return type value is a record tells the compiler the value is an object inside the true branch.

```mermaid
flowchart LR
A[Json type] --> B[isRecord]
C[Key sets] --> D[Strip rules]
```

## Stripping a prop schema
Lines: 15-26
stripProp walks one prop definition. A value that is not a record is returned as is. Otherwise a new object is built from the entries. Keys in the design time set are skipped. A child key is stripped recursively. A map key, when the value is a record, has each child stripped, using Object.fromEntries over the mapped entries. A list key, when the value is an array, has each element stripped. Any other key is copied. The recursion follows the shape of the nested schemas, so the removal reaches every depth.

```mermaid
stateDiagram-v2
[*] --> Skip : design time key
[*] --> Recurse : nested key
[*] --> Copy : other key
Skip --> [*]
Recurse --> [*]
Copy --> [*]
```

## Projecting the registry
Lines: 27-42
projectRuntimeContract is the exported function. Its doc comment says it returns the registry without the design time fields no running client reads: descriptions, examples, enum value lists, source paths and recommender hints. For each pattern entry it copies every key except the entry level design time ones, and handles propsSchema specially by stripping each prop. The cast with as Json is used where the entry type is wider than the helper accepts. The result is an object with one key, patterns. The generator script calls it, and the output is the smaller JSON a client loads.

```mermaid
flowchart LR
A[Registry] --> B[Drop entry keys]
B --> C[Strip props schema]
C --> D[Runtime contract]
```
