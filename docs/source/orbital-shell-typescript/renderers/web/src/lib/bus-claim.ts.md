## What this file is for
Lines: 1-9
This file gives at-most-once delivery for bus events. The header states the rule: one physical emit reaches a trait once per triggered event. Every key one emit fans out to, through scope-chain bubbling or a listen route, carries the same source object. The first delivery to a trait and event claims it, and the later ones are the same event again. An emit with no source is never deduplicated. The runtime ingress, useUIEvents and compiled listens share it.

The only import is the BusEventSource type from core.

## Claiming a delivery
Lines: 11-24
claims is a WeakMap from a source object to a Set of strings. A WeakMap holds its keys weakly, so once an event's source is no longer used anywhere, its claim set can be collected with no cleanup code. The key must be an object, which a source is.

claimDelivery takes a source, a trait and an event name. With no source it returns true, so such events always pass. Otherwise it builds a key from the trait and event joined with a null character, which cannot occur in either name. If the source has no set yet, it creates one holding the key and returns true. If the set already has the key it returns false. Otherwise it adds the key and returns true. The function does both the check and the claim in one call, so there is no gap between them.

```mermaid
stateDiagram-v2
[*] --> Unclaimed
Unclaimed --> Claimed : first delivery
Claimed --> Claimed : repeat is refused
```

## Dispatch claims
Lines: 26-34
DISPATCH_CLAIM is the constant $dispatch, used in place of a trait name. claimDispatch calls claimDelivery with that name and an event. The comment says the kernel bubbles a dispatched event up the embed chain and fans it to its listeners, so the later keys one emit fans to, the host scopes of the chain, are the same event again; this allows at most one kernel dispatch per physical emit. The useUIEvents hook imports claimDelivery, and the bus ingress hook in the circuit folder uses these functions as well, as the header says.
