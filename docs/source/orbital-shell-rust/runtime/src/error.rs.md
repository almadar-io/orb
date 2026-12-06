## What this file is for
Lines: 1-6
This small module holds the error type for host calls in the runtime crate. Its doc comment says what a host call can fail with. It imports the Error derive macro from the thiserror crate, which writes error boilerplate from attributes.

## The HostError enum
Lines: 7-55
HostError is an enum that derives Debug and Error. An enum is a type whose value is exactly one of its variants, and each variant can carry data. Most variants hold one String: SchemaNotFound, OrbitalNotFound, TraitNotFound, InvalidEvent, GuardEvaluation, EffectExecution, Persistence, Validation, Configuration and Internal. EntityNotFound is a struct like variant with two named fields, entity_type and id.

Each variant has an error attribute with a format template. The thiserror derive turns it into the Display implementation, so Schema not found followed by the name appears when the error is printed. The braces name a tuple position or a field. The last variant, Json, wraps serde_json::Error and carries a from attribute, which makes thiserror generate a From implementation. With that, the question mark operator converts a JSON error into a HostError on its own.

```mermaid
classDiagram
HostError <|-- SchemaNotFound
HostError <|-- EntityNotFound
HostError <|-- GuardEvaluation
HostError <|-- Json
```

## Mapping to HTTP status codes
Lines: 57-75
The impl block gives HostError one method, status_code, which returns a u16. It uses match over self. A match must cover every variant, so adding a variant forces a decision here. The not found variants, including EntityNotFound matched with the pattern of two dots to ignore its fields, give 404. InvalidEvent, Validation and Json give 400. GuardEvaluation gives 422. EffectExecution, Persistence, Configuration and Internal give 500.

```mermaid
flowchart LR
A[HostError] --> B[404]
A --> C[400]
A --> D[422]
A --> E[500]
```

## How the crate uses it
Lines: 75-75
The run module imports HostError and returns it from mount_init, and the host type that produces it lives elsewhere in the crate. The status_code method is the bridge from a host failure to an HTTP answer, though the code that sends the response is defined elsewhere.
