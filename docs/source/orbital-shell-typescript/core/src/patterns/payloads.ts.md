## What this file is for
Lines: 1-32
This file holds the canonical emit-payload shapes for the framework's data patterns, such as DataGrid, DataList, Timeline, CardGrid, List, Form and InfiniteScrollSentinel. It sits in the patterns folder of the TypeScript shell's core package, and it contains only types, so it produces no runtime code.

The header comment explains the motivation. Every emit site and every listener should agree on one contract, instead of writing inline object literals that erase the entity type. It also says the pattern-level payload contracts live here, while the generic primitives stay in the core types. The file imports two types from the expression module and one from the entity module, using import type, which is erased at compile time and cannot create a runtime dependency cycle.

## Item actions and selection
Lines: 33-78
ItemActionPayload is a generic type alias with a bound: its parameter T must extend EventPayloadValue, and it defaults to that bound. A bound restricts which types a caller may plug in, and a default lets callers omit the parameter. The alias is an intersection, written with an ampersand, of EventPayload and an object with an id and a row. An intersection value must satisfy both sides at once. The comment explains why: a plain interface is not assignable to the index signature in EventPayload under strict mode, while an intersection is.

SelectionChangePayload carries selectedIds as a readonly array of strings. The readonly modifier makes the array type reject mutation through that reference, which protects a payload that several listeners may share. LoadMoreRequestPayload is a plain alias of EventPayload with no extra fields, because the receiving trait knows its own cursor.

```mermaid
flowchart LR
A[EventPayload] --> B[ItemActionPayload]
A --> C[SelectionChangePayload]
A --> D[LoadMoreRequestPayload]
A --> E[EmojiPickPayload]
A --> F[FormSubmitPayload]
```

## Emoji and form submit payloads
Lines: 80-103
EmojiPickPayload extends EventPayload with a single string field named emoji, which an emoji picker emits through its pick event.

FormSubmitPayload is generic over the shape of the collected field values. Its parameter T is bounded by a record from string keys to FieldValue or undefined, and the default is that same record. So a typed form can pass a partial of its own entity and the trait's save handler sees that exact shape, while an untyped form falls back to the general one. The data field holds those values.

## How the crate uses it
Lines: 103-103
Component authors import these types at an emit site and use the satisfies operator to check conformance without widening the value. Generated trait reducers receive their payloads typed as one of these shapes. The comment also notes that verifiers could later compare a trait's declared payload with the pattern's emit shape, once the registry records a payload reference per prop. Where the pattern registry itself is defined is not shown in this file.
