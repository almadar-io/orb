## What this file is for
Lines: 1-11

This TypeScript module belongs to the pattern-sync tool. It adds the family of accessibility attributes to a pattern's props schema. A pattern whose component props extend A11yProps from the core package forwards those attributes to its element, so they must be part of the schema for the validator and compiled codegen to accept them. Props the component declares itself keep their own schema.

It imports A11Y_ATTRIBUTES, a value, from the core package, and PatternEntry, a type, from the local types module with import type, which is erased at compile time. The local alias PropsSchema is the type of the propsSchema field of a PatternEntry, taken with an indexed access type. That reuses the real type instead of copying it.

```mermaid
flowchart LR
A[A11Y_ATTRIBUTES] --> C[withA11yProps]
B[PatternEntry type] --> C
```

## The withA11yProps function
Lines: 13-26

withA11yProps takes a propsSchema and a boolean forwardsA11y. If the flag is false it returns the input unchanged. Otherwise it copies the schema with the object spread, so the caller's object is not mutated, which is the usual immutable update style.

It loops over Object.entries of A11Y_ATTRIBUTES. If a name is already a key of the copy, tested with the in operator, it is skipped, so the component's own declaration wins. Otherwise it adds an entry with the types array copied, the description, and optionally enumValues and numericEnumValues. Those two optional fields are added with a conditional spread: spreading an empty object when the field is absent. Copying arrays with the spread operator prevents the shared constant from being changed later.

```mermaid
flowchart LR
A[forwardsA11y false] --> B[return input]
A2[forwardsA11y true] --> C[copy schema]
C --> D[add missing attributes]
```

## How the rest of the tool uses it
Lines: 26-26

The function returns the extended schema. The pattern extraction code in the same tool, defined elsewhere, presumably calls it for each component after it decides whether the component props extend A11yProps.
