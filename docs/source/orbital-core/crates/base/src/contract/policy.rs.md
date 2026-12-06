## What this file is for
Lines: 1-30
This module reads access policies and seed data together. It sits in the contract part of the base crate of orbital-core. Its job is to answer one question about a program: which columns of which entities mark a row as owned by the viewer, so that seeded sample rows can be stamped with the viewer's id.

The file opens with a cfg_attr style import guard: when the std feature is off, it pulls in the std prelude. This is conditional compilation, where the cfg attribute includes or drops an item depending on build features. The imports bring in the schema types EntityDefinition, EntityRef, SExpression and OrbitalSchema, the Value type, and HashMap.

The first function, mock_candidates, takes a declared mock string and returns a Vec of string slices. It splits on commas, trims each piece and drops empty ones, using an iterator chain with map and filter. The return type borrows from the input, so the slices live as long as the argument does. The comment says it mirrors a TypeScript twin.

## Finding entity definitions
Lines: 30-68
identity_entity_def walks every orbital in the schema and looks for an inline entity whose identity flag is set. It chains the primary entity with the optional auxiliary entities using std::iter::once and chain, then find_map returns the first match. Matching on the EntityRef enum with a guard (if def.identity) shows how a match arm can carry a boolean condition. The return type is Option of a reference into the schema, so no data is copied and the lifetime is tied to the schema borrow.

inline_entity_defs collects every inline entity definition into a Vec of references, using flat_map to flatten the per-orbital iterators and filter_map to keep only the Inline variant. Other walks in the crate share it, according to its doc comment. identity_entity_name is a thin wrapper that maps the definition to its name as a str slice.

```mermaid
flowchart LR
A[inline_entity_defs] --> B[owner_fields_from_schema]
C[identity_entity_def] --> D[identity_entity_name]
D --> B
```

## Reading policy expressions
Lines: 70-155
field_ref_name inspects an SExpression, the tree form of a policy. It accepts two spellings of a field read: a dotted string such as the binding name followed by a dot and a field, or the array form with the operator object/get, the binding and the field. It uses let-else to return None early when the value is not an array, and a slice pattern on items.as_slice() to match exactly three elements. The matches! macro tests a pattern inline and returns a bool. is_field_ref compares the result with an expected field, and is_viewer_id specializes that to the user id.

POLICY_EQ_OPS is a public const array of two equality spellings, since lolo lowering and code generation spell equality differently. owner_columns_from_policy creates a Vec and hands a mutable reference to collect_owner_columns_from_policy. That function recurses through every nested array, and whenever it sees an equality with one side being the viewer id, it records the other side's entity field once. Passing a mutable out parameter is how Rust lets a recursive walk accumulate results without allocating at each level.

```mermaid
flowchart LR
A[field_ref_name] --> B[is_field_ref]
B --> C[is_viewer_id]
C --> D[collect_owner_columns]
E[POLICY_EQ_OPS] --> D
```

## Self identity
Lines: 157-170
policies_self_identify takes an entity definition and checks its four optional policies: read, create, update and delete. It builds an array of references to those Option fields, calls into_iter and flatten, which treats each Option as an iterator of zero or one item, and then uses any to ask whether some policy compares the row's own id to the viewer. This is the idiom for skipping None values without writing a match.

## The schema-wide owner derivation
Lines: 172-279
owner_fields_from_schema returns a Vec of pairs of Strings: the lowercase entity key and the owner column. It returns early with an empty Vec when the program declares no identity entity. It then adds columns in four passes, each deduplicated with contains before push.

The first pass takes every non-intrinsic field whose relation targets the identity entity. Intrinsic fields are skipped because they are framework plumbing, and the doc comment explains the self-relation case that motivated this. The pass also fills a HashMap from collection name to column names, using the entry API with or_default. The second pass adds the identity entity's own id when its policies self-identify. The third pass adds columns that update, delete or read policies compare to the viewer, chaining the read policy onto the other two. The create policy is left out on purpose. The fourth pass copies columns across entities that share a collection with a declaring sibling, but only if the entity has a field of that name.

```mermaid
flowchart LR
A[Relation fields] --> E[owner pairs]
B[Self identity id] --> E
C[Policy columns] --> E
D[Collection mirror] --> E
```

## Stamping seeded rows
Lines: 281-334
stamp_owner takes a mutable slice of Value rows, the entity name, an optional viewer id and the owner pairs. It returns at once when there is no viewer or no matching column. For each row it asks as_object_mut for a mutable map, and when stamps_row says so, inserts the viewer id string under the column. Borrowing the slice mutably lets it edit rows in place with no copying. It ends with a tracing debug event under the seed namespace, using structured fields.

stamps_row decides which rows are owned: for the id column only the first row, otherwise every even index, using is_multiple_of.

Elsewhere in the crate, the verify harness and the seeding code call these functions. The doc comments name the code generation side, which shares the same reader, and TypeScript twins that must agree with it. The callers themselves are defined outside this file.
