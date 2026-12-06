## What this file is for
Lines: 1-53
shared_entity.rs defines SharedEntity, the way the kernel holds a trait's at entity value. The header says each field sits behind its own Arc, so binding the entity to a step, a snapshot or a merge copies no field, and that the whole value is built once, only when something reads the entity as a whole. It serializes exactly like the Value it stands for. Value, ValueMap, Shared and path_segments are defined elsewhere in the crate.

SharedFields is a type alias for an IndexMap from a Shared string to an Arc of Value. Using Arc as the map value is the key choice: cloning the map clones pointers, not data.

SharedEntity is a tuple struct wrapping a private enum Repr, which has three cases: Null, Object holding an Arc of the fields plus a OnceLock for the lazily built whole value, and Other holding an Arc of any non-object value. Repr derives Default and marks Null with the default attribute. OnceLock is a cell that can be set once, used here to cache. EntityParts is a public borrowed view with Null, Fields and Value variants, for readers that walk the entity without building the whole.

A static NULL value gives as_value something to return a reference to when the entity is null. split_first_segment scans a path byte by byte, honoring a backslash escape for a dot or backslash, and returns the first segment as a Cow, which is either a borrowed or an owned string, plus the rest after the dot. first_segment decodes escapes through path_segments.

```mermaid
classDiagram
SharedEntity --> Repr : holds
Repr <|-- Null
Repr <|-- Object
Repr <|-- Other
Object --> SharedFields : Arc
```

## Building and taking apart
Lines: 54-141
The constructors are null, empty_object, a private object, from_value, whole, from_arc and from_value_ref. from_value takes a Value by move and matches: null stays Null, an object has each value wrapped in a new Arc and collected into SharedFields, and anything else becomes Other. whole keeps the value unsplit for contexts that rebind the entity for each row or paint and never write a field. from_arc reuses an existing Arc. from_value_ref clones from a reference.

into_value consumes self and gives back an owned Value. It uses Arc::try_unwrap, which returns the inner value if this is the only holder and gives the Arc back otherwise, and unwrap_or_else to clone in the failure case. So a part held by one owner moves without a copy. The private object_fields returns a Cow of the field map: borrowed when already split, owned when it must be split out of an Other holding an object, and None for anything else. Cow is a smart pointer that defers cloning until needed.

## Reading
Lines: 142-231
parts returns the borrowed EntityParts. to_value builds an owned Value, reusing the cached whole if present. as_value returns a reference to the whole value, building it on first use through OnceLock::get_or_init, so every clone that shares that cache pays once.

get_path reads a dotted path. For an object it splits off the first segment, looks it up with the question mark on Option, and hands the rest to Value::get_path, so only the touched field is walked. For other shapes it walks the whole value. get_path_owned does the same but copies only what the path reaches. is_null, fields, get and field_arc are simple accessors, and field_arc exists for callers that check sharing.

## Writing and merging
Lines: 232-275
set_field writes one field and returns a bool. If the entity is Other, it first splits an object into fields, or returns false if it is not an object. Then Arc::make_mut gives mutable access to the field map, cloning it only if another holder shares it, inserts the new value in a fresh Arc, and resets the cached whole with a new OnceLock. Every other field keeps its Arc. The parameter is impl Into of Shared String, so callers can pass a str or an existing handle.

merged lays one entity over another. A set that is not a non-empty object leaves the base as is. Otherwise it builds a new map with capacity for base plus added keys, copies the base pointers with Arc::clone, and overwrites or appends the set's fields. Base field order is kept and new fields are appended. If the base is not an object, the set replaces it.

## Traits and tests
Lines: 276-467
From of Value lets a Value convert with into. PartialEq is written by hand: two Nulls are equal, two objects compare length and then each pair in order, a Null never equals a non-null, and otherwise the whole values are compared. Serialize is also written by hand: Null serializes as none, an object streams its entries with serialize_map, and Other delegates. This makes the output byte identical to the Value.

The tests module, under cfg(test), checks that merges keep untouched field allocations with Arc::ptr_eq, keep base order and append new fields, follow the entity merge rules for empty and null, serialize like a Value, agree with the whole value walk on many paths including escaped dots and empty keys, treat non-object entities as their value, keep other allocations on a field write, and build the whole value once.

The rest of the crate, defined elsewhere, uses SharedEntity as the entity binding in the kernel's steps and snapshots.
