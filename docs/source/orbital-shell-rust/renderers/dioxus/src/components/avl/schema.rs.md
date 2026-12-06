## What this file is for
Lines: 1-11
This small file holds one helper, schema_from_props. It takes the props of a pattern as a core Value and tries to produce an OrbitalSchema from the field named schema. It sits in the avl components folder of the Dioxus renderer and is visible only inside the crate, because it is declared pub(crate).

The function returns Option, so a missing field, a non object, or a schema that does not parse all give None instead of an error. The question mark operator works on Option as well as Result: each use returns None early. The first one reads props as an object, and the second takes the schema field from it.

The match then has two arms. When the field is a Value::String, the text is parsed as JSON directly with serde_json::from_str, and when it is any other value, it is turned into serde_json JSON through the to_json helper from core and then deserialized with from_value. Both calls end with ok, which discards the parse error. This shows that a program schema may arrive either as text or as an already structured object.

```mermaid
flowchart LR
A[props] --> B[schema field]
B -->|string| C[from_str]
B -->|object| D[to_json]
C --> E[OrbitalSchema]
D --> E
```

## How the crate uses this file
Lines: 11-11
The avl components, defined elsewhere in the crate, call this function to get the schema they draw. It uses only the core types OrbitalSchema and Value and the to_json helper.
