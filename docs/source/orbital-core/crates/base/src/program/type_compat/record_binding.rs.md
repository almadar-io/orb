## What this file is for
Lines: 1-23
This small module decides what a render-ui prop binding carries and when it mismatches a prop that takes a single record. It is one of the submodules of type_compat in the base crate and has no imports: it works on kind strings only.

BoundShape is a public enum with four variants. Collection means a list of rows, Record holds an optional entity name, Scalar holds a static string naming number, string or boolean, and Other means anything a record check has no opinion on, such as null or unresolved types. RecordBindingMismatch lists why a binding cannot fill a single record prop: CollectionIntoRecord, ScalarIntoRecord, or WrongEntity with expected and actual names. Both enums derive Debug, Clone, PartialEq and Eq, which lets tests compare them with assert_eq.

```mermaid
classDiagram
BoundShape <|-- Collection
BoundShape <|-- Record
BoundShape <|-- Scalar
BoundShape <|-- Other
RecordBindingMismatch --> BoundShape : judges
```

## Classifying a type string
Lines: 25-59
bound_shape_of_type_str trims the declared text and its trailing required marker, and returns an Option. None means undecidable here: the sentinels starting with @ or $, including the list forms, are fixed only once a consumer binds the trait. Then it classifies in order: array or a bracketed list is Collection, object is an unnamed Record, number, string and boolean are Scalar with the matching static name, a name starting with an uppercase ASCII letter is a Record of that name, and everything else is Other. The loop over a fixed array of scalar names returns early with a value inside the loop.

bound_shape_of_payload_field handles a lowered payload field, where the entity name lives in its own slot beside the type. It uses the question mark on the Option from the first function, and matches the pair of shape and entity so a nameless Record picks up the entity name. A sentinel entity again gives None.

## Judging a binding
Lines: 61-88
record_prop_binding_mismatch takes the bound shape, the prop's registry types, the expected entity when known, and a predicate. The predicate parameter is generic, written impl Fn from a string slice to bool, so callers pass any closure. The comment says the predicate limits the identity comparison to declared entities, so a struct alias is never mistaken for a row of the wrong entity.

The match returns Some mismatch for a Collection, and for a Scalar unless its own type is among the prop types, as with a prop that takes string or object. A named Record is a WrongEntity only when an expected entity exists, the names differ, and both are entities. Unnamed Records and Other pass.

## How the crate uses it
Lines: 88-88
The parent module re-exports these items. The header of the test file says the check is shared by lolo L1 and compiler L2, so a collection bound into a record prop is reported by both layers from one rule.
