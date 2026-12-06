## What this file is for
Lines: 1-56
This file defines the JSON primitives of the core package. Any value that crosses a boundary, such as tool-call arguments from a language model, a file read from disk, or an HTTP body, is a JsonValue until a domain check narrows it. The header explains the design choice: the project bans unknown in typed boundaries, so a recursive JSON union takes its place.

JsonValue is a recursive type alias. A union lists the primitives, an array of JsonValue and an object whose values are JsonValue. A type may refer to itself inside array and object positions, which is how TypeScript describes tree-shaped data. JsonObject is the object form. JsonValueSchema is the matching Zod schema, built with z.lazy so the schema can refer to itself before it is fully defined. ToolArgs is an alias of JsonObject that exists so agent-facing code reads at the right level.

```mermaid
flowchart LR
A[JsonValue] --> B[JsonObject]
B --> C[ToolArgs]
A --> D[JsonValueSchema]
```

## RuntimeValue and the type guards
Lines: 57-106
RuntimeValue enumerates what a type guard may be handed: every primitive, Date, null, undefined and object. It stands in for unknown, which the repo forbids even at guard boundaries.

isJsonPrimitive, isJsonObject and isJsonArray are type guards. A function whose return type is written value is T tells the compiler that when it returns true, the argument has type T in the calling branch. Walkers use these to decide whether to recurse.

## From a rich value to a payload value
Lines: 107-132
jsonFormOf is a private function that mirrors what JSON.stringify would write. It keeps strings, booleans and null, turns non-finite numbers into null, refuses a bigint by throwing a TypeError, drops undefined, functions and symbols by returning undefined, writes a Date as an ISO string, maps arrays (replacing dropped items with null), and builds an object from entries while skipping dropped values. It calls itself for nested items, which is plain recursion.

toPayloadValue is the exported entry. It takes an object, null or undefined, returns null for the empty cases, and returns the JSON form. If the form is undefined it throws, because a bare function has no JSON form. The return type EventPayloadValue is imported from expression.js, and the comment says a JsonValue is itself a payload value.

Other code in the core package imports these types and guards instead of using unknown or Record string unknown. Where the UI hands back a rich value as an event payload, toPayloadValue converts it. The barrel file index.ts re-exports all of this file's public names.

```mermaid
flowchart LR
A[RuntimeValue] --> B[jsonFormOf]
B --> C[JsonValue]
D[toPayloadValue] --> B
D --> E[EventPayloadValue]
```
