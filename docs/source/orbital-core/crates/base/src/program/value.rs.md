## What this file is for
Lines: 1-62
This file defines Value, the runtime result of evaluating an S-expression in the Orbital kernel. It sits in the program module of the base crate, which every other layer of the kernel builds on, so almost every operator, effect and host port speaks in Values.

The first items are the building blocks. ValueMap is a type alias for an insertion-ordered IndexMap keyed by Shared<String>, so object fields keep the order they were written in. value_map_with_capacity builds an empty map sized exactly to a known field count. The static_key macro, declared with macro_rules and exported, makes a literal key once in a static OnceLock and hands back a cheap clone on each use. A declarative macro expands at compile time into the code you would otherwise write by hand.

Shared<T> is a newtype around Arc<T>. Cloning it only bumps a reference count, so reading a list or record never deep-copies it. It also has helper methods that expose pointer identity: ptr_eq, as_ptr, is_shared and downgrade.

```mermaid
flowchart LR
A[Shared] --> B[ValueMap]
B --> C[Value]
A --> C
D[static_key] --> A
```

## Copy on write and the trait impls for Shared
Lines: 63-230
Shared gives itself copy-on-write behavior. into_inner moves the data out when this is the only handle and clones otherwise, using Arc::unwrap_or_clone. edit clones the data, runs a closure on the copy, and swaps the copy in only when it differs, so a pass that changes nothing leaves every holder on one allocation. The bounds on that impl block, T: Clone + PartialEq, show how Rust attaches methods only to types that meet certain trait requirements.

Clone is written by hand rather than derived, because a derive would demand T: Clone while only the Arc needs cloning. Deref lets a Shared be used like a reference to its contents, and DerefMut calls Arc::make_mut, which is the copy-on-write step: it copies only if another handle exists.

A long run of impls then makes Shared<String> comparable with str, &str and String, convertible to String, and usable through AsRef and Borrow, which lets map lookups take plain string slices. Display, Debug, From, FromIterator and the three IntoIterator impls (owned, shared reference, mutable reference) forward to the inner data. The mutable one uses make_mut so iterating for writing triggers the copy.

## Serde support for Shared
Lines: 231-310
Serialize for Shared simply serializes the inner value. Deserialize is more careful: it asks the deserializer for a newtype struct named by SHARED_NEWTYPE, defined in the value_deserialize module elsewhere in this crate, and uses the private SharedRead visitor.

SharedRead implements serde's Visitor trait. In visit_newtype_struct it takes a node marker, tries to reuse a previously read Shared through shared_read, and otherwise deserializes T and records it with shared_keep. That is how equal subtrees become one allocation. The many other visit methods cover formats that read a newtype as its bare content: each builds the matching primitive deserializer, such as BoolDeserializer or MapAccessDeserializer, and wraps the result in Shared. A Visitor is serde's callback trait: the deserializer calls the method that matches what it finds in the input.

## The Value enum and structural sharing
Lines: 311-466
Value is the core enum. Its variants are Null (the Default), Bool, Number as f64, Int as i64, Bytes, String, Array, Object, Lambda, Sealed and Blob. Strings, lists, records and bytes sit behind Shared, while Lambda, Sealed and Blob sit behind Arc, which keeps the enum small. Comments cite execution-semantics rules such as EXEC-EVAL-11 for ints and bytes, EXEC-IDENTITY-2 for sealed records and EXEC-DIST-16b for blobs. Their text lives in docs outside this file.

share_unchanged takes a new Value and the previous one and returns a Value that reuses the old allocations wherever the contents are equal, plus a flag saying whether the result is the old value whole. It matches on a pair of enum values, a pattern match over a tuple. Objects pair fields by key, arrays pair elements by an id field through element_id and otherwise by position, and scalars compare directly. Floats compare by to_bits so NaN is handled exactly. This lets a re-render that changed one leaf keep every unchanged sibling's identity.

The helpers MAX_EXACT_INT, exact_int and exact_float decide when an int and a float are the same number, using 2^53 as the limit. cmp_int_float orders an int against a float exactly, returning None for NaN.

```mermaid
flowchart LR
A[Value] --> B[share_unchanged]
B --> C[element_id]
A --> D[cmp_int_float]
D --> E[exact_int]
```

## Equality, Sealed, Lambda and the wire form
Lines: 467-649
PartialEq for Value is written by hand because the rules are special. An Int equals a Number only when the float is exactly that int, via cmp_int_float. Blobs compare by id. Different kinds are never equal, and text is never equal to bytes.

Sealed holds a static kind name and a ValueMap, and only exposes read accessors, so code outside the module cannot build one without the Value::sealed constructor. Lambda holds parameter names and a shared SExpression body, which the comment says keeps Value at 16 bytes.

Serialize for Value matches on every variant. Bytes write as base64 text, arrays and objects pass through the held_values module, ints stay integers, blobs write as a one-entry map with a marker key, and lambdas convert to an SExpression first. The Deserialize impl runs inside crate::intern::scope and uses ValueVisitor, which builds a Value per node directly. visit_u64 falls back to a float when the number does not fit i64. visit_map checks the first key for the blob marker and the def marker, which are definition references used to share subtrees, before building a record. All of those modules are defined elsewhere.

```mermaid
sequenceDiagram
participant S as Serde
participant V as ValueVisitor
participant I as intern
S->>V: visit_map
V->>I: shared_owned key
V->>I: value_record
I->>S: Value
```

## Path walking and constructors
Lines: 650-900
PathSegments is an enum of two iterator forms with a lifetime parameter 'a. A path with no backslash is split in place and borrows from the input, so no allocation occurs. A path with escapes is walked character by character into owned strings. Both are wrapped in Cow, a type that holds either a borrowed or an owned string. The Iterator impl unifies the two. path_segments and split_path expose this, with backslash-dot meaning a literal dot.

The impl Value block starts with constructors (array, object, string, bytes) that take impl Into<Shared<...>>, so callers can pass plain vectors or strings. Then come shared_with, shares_allocation and equals_sharing, which compare by pointer first and walk contents only when needed. sealed and is_sealed_as handle the kernel-only record type.

The accessors as_bool, as_number, as_int, is_numeric, as_bytes, as_str, to_string_value, as_array, as_array_mut, as_object, as_object_mut, get and get_mut return Option, which is how Rust says a value may be absent. as_object also reads through Sealed, while the mutable one does not. Calling DerefMut on Shared in the mutable accessors is where copy-on-write happens.

## Reading and writing nested paths
Lines: 901-1026
take swaps a value out and leaves Null, using std::mem::take, which relies on the Default impl. get_path walks a borrowed path through objects, sealed records and arrays, parsing array segments as usize and returning None on any miss with the question mark operator.

get_path_owned returns an owned Value and also resolves the virtual properties length and count on arrays, but only as the last segment. get_path_owned_through_quotes sets a flag so a quote form such as an array with a quote head and an encoded body is decoded and walked into. Both share the private walk_path_owned, which takes a slice of Cow segments. The quote helpers are defined in the schema module elsewhere.

set_path splits the path, then for each intermediate segment creates empty objects as needed and descends with mutable references. At the last segment it inserts into an object or replaces an existing array slot. It returns a bool for success. Sealed records and non-containers return false, so they cannot be written through a path.

## Type names, lambdas and strict accessors
Lines: 1027-1126
type_name returns a static string for each variant, and for a Sealed value it returns the sealed kind. Returning &'static str means the name lives for the whole program and needs no allocation.

The lambda helpers build and inspect Lambda values, with as_lambda returning a slice of parameters and a reference to the body. kind_error builds the crate's EvalError::TypeMismatch, defined in the error module elsewhere.

The strict accessors number, int, byte_string, bytes_view, text and boolean return Result with that error, turning a wrong kind into a typed failure instead of a silent default. bytes_view returns a Cow so a bytes value is borrowed while a base64 string is decoded into an owned buffer. compare orders numbers, ints, strings and booleans, mixes ints and floats exactly, rejects NaN, and fails for every other pair.

## Display and conversions to and from SExpression
Lines: 1127-1319
Display for Value prints a readable form: integers without a decimal point, arrays in square brackets, objects in braces, lambdas as fn with parameters, and sealed values and blobs as angle-bracketed names.

From<SExpression> for Value is a direct structural conversion. TryFrom<Value> for SExpression can fail, hence TryFrom and an associated Error type. An int becomes a literal only when exact_float accepts it, so a big int is never silently rounded into code. Bytes become their base64 text, sealed values become plain objects, blobs refuse, and lambdas become an array starting with the fn string. Errors inside collections propagate with collect into a Result.

A static NULL value lets Index<&str> and Index<usize> return a reference to Null for a missing field or out-of-range index. IndexMut by name turns Null into an object and inserts missing fields, while panicking on other kinds. The final impls add From for bool, i32, i64, f64, &str, String, Vec<T> and Option<T>, the last two generic over T: Into<Value>.

```mermaid
classDiagram
Value --> SExpression : From
SExpression --> Value : TryFrom
Value <|-- Sealed
Value <|-- Lambda
```

## Tests for sharing and path escapes
Lines: 1320-1566
The test module checks the sharing machinery. One test builds an old and a new canvas value and checks that unchanged drawables keep the previous allocation through shared_with, while a changed one and its container are new. Another shows elements with an id are matched by id even when one is inserted before them, while elements without ids match by position. A third checks that equals_sharing agrees with ordinary equality over a table of cases.

Further tests parse JSON and assert that equal strings, keys and whole subtrees are one allocation, and add control cases showing separate parses share nothing, because the intern table lives for one parse. One test pins that a quote value is read through only when asked. Another asserts that size_of Value is 16 bytes.

The remaining tests here cover lambda round trips, indexing by name and position, take, and path splitting with escaped dots and backslashes. A test confirms get_path and set_path agree on an escaped dot. The tests are marked with the test attribute, and the module is gated by cfg(test) so it compiles only under cargo test.

## Tests for readers, accessors and serializer output
Lines: 1567-1800
This part checks that a Value read directly from JSON equals the SExpression tree converted, and that malformed JSON is an error. The strict accessor test loops over wrong kinds and asserts each fails. The path tests cover nested objects, array length and count, numeric indexing, and the rule that length is terminal.

A sample struct with an enum, optional field, tuple, BTreeMap, serde_json value, unit and NaN is serialized through value_serialize, a module defined elsewhere. The canonical form sorts keys and turns NaN into null, while the plain form keeps declaration order and shares equal text. Map keys that are neither text nor numbers are refused.

Another test shows equal subtrees of a serialized value are one node, and that writing through set_path copies only the touched branch, which is copy-on-write in action. The sealed test checks that a sealed record reads like an object, serializes as a plain object, never returns as sealed from the wire, and rejects path writes.

## Tests for Shared edit and ints
Lines: 1801-1844
These tests pin the edit method. An edit that writes the same values, or does nothing, must leave the allocation shared with the original handle. An edit that changes something takes a new allocation and leaves the other holder untouched. Pointer identity through Shared::ptr_eq is the assertion tool.

## Tests for ints, bytes and ordering
Lines: 1845-1892
The tests tied to EXEC-EVAL-11 define BEYOND_EXACT as 2^53 plus one. They show an int equals a number only when the number is exactly it, that bytes equal bytewise and never equal their base64 text, and that ints and numbers order numerically, including at i64 max.

JSON integers read as Int and fractions as Number, even when written like 5.0. Ints write back as JSON integers and bytes as base64 text, and the JSON helper functions from json_value, defined elsewhere, agree.

## Remaining conversions and how the crate uses this file
Lines: 1893-1923
The last tests show that an int promotes to the nearest float for as_number but is never rounded into an SExpression, that a number reads as an int only when exact, and that text is not bytes. Finally, edit on the only holder applies in place.

The rest of the crate treats Value as its common currency. The evaluator returns it, the serde modules value_deserialize, value_serialize and value_key build and read it, interning and held_values share its allocations, and hosts exchange it as JSON. This file owns the shape, equality, ordering and path rules that all of them depend on.
