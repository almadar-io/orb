## What this file is for
Lines: 1-12

This small module turns an entity's authored instances into stored rows. The imports bring in FieldDefinition, FieldType, Value and ValueMap from orbital_core_base, with a cfg attribute that imports the std prelude when the std feature is off. is_blank is a private helper that is true for null or an empty string, using is_some_and.

## instance_rows
Lines: 13-54

instance_rows takes the entity name, the declared fields, the authored instances as a slice of SObject, and the current time in milliseconds, and returns a Vec of Value. A counter named minted starts at zero. For each instance it builds a ValueMap by collecting an iterator of pairs, converting each expression with kernel::sexpr_to_value, defined elsewhere.

If the row has no id or a blank one, minted is incremented, which is a mutable variable captured by the closure passed to map, and a generated id from mock_row_id is inserted. Then for createdAt and updatedAt it looks up the declared field, and only when the field is declared and the value blank does it stamp: epoch milliseconds for Number or Int, a calendar day for Date, and ISO text otherwise, through the mock_random helpers. An undeclared timestamp field gets no stamp.

```mermaid
flowchart LR
A[instances] --> B[sexpr_to_value]
B --> C[mint id]
C --> D[stamp times]
D --> E[row]
```

## The id format
Lines: 56-64

mock_row_id turns a label and a number into text like Person Id 3. It takes chars from the label, uppercases the first with to_uppercase and collect into a String, and appends the rest with as_str on the remaining iterator, an example of an iterator that can be consumed in part and then viewed as the rest of the original string.

```mermaid
stateDiagram-v2
[*] --> Authored
Authored --> Minted : id blank
Authored --> Kept : id present
Minted --> Row
Kept --> Row
```

## How the crate uses it
Lines: 64-64

Both functions are public. The kernel calls instance_rows when an entity declares instances so they become real rows; the call sites are defined elsewhere.
