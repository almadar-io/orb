## What this file is for
Lines: 1-14
This file holds the tests for record_binding.rs. Its header says why the rule exists: a render-ui prop that takes one record, such as the initialData of a form section or the entity of a detail panel, must not receive a list or a row of another entity. In one run 1,045 sites bound a collection into a record prop and validated clean, so the rule is shared by lolo L1 and compiler L2.

It begins with use super::star, which pulls in the items re-exported by the parent module. A constant array ENTITIES names two entities, Booking and Staff, and is_entity checks membership with contains. The helper check parses a type string with bound_shape_of_type_str and passes the result into record_prop_binding_mismatch with object as the only prop type. Option::and_then chains the two Option returning calls.

```mermaid
flowchart LR
A[check] --> B[bound_shape_of_type_str]
B --> C[record_prop_binding_mismatch]
C --> D[RecordBindingMismatch]
```

## Collections, entities and sentinels
Lines: 16-55
The first tests state the main rules. A collection, written as [Booking], [object], array or with a required marker, is never a record, and gives CollectionIntoRecord. A row of Staff where Booking is expected gives WrongEntity with both names. Controls show that a row of the same entity fits, with or without the required marker, that a plain object fits, and that a struct alias such as UploadedFile is not compared as an entity because is_entity does not know it. Sentinels such as @entity, [@entity], $E and [$E] are undecidable before inlining, so the parse returns None.

Each test passes a loop over spellings and a message string to assert_eq, so a failure names the spelling that broke.

## Lowered payload fields and scalars
Lines: 57-109
A lowered payload field carries its entity separately: a field declared Staff lowers to the type object plus the entity Staff, and a list lowers to [object] plus the entity. The test checks bound_shape_of_payload_field for these and for the sentinel entity case. An unknown expected entity passes.

A scalar is never a record: number, string, boolean and number with a required marker give ScalarIntoRecord whether or not an expected entity is known. Controls show nullable or null bindings are Other and pass.

## Scalars admitted by the prop and how the crate uses this
Lines: 111-120
The last test builds a closure into that calls record_prop_binding_mismatch with the prop types string and object. A string fills such a prop, a number or boolean does not, and a collection never does. unwrap is fine in a test because the type strings are known to parse.

These tests are compiled only under cfg test as a child of type_compat. They protect the rule used by both validators, so a change to the shape classification fails here first.
