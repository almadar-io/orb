## What this file is for
Lines: 1-6
This file validates whether an event wire between two behaviors is compatible, based on typed payloads. The header says FlowCanvas uses it when the user drags between event handles. It has no imports.

## Types
Lines: 8-17
PayloadField has a name, a type string and an optional required flag. WireValidationResult has a valid boolean and a list of warning strings. Both are plain interfaces describing data.

## validateWire
Lines: 19-67
The doc comment lists the rules: no payload on either side is valid, a source payload with no target payload is valid because the data is unused, required target fields that the source does not provide produce a warning, and fields with the same name but different types produce a warning. The function takes two optional arrays. The expression sourcePayload with optional chaining and length handles undefined and empty arrays alike. The first three branches return early. When both sides have fields, the function builds a Map from source field names to fields, loops over the target fields, warns about a missing required field with its type, or warns about a type mismatch with both types. The non-null assertion operators in the last part are safe because earlier branches excluded the empty cases. The result is valid exactly when there are no warnings.

```mermaid
flowchart LR
A[source and target payloads] --> B[validateWire]
B --> C[valid]
B --> D[warnings]
```

## formatPayloadTooltip and how the crate uses it
Lines: 69-79
formatPayloadTooltip returns an empty string for no fields. Otherwise it maps each field to its name, a colon, the type and an optional marker for required fields, and joins them inside braces, so the example is a data field with object type marked required next to a query string. The FlowCanvas component calls both functions, and it is defined elsewhere.

```mermaid
flowchart LR
A[PayloadField list] --> B[formatPayloadTooltip]
B --> C[tooltip text]
```
