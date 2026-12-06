## What this file is for
Lines: 1-10
This small file holds one function, matches_listen_source, which decides whether a listener hears an event from a given source. Its doc comment says it is the source identity rule shared by runtime delivery and static route validation, so a program that is checked and a program that runs agree. The event_wires file in the same module uses it for that reason.

The imports are BusEventSource, which describes who emitted an event, and ListenSource, the schema's way of declaring which sources a listener accepts. The function takes an optional reference to the declared source, the listener's orbital name and the actual source, and returns a bool.

## The matching rule
Lines: 11-39
The body is one match on the declared source. A missing declaration, or the Any variant, matches every source, written as an or-pattern with None and Some of Any.

The Trait variant names a trait and may carry a trait id. When an id is present, the match is on the id alone, comparing the source's optional id, turned into an Option<&str> with as_deref, to Some of the wanted id. When there is no id, it requires the source orbital to equal the listener's own orbital and the source trait to equal the declared trait name. So a trait-only declaration means a trait in the same orbital. The field r#trait uses the raw identifier prefix because trait is a keyword.

The Orbital variant names an orbital and a trait and may carry ids for both. A nested match on the pair of optional ids picks ids when both are present, and otherwise falls back to comparing orbital and trait names. The match is exhaustive over the three variants, so adding a variant to ListenSource forces a decision here. Preferring ids over names means a renamed trait is still found, which fits the identity model in the identity file.

```mermaid
flowchart LR
A[declared source] -->|none or any| B[matches]
A -->|trait| C[id or orbital and name]
A -->|orbital| D[ids or names]
```

The rest of the crate uses this function wherever delivery or route checks need it. In this module, the event_wires file calls it to decide which listeners hear which emitters. The kernel's own delivery code is defined elsewhere.

```mermaid
sequenceDiagram
participant W as event wires
participant M as matches listen source
W->>M: declared, listener orbital, source
M-->>W: true or false
```
