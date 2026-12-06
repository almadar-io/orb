## What this file is for
Lines: 1-11

This TypeScript module belongs to the pattern-sync tool. It adds two universal entry animation props to a pattern's schema. Every pattern whose component forwards className can animate in: enter names the entry animation and enterDelay is its stagger step. The kind value entry tells both execution paths to turn them into the element's entry class, rather than pass them to the component.

It imports ENTER_ANIMATIONS and ENTER_DELAY_STEPS, values, from the core package, and the PatternEntry type from the local types module with import type. The alias PropsSchema is the type of PatternEntry's propsSchema field, taken by indexed access.

```mermaid
flowchart LR
A[ENTER_ANIMATIONS] --> C[withEntryProps]
B[ENTER_DELAY_STEPS] --> C
```

## The withEntryProps function
Lines: 13-30

withEntryProps takes a schema and returns a schema. The guard checks whether the key className is in the schema, using the in operator, and returns the input unchanged if not. That is the rule from the doc comment: only patterns that forward className can animate.

Otherwise it returns a new object built by spreading the old schema and adding two entries. The enter entry has types string, a long description saying that none opts out, enumValues copied from ENTER_ANIMATIONS with spread, and kind entry. The enterDelay entry has types number, a description, numericEnumValues copied from ENTER_DELAY_STEPS, and the same kind. Copying with the spread operator keeps the core constants from being shared by reference.

```mermaid
flowchart LR
A[has className] -->|no| B[unchanged]
A -->|yes| C[add enter]
C --> D[add enterDelay]
```

## How the rest of the tool uses it
Lines: 30-30

The function is pure: it never mutates its input. The extraction code in this tool, defined elsewhere, presumably applies it to every pattern, alongside the accessibility helper in the sibling a11y-props module.
