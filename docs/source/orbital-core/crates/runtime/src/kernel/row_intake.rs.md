## What this file is for
Lines: 1-35
A row that arrives from outside the kernel, such as from a host store, is checked once, where it arrives, against the fields its entity declares. After that its values are trusted (gap G-CROSS-335). This file holds that check. It sits in the kernel module of the runtime crate and extends RuntimeKernel with intake methods.

entity_struct turns an EntityDefinition into an OirType::Struct, a record type with one OirField per named field. It loops over fields, skips unnamed ones with a let-else, and builds each field's shape through field_shape. The question mark with map_err adds the field name to a ShapeError so the error names the path. Each field is marked not required, because a working row of a trait is unsaved. no_shape_misfit formats the message when an entity has a field with no declared shape.

## Building and caching the row shape
Lines: 37-91
row_shape returns an optional shared DeclaredShape for an entity type. It checks a cache in the registry, guarded by a read lock, and on a miss builds the shape and stores it under a write lock. The shape is wrapped in an Arc so callers share it.

build_row_shape gets the entity definition and builds its struct. It then calls DeclaredShape::with_resolver with a closure that resolves any named type the row mentions: first as another entity, then by searching every registered program for a type alias, in program types and orbital types, chained as iterators. find_map and transpose turn a nested Option of Result into a Result of Option. row_misfit converts the three outcomes of row_shape into an optional error message.

```mermaid
flowchart LR
A[row_shape] --> B[cache]
A --> C[build_row_shape]
C --> D[entity_struct]
C --> E[resolver]
```

## Checking rows
Lines: 93-117
rows_misfit takes any iterator of row references, written as impl IntoIterator with a lifetime parameter a, and returns the first misfit message. created_rows_misfit does the same for rows a store creates, but a row with no id gets an empty id inserted first, because the store assigns one. It uses Cow, clone on write, so a row that already has an id is borrowed and only a changed row is cloned and owned.

## Checking answers
Lines: 119-176
checked_answer looks at the request to find the entity type, then matches the IoAnswer. A single Row, a list of Rows, a Page, or the created and updated rows of a Wrote answer are each checked. A misfit turns the Ok into an Err with map_or. Other answers pass through unchanged with the other arm.

row_misfit_against calls misfit_of_shape from the evaluator crate. A null row passes. Otherwise it builds the message with the entity name, the id, the path of the bad field and the actual value kind.

## Tests
Lines: 178-213
The shape_tests module has two tests. One shows an object field with no declared properties produces a typed error naming the field, while a record with properties has a shape. The other builds a u8 field and checks 200 fits, while 300 and negative one do not. Other kernel files call checked_answer when an answer arrives from the host.
