## What this file is for
Lines: 1-25
This file gives the program value types of the language: what an orbital, trait or behavior value is as a record. The data is read from the installed core package, under orbLanguage.programTypes, which is generated from its schemas, and is never baked into the binary. The data is stored as orb field definitions keyed by type name, so the same field_shape function that types a program's own struct aliases also types these.

The imports are from_json_str and from_json_value from the crate's json_value module, the cfg-gated std prelude, BTreeMap, OnceLock, and field_shape with OirType from the IR types, and FieldDefinition from the schema types.

parse takes JSON text and returns a Result with a map from name to OirType, or a String error. It calls definitions, then maps each pair through field_shape. A match inside the closure turns a shape error into a message that names the program type. The final collect gathers an iterator of Results into one Result of a map, stopping at the first error.

```mermaid
flowchart LR
A[Program types JSON] --> B[definitions]
B --> C[check]
C --> D[field_shape]
D --> E[OirType table]
```

## Reading and checking definitions
Lines: 27-65
definitions parses the text into a BTreeMap of name to serde_json Value, and for each entry converts the value to a FieldDefinition with from_json_value and checks it. map_err adds the type name to each message. check enforces that a program value type is a record or a tagged union of records, so a read through it has members to find. It matches on the field type: an object with properties or items is accepted, a union with properties is accepted, and anything else gives the message is not a record. The match arm with a guard expresses both conditions.

members takes a record's field definition by value and returns its members as a vector, each given its name and sorted by name. into_iter on an Option and flatten treat a missing properties map as empty. The closure takes a mutable binding of each member so it can set the name before returning it. Sorting by the optional name gives a stable, readable order.

## Cached tables
Lines: 67-106
Several static OnceLock values hold the derived data. table builds the OirType map once from the language data after its preflight, using unwrap_or_default so a failure gives an empty table. program_type looks a name up in it. program_type_fields holds the raw field definitions, and program_type_field looks one up. viewer_fields returns the members of the Viewer type, which describes who the at-user value is, as a static slice. It clones the field definition with cloned, passes it through map to members, and uses unwrap_or_default when the type is absent.

Each function returns a reference with a static lifetime because the lock owns the data for the whole process. Using three separate locks for three views of the same data avoids recomputing the one view each caller needs.

## Tests and how the crate uses this file
Lines: 108-189
The tests build a sample type from JSON with a string, a map, an SExpr and a union with two record variants. They check that a record is its members typed: a required string, an optional map of strings, an SExpr and a union with two variants. They check that members are named and in name order, and that a map record has no members. They check refusals: a type that is not a record gives an error naming the type, an unknown type name is refused, a non-object input is an invalid program types error, and an empty object gives an empty table.

Other code in the crate reads program types by name when it type-checks reads through orbital, trait and behavior values, and when it works out the shape of the viewer. Those callers are defined elsewhere.
