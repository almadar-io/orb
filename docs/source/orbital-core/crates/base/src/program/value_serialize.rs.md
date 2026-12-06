## What this file is for
Lines: 1-52
This module builds a core Value directly from anything that implements serde's Serialize, with no serde_json::Value tree in between. It is the write-side twin of value_deserialize.rs in the same program module of the base crate. Text goes through the active intern scope so equal strings share one allocation. The canonical mode sorts every object's keys, and non-finite numbers become null, as serde_json::to_value does.

ValueSerializeError wraps a String. It implements Display, std::error::Error and serde's ser::Error trait, whose custom constructor lets any serializer code raise a message. Having to implement these three traits is the usual cost of defining an error type that plugs into a generic framework.

The public functions to_value and to_canonical_value take T: Serialize + ?Sized, which allows unsized types such as slices and str, and run the serialization inside crate::intern::scope with a ValueSerializer whose canonical flag differs. The private helpers text and object make an interned string value and an optionally sorted record.

```mermaid
flowchart LR
A[to_value] --> B[ValueSerializer]
C[to_canonical_value] --> B
B --> D[SeqBuilder]
B --> E[MapBuilder]
B --> F[KeySerializer]
```

## Sequence and map builders
Lines: 53-210
SeqBuilder collects items in a vector and remembers the canonical flag and an optional variant name. finish builds an interned list and, for an enum tuple variant, wraps it in a one-field object named after the variant. push serializes one element with a new ValueSerializer that carries the same flag, using the question mark operator to pass errors on.

The same SeqBuilder implements four serde traits, SerializeSeq, SerializeTuple, SerializeTupleStruct and SerializeTupleVariant. Each trait has an associated type Ok and Error and a method to add an element and an end method. Reusing one struct for four traits is possible because a trait impl is separate from the type.

MapBuilder holds a ValueMap, a pending key for the map case, the canonical flag and an optional variant. serialize_key converts the key through KeySerializer and keeps it in pending. serialize_value takes it back with Option::take and errors if the key is missing. For structs and struct variants, the field helper serializes the value and inserts it under a static name. The end methods call finish.

## The ValueSerializer
Lines: 211-361
ValueSerializer implements the Serializer trait, which is serde's interface for every kind of data. The associated types name the builder for each compound shape. Scalars map as follows: booleans to Bool, all integer widths up to i64 and u32 to Int, u64 to Int when it fits and otherwise to a float, finite floats to Number and non-finite to Null. Characters and strings become interned text, byte slices become Bytes, none and unit become Null, and a unit enum variant becomes its name as text.

Newtype structs serialize as their content. A newtype enum variant becomes a one-field object. The compound entry points create a SeqBuilder or MapBuilder with a capacity from the length hint, and the variant forms record the variant name so finish can wrap the result.

```mermaid
classDiagram
Serializer <|-- ValueSerializer
Serializer <|-- KeySerializer
ValueSerializer --> SeqBuilder : sequences
ValueSerializer --> MapBuilder : maps
```

## Map keys
Lines: 362-449
JSON object keys must be text, so KeySerializer is a second Serializer whose output is a String. Two macros generate most of its methods. key_as_text creates methods for booleans, integers, chars and str that return v.to_string(). key_refused creates methods that return an error for floats, bytes, none, unit and every compound type. The compound associated types are ser::Impossible, a serde type for cases that can never be built.

serialize_some and newtype structs forward to the inner value, a unit enum variant becomes its name, and a newtype variant is refused. Macros with repetition patterns avoid writing around two dozen near-identical methods.

## How the crate uses this file
Lines: 449-449
Other code in the crate uses to_value and to_canonical_value to turn typed programs and records into Values without the JSON intermediate. Tests in value.rs and value_deserialize.rs compare these results with the JSON route. The intern module that provides scope, shared and value_record is defined elsewhere.
