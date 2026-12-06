## What this file is for
Lines: 1-15
This file defines the cross-instance envelope. When an emit targets a trait whose declared listens runs in another deployment unit, the emit becomes an Envelope. The module comment says the kernel only builds envelopes and judges inbound ones, and that transport, routing and mailboxes belong to the host. That is the boundary this file draws: data shapes and one id function live here, and delivery does not.

The imports are the hex and sha256 functions from the codec module, Value and ValueMap, and serde. Two constants follow. HOP_CAP is 16, the most hops a causal chain may take before the next envelope is refused. DELIVERY_REJECTED is the event name the emitting trait hears when its envelope is refused.

## Envelope data types
Lines: 17-53
InstanceRef names a trait or whole orbital inside one deployment unit, through instance, orbital and an optional trait name. The field is called trait_name in Rust because trait is a keyword, and the serde attribute rename = "trait" restores the wire name. The cfg_attr attribute adds the ts_rs derive only when the ts-export feature is on, which generates TypeScript types for hosts written in that language.

Envelope holds an id, a source and target InstanceRef, an event, a payload Value, a causal id, a hop count, and an optional EnvelopeListen. The struct renames fields to camelCase for the wire. EnvelopeListen keeps the event and payload as the source raised them, before any listen mapping, so a receiver can judge its own when guard first. The comment cites rules EXEC-QUEUE-9 and a ledger code for this.

```mermaid
classDiagram
Envelope --> InstanceRef : from
Envelope --> InstanceRef : to
Envelope --> EnvelopeListen : listen
```

## Refusals and verdicts
Lines: 55-149
DeliverRefusalKind is a Copy enum with seven variants: MailboxFull, HopCap, UnknownInstance, Denied, Down, PayloadInvalid and KeyInvalid. It serializes in kebab-case, and as_str returns the same spelling through an exhaustive match, used as the reason in a DELIVERY_REJECTED payload.

DeliverRefusal pairs a kind with an envelope id. Accepted is a unit struct, a type with no fields. EnvelopeVerdict is an enum with the serde attribute tag = "verdict": it is Accepted, Duplicate or Rejected holding a DeliverRefusal. An internally tagged enum writes the variant name into a field of the object, so a rejection reads as an object with verdict set to rejected plus the refusal fields.

DeliveryRefused is the record the emitting step keeps for each refused delivery. Its payload method builds a Value object by creating ValueMaps and inserting entries. The inner to object includes trait only when trait_name is present, using if let. Each string is cloned because the map owns its values.

```mermaid
stateDiagram-v2
[*] --> Accepted
[*] --> Duplicate
[*] --> Rejected
Rejected --> [*] : DELIVERY_REJECTED
```

## The envelope id and tests
Lines: 151-237
envelope_id takes the sending instance, the causal id, a dispatch sequence and an emit ordinal. It joins them with the unit separator character, hashes the text with sha256 and returns lower-case hex. The comment gives two reasons: the separator means no two tuples share a preimage, and every part is a journaled value, so a replay derives the same id. A test checks that moving a character between parts, such as a and bc against ab and c, changes the id.

The tests module checks that the id is stable, 64 hex characters and sensitive to each part. It checks the wire spellings of the refusal kinds against both as_str and serde_json. It round-trips an Envelope through JSON and checks camelCase and trait names appear, and that a Duplicate verdict serializes to an object with only a verdict key.

Other crate code, defined elsewhere, uses these types. The result module in effect_types holds a vector of DeliveryRefused, and the kernel and hosts create and judge Envelopes. How hosts transport them is not in this file.
