## What this file is for
Lines: 1-25

This module holds getNestedValue, a function that safely reads a value from an object using a dot path such as company.address.city. Its header explains where it came from. It was moved here from the UI package, because emitted server code cannot import the UI package, which is a render substrate. A helper that server-side codegen needs, such as reading a mapped field of a listen payload, a template binding or a display column, has to live in core, and the UI package now re-exports it.

The imports are type-only: EventPayload, EventPayloadValue and FieldValue from the types index and UserContext. NestedValueInput is a union of the shapes the function accepts: an event payload, a payload value, a field value, a record of optional field values, a user context, null and undefined.

## The function
Lines: 26-62

The doc comment says the function was widened over the UI original to accept every shape a payload or field value can hold. A string, number or date at any level ends the walk with undefined, and an array is indexed by a numeric segment, as in rows.0.name, which matches object/get in both evaluators.

getNestedValue returns undefined at once for a null or undefined input, an empty path or a non-object input. It has a fast path: a path with no dot and an input that is not an array is a direct property read through a cast to a record type. Otherwise it splits the path on dots and loops. At each step it stops with undefined when the current value is null, undefined or not an object. For an array it requires the segment to match a regular expression of digits, and indexes with Number. For an object it reads the property through a cast. At the end it returns the value cast to FieldValue or undefined.

Casts here narrow values the compiler cannot prove, after runtime checks with typeof and Array.isArray have already separated the cases.

```mermaid
flowchart LR
A[object and path] --> B[split on dots]
B --> C[array: numeric index]
B --> D[object: property read]
C --> E[FieldValue or undefined]
D --> E
```

## How the crate uses it
Lines: 62-62

The file defines no other items. Server-side codegen and other modules of core call getNestedValue for payload and binding reads, and the UI package imports the same function from here. Those callers are defined elsewhere.
