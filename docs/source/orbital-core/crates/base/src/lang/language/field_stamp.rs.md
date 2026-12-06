## What this file is for
Lines: 1-28
This file contains the walk over render-ui trees and the entity field stamp built on it. A pattern that declares a fieldsContract has its fields or columns entries stamped from the entity definition. A form contract gives editable schema fields with name, label, type, required, hint, values and relation. A display contract gives read-only metadata with key, type, values and relation. Keys the author wrote always win.

The imports reach into several places: get_fields_contract from the sibling pattern_registry, the IR types OirObject, OirPattern and OirValue, SExpression, the schema's EntityDefinition and FieldDefinition, the runtime Value and ValueMap, serde's Serialize, and HashMap.

FieldStampError is an enum deriving Debug and thiserror::Error. NotAName says an entity field's type or cardinality did not serialise to a name. LambdaInTree, SealedInTree and BlobInTree say a tree held a value kind the IR cannot carry, and IntBeyondExact holds the integer that exceeds the exact range of the IR's number. The error attributes hold the message text, and the tuple variant uses a numbered placeholder.

```mermaid
flowchart LR
A[EntityDefinition] --> B[EntityFieldStamps]
C[render-ui tree] --> D[walk_fields_nodes]
D --> B
B --> E[Stamped tree]
```

## Walking the tree
Lines: 30-53
walk_fields_nodes takes a mutable Value and a mutable reference to a closure of type impl FnMut, which receives a static contract name and the node's map. It recurses into arrays, and for an object it looks up the type string, asks get_fields_contract for the declared contract, calls the visitor if there is one, and then recurses into the children value. A chain of and_then calls turns a missing or non-string type into None. FnMut means the closure may change captured state, and passing it as a mutable reference lets the recursion reuse one visitor.

## Field metadata
Lines: 55-132
FieldMeta is a private struct holding one field's type name, required flag, optional description, optional values, optional relation as an entity and optional cardinality, and optional literal default. wire_name is generic over any Serialize value. It serialises through serde_json and accepts only a string result, so the stamp uses the same spelling as the wire format and reports NotAName otherwise.

FieldMeta::of builds the metadata. For the relation it uses Option::map with transpose, which turns an Option of Result into a Result of Option so the question mark can propagate the error. Empty descriptions and empty value lists are filtered out. values_value and relation_value build runtime Values with the Value constructors.

literal_default allows only a boolean, number or a string that does not start with an at sign, so a binding or an expression is never copied as a default. The question mark on the as_ref Option returns None when no default exists.

## The stamp source and the stamping methods
Lines: 134-200
EntityFieldStamps holds a HashMap from field name to FieldMeta. of walks an EntityDefinition's fields, takes named non-empty ones and builds their meta. stamp_tree calls walk_fields_nodes with a closure that matches the contract: form stamps the fields property with form_entry, and display stamps both fields and columns with display_entry. The entry argument is a function pointer of type fn taking the stamps, a value and a list of name keys, so the two entry functions can be passed as values.

stamp_pattern takes a resolved OirPattern. It builds a temporary object node with the pattern type and its config converted from OIR values, stamps it, and converts the config back, dropping the type key. It uses a let else to handle the unlikely non-object case and propagates conversion errors with the question mark. stamp_prop reads a property that must be an array and returns early if its first element is the string fn, which marks a lambda, so computed lists are never stamped.

```mermaid
sequenceDiagram
participant C as Caller
participant S as stamp_tree
participant W as walk_fields_nodes
participant E as form_entry
C->>S: tree
S->>W: visitor
W->>S: contract and map
S->>E: each entry
E-->>S: stamped entry
```

## Form and display entries
Lines: 202-311
form_entry handles three shapes. A bare string that names a known field becomes a full object with name, label, type, required, optional hint, values, relation and defaultValue. An object that already has type or inputType is returned untouched. A partial object is filled in place: type is added, required only when true and absent, hint only when neither hint nor help is present, values only when neither values nor options exist, relation and defaultValue only when absent. Unknown names and other value kinds are left as authored. The match returns an Option of the replacement, and the final step replaces the entry only when a replacement was built.

display_entry follows the same pattern for read-only metadata: a string becomes an object with key, type and optional values and relation, and an object with a type is untouched. meta_named finds the field name from a list of candidate keys with find_map and then looks it up. These functions show borrowing with care: the match borrows entry mutably, builds the new value in one arm, and the assignment after the match avoids overlapping borrows.

## Converting between value kinds
Lines: 313-350
value_of converts an IR OirValue into a runtime Value, recursing through arrays and objects. oir_of goes the other way and returns a Result, because the runtime has kinds the IR cannot carry. An int is converted with exact_float and rejected as IntBeyondExact when it exceeds 2 to the 53rd power, bytes are base64-encoded into a string, and a lambda, sealed value or blob returns an error. Collecting an iterator of Results into a Result of Vec with collect::<Result<_, _>>() is the idiom used for arrays.

## Tests and how the crate uses this file
Lines: 352-498
The tests build a Task entity from JSON with fields title, status, note and owner, and a helper that parses a tree, stamps it and serialises the result. They check that bare names in a form are stamped from the entity, that a declared literal default is carried so a create form starts on it while a binding is not, that an object with a type or inputType is untouched, that a partial object keeps authored keys and gets the rest, that unknown names and lambda lists are left alone, that display fields and columns are stamped with the author winning, and that children nest while patterns without a contract are untouched.

Other code in the crate and in the compiler calls EntityFieldStamps and walk_fields_nodes when it resolves render-ui effects. Those callers are defined elsewhere.
