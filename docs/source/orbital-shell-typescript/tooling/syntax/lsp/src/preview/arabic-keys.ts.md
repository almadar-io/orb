## What this file is for
Lines: 1-9
This module holds the Arabic vocabulary used by the RTL preview of .orb files. A file named with the ar.orb suffix uses Arabic JSON keys, such as the key for name and the key for orbitals. The preview needs to know which Arabic key plays which role, and what label to show in the page. The file has two constant tables and two small functions, and it imports nothing.

## The key table
Lines: 8-96
AR_KEYS is an object literal that maps Arabic keys to the English schema key each one stands for. It is grouped by comments: the schema root, the orbital, the entity, the trait, the state machine, events, transitions, pages, effects, and s-expression operators including array, object and validate operators with a slash in the name. Those keys are quoted because a slash is not valid in a bare property name, while plain Arabic words can be written without quotes since they are valid identifier names.

The object ends with as const, which makes it read-only and keeps every value as a literal type instead of widening it to string. That gives callers exact types for each mapping.

## The label table
Lines: 97-140
AR_LABELS maps English role names to the Arabic text shown as section headers and status messages, such as schema, entity, fields, traits, states, guards, effects, pages, yes, no, parse error, document closed, connected and disconnected. It is also declared with as const. The HTML shell and the renderers use these for every visible word, so the preview is fully Arabic.

## The helper functions
Lines: 141-162
isArabicSchema takes a parsed object typed as a Record of string to unknown and returns true when the top-level key for name is present. The in operator tests for a property name, so this is a cheap check with no parsing of values.

getSchemaValue takes the object, an Arabic key and an English key. It returns the value under the Arabic key if present, otherwise under the English key, otherwise undefined. The return type is unknown, which forces callers to check the type before use. This lets one renderer handle both a file with Arabic keys and a file with English keys.

```mermaid
flowchart LR
A[AR_KEYS] --> B[getSchemaValue]
C[AR_LABELS] --> D[Renderers]
E[isArabicSchema] --> D
B --> D
```

The preview folder uses this file widely: the Jazari renderer calls getSchemaValue, and the HTML shell reads AR_LABELS for its status text. The other renderers in the folder are defined elsewhere.
