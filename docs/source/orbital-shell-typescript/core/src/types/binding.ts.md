## What this file is for
Lines: 1-40
This file classifies the root of an at-binding expression. The prefix of a binding such as an entity or payload reference tells which runtime context resolves the rest of the path. The header says BindingRoot mirrors OirBindingRoot in the Rust core IR, so codegen, the runtime resolver and the verifier's schema walker share one narrow union. The long comment documents each root: entity, payload, state, config, user, trait, now, callsitePayload, pages, currentTheme, event, prevEvents, prevStates, fromState, toState and other. It notes that author-facing roots come from the i18n sigils table.

The file imports zod and the RuntimeValue type from the json module.

## The root union and its list
Lines: 42-94
BindingRoot is a union of eighteen string literals, including locale and fromEntity which the comment does not list. BINDING_ROOTS repeats the same names in a readonly array with the same members, in a stable order, annotated as readonly BindingRoot[]. Because the array is typed against the union, a misspelled entry fails to compile, although a missing entry would not.

KNOWN_ROOTS is a Set of strings built from BINDING_ROOTS minus other. toBindingRoot checks the set and returns the string cast to BindingRoot when present, and the literal other otherwise. The cast is safe because membership in the set was just tested.

```mermaid
flowchart LR
A[raw root string] --> B[toBindingRoot]
B -->|known| C[BindingRoot]
B -->|unknown| D[other]
```

## Trait references
Lines: 96-117
TraitFieldRef is a template literal type: the string at-trait-dot followed by any string. Template literal types let the compiler check part of a string's shape. TRAIT_REF_PATTERN is a regular expression requiring a capitalised trait name. isTraitFieldRef is a type predicate that checks for a string and tests the pattern, so a RuntimeValue can be narrowed to the template type. TraitFieldRefSchema is a zod string with the same regex and an error message.

```mermaid
flowchart LR
A[TRAIT_REF_PATTERN] --> B[isTraitFieldRef]
A --> C[TraitFieldRefSchema]
B --> D[TraitFieldRef]
```

## How the crate uses it
Lines: 117-117
The header names the codegen, the runtime binding resolver and the verifier's schema walker as consumers. The sibling bindings module re-exports binding helpers from the expression module and uses a related vocabulary. The Rust IR type is defined elsewhere.
