## What this file is for
Lines: 1-52

This file is the kernel's cross-unit delivery of an emit, rule EXEC-QUEUE-9. A program can be deployed across units. When an emit has a listener placed in another unit, the emit leaves the local worklist as an IoRequest::Deliver ask carrying an Envelope, and a refusal comes back to the emitter as DELIVERY_REJECTED. The inbound side judges an envelope and runs it as a fresh dispatch carrying its hop and causal id.

It uses super::star, ListenerInfo, DeliverAsk and the envelope types from orbital_core_base. Origin is the envelope a dispatch runs under: a sequence number, an optional Inbound, and a count of deliveries committed so far. It derives Default so std::mem::take can swap it out. Inbound holds the causal id and hop. Deliveries holds the unit placement map from orbital to unit, a seen map from sender instance to a set of accepted ids, a sequence counter and a held Origin. copy_placement copies only the placement, so a fresh session of the same program keeps the placement and has its own seen and sent state. Admitted pairs the target traits with the Inbound.

```mermaid
flowchart LR
A[Origin] --> B[Deliveries]
C[Inbound] --> A
B --> D[Admitted]
```

## Payload mapping and placement
Lines: 54-120

mapped_listen_payload evaluates a listener's with mapping: for each key and expression it calls evaluator.evaluate and inserts the value when evaluation succeeds with if let Ok. With no mapping it clones the source payload. register_placement writes every orbital to unit entry of the schema's deployment under a write lock. is_remote is true when this kernel has a configured unit and the orbital is placed in another one; is_some_and expresses that. local_only filters listeners with into_iter, filter and collect, so remote ones are reached only by envelopes. next_dispatch_origin bumps the sequence and returns a new Origin.

## Holding the origin and refusals
Lines: 122-166

hold_origin stores the dispatch origin in the table using std::mem::take, which moves it out and leaves a default behind. release_origin takes it back and resets the emit count when the unit did not commit. key_refusal builds a DeliveryRefused with the reason KeyInvalid for a delivery whose per key is not a non-empty string, using a short block that returns a tuple while holding the write lock.

## Sending remote emits
Lines: 168-316

deliver_remote_seed wraps an event in a synthetic executed Emit result and calls deliver_remote_emits. deliver_remote_emits returns Option of String, a failure message. It reads the unit, the held origin and the placement, returns None early through question marks when there is nothing to do, and works out the hop and a causal id lazily with get_or_insert_with.

For each Emit result it finds the matching listeners placed remotely, builds an Envelope with an id from envelope_id, from and to InstanceRef, mapped payload and the hop. If the hop passes HOP_CAP it refuses with HopCap; otherwise it asks self.io.deliver and matches the DeliverAsk answer: Suspended returns None, Accepted gives no refusal, and an error is recorded. Refusals are attached to the emit's result, and a failure string is returned only when no local trait listens for DELIVERY_REJECTED.

```mermaid
sequenceDiagram
participant K as Kernel
participant L as Listeners
participant I as Io
K->>L: matching remote
K->>I: deliver envelope
I->>K: accepted or refusal
K->>K: record refusals
```

## Follow ups and admitting an inbound envelope
Lines: 318-402

refusal_followups queues a DELIVERY_REJECTED cascade item for each refusal through collect_listener_targets, defined elsewhere. orbital_traits finds the trait names of an orbital across all schemas.

admit_envelope is the inbound judge. It defines a closure refuse that builds a Rejected verdict. It checks the hop cap, then that the destination orbital is declared and placed here, or answers UnknownInstance. It picks the target trait or discovers handlers, checks the payload with payload_rejection and refuses PayloadInvalid, then inserts the envelope id into the sender's seen set; if the insert says it was already present, the verdict is Duplicate. This idempotence is exact-once receipt of a repeated delivery. On success it returns Admitted.

## How the crate uses it
Lines: 402-402

The kernel dispatch and cascade code call these methods; the host side of the deliver ask is defined elsewhere, in the I/O port types.
