## What this file is for
Lines: 1-26
This module reads a typed Rust value T straight out of a core Value, with no serde_json::Value copy in between. Its doc comment says the result must equal from_json_value of value_to_json, and cites P-049, where a resolved program's JSON copy was about ten times the size of the value. It lives in the program module of the base crate, next to value.rs, value_serialize.rs and value_key.rs.

The public entry point is from_value, generic over T: DeserializeOwned, which means T owns all its data and borrows nothing from the input. It opens a SharedScope, a guard that lives for the call, and then runs T::deserialize on a Reader that wraps a reference to the Value. The error type is a local alias for serde_json::Error, so callers see the same errors as the JSON path.

```mermaid
flowchart LR
A[from_value] --> B[SharedScope]
A --> C[Reader]
C --> D[Seq]
C --> E[Map]
C --> F[Variant]
```

## Memoizing shared nodes
Lines: 27-82
Two thread_local statics hold the state. SHARED_MEMO is an optional map from a node address and a TypeId to a boxed Any value. SHARED_NODE is a Cell holding the address of the source node being read. A thread_local gives each thread its own copy, so no locking is needed. RefCell and Cell give interior mutability, which means changing data through a shared reference with runtime checks.

SharedScope is an RAII guard. open creates the memo only when none exists, so only the outermost from_value owns it, and Drop clears it when the outer call ends. That lifetime matters because the keys are raw addresses of nodes that are only valid while the Value is borrowed.

node_key returns the allocation address for an object, array or string. take_shared_node reads and resets the pending node. shared_read looks up a cached clone by node and type, using downcast_ref to get back from Any to the concrete type. shared_keep stores a clone. The value.rs file calls these from its Shared deserializer, so one source node read twice becomes one shared record.

## The Reader deserializer
Lines: 83-175
json_integer decides whether a Number is a whole number that JSON would write as an integer. visit_integer calls visit_u64 for non-negative ints and visit_i64 otherwise, matching serde_json.

Reader is a small Copy struct wrapping a reference with lifetime 'de. It implements serde's Deserializer trait. deserialize_any matches on the Value: null and lambdas become unit, numbers become ints or floats (NaN and infinity become unit), bytes become base64 text, strings are lent out with visit_borrowed_str, and arrays and objects drive a visitor through Seq and Map access objects. After the visitor returns, it checks that every element was consumed, and raises invalid_length otherwise. Sealed records and blobs fall back to value_to_json from the json_value module.

deserialize_option maps null to none. deserialize_enum accepts a string for a unit variant or a one-key object for a data variant. deserialize_newtype_struct sets SHARED_NODE when the newtype name is the SHARED_NEWTYPE constant. The forward_to_deserialize_any macro routes all the other methods to deserialize_any.

## Sequences, maps, keys and enums
Lines: 176-332
unexpected converts a Value into serde's Unexpected description for error messages.

Seq wraps a slice iterator and implements SeqAccess. next_element_seed hands each item to the seed through a fresh Reader and uses transpose to turn Option<Result> into Result<Option>. Map implements MapAccess over an iterator of key and value pairs, with the generic bound I: ExactSizeIterator so the size hint is exact. It remembers the value after reading the key and gives it out in next_value_seed.

Key is a deserializer for map keys, which are text. The parsed_key macro, a macro_rules with a repetition pattern, generates one method per integer type and bool that parses the key text, as serde_json does for numeric map keys.

Variant implements EnumAccess and VariantAccess. It supports unit, newtype, tuple and struct variants, each checking that the content has the right shape and reporting a typed error otherwise.

```mermaid
classDiagram
Deserializer <|-- Reader
Deserializer <|-- Key
SeqAccess <|-- Seq
MapAccess <|-- Map
EnumAccess <|-- Variant
```

## Tests and how the crate uses this file
Lines: 333-468
The tests check that from_value yields the same result as the JSON round trip. They cover plain values, the core-only variants (large ints, huge floats, NaN, bytes) and a whole resolved program read into OrbitalSchema. A reverse test writes a program with value_serialize::to_value and compares it to the JSON path.

Sharing tests show one source node read into two Shared fields yields one allocation, while two equal but separate nodes stay separate, and the JSON path never shares. A size test caps PayloadField, FieldDefinition and ConfigField, because a program holds tens of thousands of them. A final test shows a shape mismatch is refused on both paths.

The rest of the crate uses from_value to turn a program held as a Value into typed schema structures, and Shared's Deserialize impl in value.rs cooperates with the memo here.
