## What this file is for
Lines: 1-110
This is the main test file of the type_compat module in the base crate. It is a child module with cfg test, so it can call the parent's items through super. Unlike compat_tests.rs, which pins the string vocabulary, these tests describe the structural behavior of the relation: records, maps, unions, tuples, named types, and the difference between plain assignment and casts. Each test names a rule in its function name, such as a member left optional either way is the same member.

The first tests show the style. A record closure builds a struct with an id and a required x member. An optional member written as an Optional type and one written as a not required flag fit each other in both directions with assignable, while a required member does not accept one that may be missing. A field reference, a type naming a field of a record, is a string at run time: it is assignable to and from String and has the kind string, but it is not a number, and a field of any type is not a field of a given type, though the reverse holds. Closed enums, written as literal unions through literal_union_text, reject members outside the declared set, even inside a record.

```mermaid
flowchart LR
A[assignable] --> B[sub]
C[castable] --> B
D[checked_sub_with_named] --> E[Relation]
```

## Literal unions and checked mode
Lines: 112-244
The literal union codec test checks that every authored string member survives a round trip: quotes, backslashes, a bar character inside a member, a newline, an Arabic word, and the empty string. A legacy raw newline remains readable, and a list of malformed spellings, such as an unterminated quote or a bad escape, gives None from literal_members and an Err from decode_literal_union, while a bare name like Status gives Ok of None. The array of malformed strings is a small table driven test.

The following tests use checked_sub_with_named, the stricter relation. Typed additional values do not prove an opaque empty record. Nullable assignment needs a guard or an explicit unwrap: assignable is false but castable is true. A record contract test builds types from JSON with from_json_value, covering additional member types, required nullable presence, maps against records and call keys. The unwrap of from_json_value is acceptable in a test because the inputs are fixed.

## Aliases and checked evidence
Lines: 245-346
A list of an alias satisfies the same list spelled through its expansion, using oir_type_satisfies_with_named and a resolve closure that maps the name M to a struct. The test of checked assignment lists many pairs that must be refused in checked mode: an empty struct into a map, an array of erased elements into a number array, a string into a CallKey, an Email or a Date, an optional into a present type, and an unresolved TypeRef into itself. It then lists pairs that are accepted. This shows that checked mode needs known, identity preserving evidence.

After the test code, imports appear in the middle of the file, with the helper functions record and union, which build a Struct and a Union of indexed variants. In Rust, use declarations and functions can appear anywhere at module level, and order does not matter.

## Named relations and cycles
Lines: 348-487
The named relation tests give a resolver built from a HashMap. They check recursive lists, maps and record fields: a type V that is a union of string, number, boolean, a list of optional V and a map of optional V accepts a list of strings and a matching map. A record fits a named Cell type only if its fields fit, even through a nested optional next field. Explicit reference aliases resolve without changing entity ids, so a Reference named like a record alias resolves, but a plain entity name such as Person still takes a string id or a row.

The cycle tests exercise the alias stack in relation.rs. Two names that point to each other, or a union that contains itself, accept nothing, because alias expansion alone never proves a match. A real recursive record type Left matches an identical Right, and a Bad record with a number kind does not. This shows structural progress must advance before a recursive pair is accepted.

## Structural checks
Lines: 489-669
Nested record fields reject contradictions: a record whose cells contain a number kind does not satisfy one whose cells need a string kind, while extra fields are fine and erased elements pass. Typed maps check both values and record members, a record fits a map of records if every member fits, and a map of numbers does not fit a record with a string field. Unions check each possible source member: a union source fits only if all members do, and a union destination needs one member to fit.

Tuple routes preserve every explicit slot coercion, so a tuple of CallKey and String into an array of CallKey is castable but not assignable. Unknown list elements do not erase the known outer kind: an array of unknown elements is still an array, so it does not fit a string, but it fits an array of strings and a tuple. Structural fields preserve explicit cast requirements for records, maps and unions.

## Unknown shapes, variables and program types
Lines: 671-813
Unknown, nullable and recursive shapes stay compatible in the expected directions: an empty record is not assignable to a record with fields, but the reverse is. A required field cannot take an optional one. A type variable is opaque: it is assignable to itself and to the erased type, but two distinct variables are not castable, and neither is a variable to a string or number. The kind string for a variable round trips through parse_compat_type.

A program type name, such as Viewer, is its record shape: program_type from the language module supplies it, and an unknown name is not a record, while an entity name such as Order stays a Named type. A list of a nominal std type is that list, using compat_kind_oir for bracket spellings of orbital, trait and behavior.

## List depth, empty lists and erased slots
Lines: 815-903
A declared list of lists keeps its depth, so a list of string lists does not satisfy a list of number lists. The empty list, a tuple with no items, fits a list of any element but not a string. enum_value_is_member and oir_type_satisfies_field are tested with simple cases, and unknowable types never reject.

The last test in this part checks that the erased slot is one shared name: two calls to OirType::erased return Var values whose names are pointer equal, using Shared::ptr_eq from the value module, while a variable named t is not erased. Pattern matching with let else asserts the shape and panics otherwise.

## Same shape named types
Lines: 905-1013
The nested module same_shape_named_types has helpers tag, record, union_of and named. table builds a BTreeMap of types for a behavior using qualified names such as A::Created, A::Failed and A::Outcome, with a closure q that formats the names. both merges two tables by chaining their iterators and collecting. agrees calls sub_with_named through super::super with a resolver closure over the map.

The tests state that identical shapes declared by two behaviors are assignable in both directions, even inside arrays. A member of a different type is refused, and an extra union member makes the wider side not assignable to the narrower one. This is how behaviors that each declare their own Outcome type can be composed.

```mermaid
flowchart LR
A[A::Outcome] --> C[sub_with_named]
B[B::Outcome] --> C
C --> D[Coercion]
```

## Qualified names and sealed types
Lines: 1015-1181
A type qualified by a lowercase behavior name is parsed as a Named type like its short name, because parse_compat_type checks the short name's first letter through short_type_name. The test also checks list spellings and that a lowercase short name stays Unknown.

The nested module sealed_types tests a sealed type, here Verified, which accepts only itself. A record literal of its own shape never fits, in the checked or plain relation, nor does a string, an erased value or an optional of itself. A sealed type enters a union through its own variant, and a sealed value still reads as its record inside a union. Another test checks that a resolver that names the record cannot open the seal. Width tests show that numeric widths widen into wider widths, int and number, and never narrow. The last test reads a Verified's fields through type_at_path.

## Semantic strings in unions and maps
Lines: 1183-1246
Semantic strings Email, Url and Phone fit a union that has String without a cast, and do not fit a union of number and boolean. Record fields of a semantic string type enter a map whose value is a union with string, in both the plain and the checked relation, but not a map of numbers and booleans.

These tests are compiled only when testing and guard the relation. Relation.rs, compat_type.rs, oir_kind.rs and qualified.rs hold the code they exercise, so any change to how types are related is reflected here first.
