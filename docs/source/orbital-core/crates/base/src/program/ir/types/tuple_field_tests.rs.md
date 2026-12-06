## What this file is for
Lines: 1-12

This is a small test file in the types module of the IR. It checks how a tuple field is read from a schema field definition. A tuple stores its slots in the properties map, keyed by index as text, and the test shows that they come back in numeric order. The file imports from_json_value, the parent's names and the FieldDefinition type.

tuple_field is a helper that builds a FieldDefinition from a json macro literal with the properties 2, 0, 10 and 1, deliberately out of order. The unwrap call is acceptable in tests because a failure is the signal.

## The test
Lines: 14-44

The doc comment says slots ride properties keyed by index and read back in slot order, numeric, so ten follows two. A text sort would put ten before two. The test calls tuple_slots, maps each slot to its field type with iter and map, collects a Vec of FieldType and compares it to number, number, string, boolean. It then checks that field_shape turns the same field into an OirType::Tuple with those four items.

```mermaid
sequenceDiagram
test->>FieldDefinition: tuple_slots
FieldDefinition->>test: slots in index order
test->>field_shape: build OirType
field_shape->>test: Tuple of four
```

How the crate uses it: the module file includes this file under the test configuration. It guards the numeric slot ordering rule that both field_shape and payload shapes depend on.
