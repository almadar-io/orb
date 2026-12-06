## What this file is for
Lines: 1-14
This module is the service half of the compiler's inline phase. An orbital can list services either as full inline definitions or as references to services defined in another orbital. The inline phase turns every reference into an inline definition, and this file does that for services. It sits inside the inline directory of the orbital-compiler crate and borrows parse_reference, InlineContext and ParsedReference from the sibling context module, plus InlineError from the parent module.

The schema types ServiceDefinition, ServiceRef and ServiceRefObject come from orbital_core_base, which is another crate. The file only reads their shape; it does not define them.

## Applying call-site overrides
Lines: 15-45
apply_overrides_to_service is a private function that takes a mutable borrow of a ServiceDefinition and a shared borrow of a ServiceRefObject. A mutable reference lets the function change the value in place without taking ownership, while the shared reference guarantees the override object is not modified.

The body is a match on the ServiceDefinition enum with three variants: Rest, Socket and Mcp. Rust requires a match to cover every variant, so adding a fourth service kind would stop this function from compiling until it is handled. Each arm uses if let Some(..) to test an optional override field. Rest accepts description, base_url and headers, Socket accepts description and url, and Mcp accepts description and server_path. The values are cloned because the override object is only borrowed.

An override that does not fit the resolved variant is never read, so it is dropped without an error, as the doc comment explains.

```mermaid
flowchart LR
A[ServiceRefObject] --> B[apply overrides]
B --> C[Rest]
B --> D[Socket]
B --> E[Mcp]
```

## Inlining the service list
Lines: 47-108
inline_services is visible only inside the crate, through pub(crate). It takes a borrowed Option of a Vec of ServiceRef and the InlineContext, and returns a Result holding an Option of a Vec, or an InlineError. A None input returns Ok(None), so an orbital with no services stays that way.

For Some, it builds a new vector and matches on each ServiceRef. An Inline entry is cloned across unchanged. An Object entry is parsed with parse_reference, which yields a ParsedReference enum. Only the Service variant is accepted; every other variant returns InlineError::InvalidReference through an early return. The context then looks up the service with get_service. If it returns an Inline definition, the code binds it as mut, applies the overrides and pushes the result. Any other shape is passed through unchanged so a later pass can resolve it. A plain Reference entry follows the same lookup without overrides.

The question mark operator on parse_reference and get_service forwards any error to the caller, which is how Rust handles failures without exceptions.

```mermaid
flowchart LR
A[ServiceRef] -->|Inline| B[kept as is]
A -->|Object| C[get_service]
A -->|Reference| C
C --> D[apply overrides]
D --> E[Inline result]
```

## How the crate uses it
Lines: 47-108
Only inline_services is exposed to the rest of the crate. The inline phase's top-level code, which is defined elsewhere, calls it while it walks an orbital. The sibling trait and page modules do the same job for their kinds, and the comments here say this file mirrors them.
