## What this file is for
Lines: 1-36
This file turns a declared event payload into a JSON Schema that a tool-calling model can fill, and checks a value against the declaration. It also resolves which declared input a listens address names. The header says the meaning of a payload declaration belongs to the kernel, and hosts ask through contractQuery and carry none of these rules, which follows the project boundary EXEC-BOUND.

The imports are ExternalInput from the sibling file, split_event_address, ListenSource and PayloadField from the schema types, serde's Serialize and serde_json's Map and Value. find_input_by_address takes a slice of inputs, an address text, the caller's orbital and the caller's trait, and returns an optional reference into the slice. The lifetime 'a on the slice and the result says the returned reference lives as long as the slice, while the address and names are only borrowed for the call. A match on the address source decides the orbital and trait: an Any source, the wildcard, finds nothing; an Orbital source gives both names; a Trait source needs a caller orbital, taken with the question mark operator on an Option; and no source means the caller's own trait. The comment says it mirrors a compiler rule.

```mermaid
flowchart LR
A[address] --> B[split event address]
B --> C[orbital and trait]
C --> D[find input]
```

## From declared type to JSON Schema
Lines: 37-126
json_type maps a declared field type to a JSON Schema type, as Option<&'static str>. A long or-pattern lists the names that are strings on the wire, such as date, uuid, bytes and enum, and the other arms give number, boolean, array and object. Relation is a string, because the comment in the tests says a relation is an id and never an object. The wildcard arm returns None for a type with no JSON shape.

field_element_of and element_of read the declared type text. A type written in square brackets is a list of the inside type, found with strip_prefix and strip_suffix chained by and_then. A relation field that is to-many also counts as a list. Both return a pair of a bool and a borrowed &str.

payload_json_schema builds an object schema from a slice of PayloadField, using serde_json's Map. It skips an object field declared with an empty property list, adds the properties and a required array, and sets additionalProperties to false when any field is declared, which closes the object. field_json_schema recurses when a field has nested properties, adds an enum list from the declared values, wraps the shape in an array schema when the field is a list, and adds a description. It uses a let with a match that returns early with the other value if the shape is not an object.

## Values to check
Lines: 127-247
PayloadIssueReason is an enum with Missing, Unknown, WrongType and NotOneOf, serialized in kebab-case, and an as_str method that returns the same words. PayloadKind is a Copy enum naming what a value is: Null, Bool, Number, Bytes, String, Array, Object or Other.

PayloadValue is a trait with Sized as a supertrait. It has five methods: kind, member, member_names, items and text. The doc comment says the declared payload can be checked against JSON on the wire and against the kernel's own value in the evaluator, and one walker reads either, so the two cannot drift. That is a trait used as an abstraction over two data types. It is implemented for serde_json's Value and for the crate's own Value. The second implementation maps the kernel's variants, with Number and Int both as Number, Object and Sealed both as Object, and Lambda and Blob as Other. Each method returns borrowed data and uses unwrap_or_default or an empty slice when absent.

PayloadIssue has a path, a reason and an optional expected text. payload_issues is generic over V with the bound PayloadValue and calls object_issues with an empty path.

```mermaid
classDiagram
PayloadValue <|-- JsonValue
PayloadValue <|-- KernelValue
PayloadIssue --> PayloadIssueReason : reason
```

## The checking walker
Lines: 248-385
join makes a dotted path. object_issues first requires the value to be an object, and reports a wrong-type issue at the path, using a dot for the root. For each declared field, a match on the member lookup treats an absent member and a null member the same: it is a Missing issue if the field is required. A third arm checks present values with field_issues. After the declared fields, every key in the value that no field names is reported as Unknown, with the allowed names joined by a bar, or the text no keys when nothing is declared.

field_issues handles arrays. A non-list field goes straight to element_issues. A list field requires an array and then checks each item with its index in the path, using enumerate, flat_map and format!. A bare array type checks only the container.

element_issues handles one element. A field with nested properties checks as an object, except for a union, where the value passes if any variant gives no issues, and otherwise a wrong-type issue lists the variant types. A sealed type, found through crate::sealed::is_sealed_type, is refused, since only the kernel makes those. Otherwise the JSON type is matched with the value kind, with a special case allowing bytes for a bytes field. A type with no JSON shape passes. If the field has a closed list of values, the text must be one of them. The function returns an empty Vec when all is fine.

```mermaid
stateDiagram-v2
[*] --> Object
Object --> Field : each declared field
Field --> Element : single value or list item
Element --> Issue : wrong type or not one of
Element --> [*] : fits
```

## Tests and how the crate uses the file
Lines: 386-679
The tests build declared fields from JSON and check issues as JSON values. They check that a matching value has no issues, that missing and null are both missing, that closed sets are checked inside arrays, that wrong primitives and nested misses get paths such as rows[0].id, that unknown keys are named at any depth, that an object declaring no keys names no alternatives while an undeclared object stays open, that a bare array checks only its container, and that unions take any variant. Further tests cover sealed types, types with no JSON shape, the JSON Schema output for enums, nested objects, relations, empty objects and descriptions, and address resolution from the caller's position.

The rest of the crate uses these functions where the kernel answers payload questions for hosts. The callers are defined elsewhere.
