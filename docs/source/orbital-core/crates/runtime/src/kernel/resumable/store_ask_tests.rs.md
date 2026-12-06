## What this file is for
Lines: 1-8
This test module covers row asks on entities bound to a store driver, an orbital that answers row requests inside the kernel. It is compiled only for tests. bound_port builds an IoPort and binds the entity Ticket to a driver named Rows with bind_store.

The tests use run_step, which replays a step body against a journal and returns the step's result with a StepEnd. The StepEnd lists store_asks, requests meant for a driver, and pending, requests meant for the host.

## Rekey and bound reads
Lines: 10-83
The rekey test checks that rekey needs an explicit capability. A direct port refuses it, and a bound port with the capability None or Some(false) answers the exact message that rekey is unsupported, with nothing asked. Only with Some(true) does a store ask appear, and when the driver answers WriteUnsupported the error carries the driver's text. The for loop over an array of Options shows iteration over small constant arrays.

The next tests show a read on a bound entity becomes a store ask for the driver Rows, never a host request, and verb_for from the store_driver module can turn it into a driver verb. The control test shows an unbound entity still asks the host. The take helper builds the WriteRows request for one delete with an optional guard.

## Deletes, updates and replay
Lines: 85-120
A single delete on a bound entity becomes one conditional write op. A replayed delete answered Deleted gives Ok, and answered NotFound gives the Entity not found error. A single update works the same way. These tests use assert_eq on Result values, which works because the types derive PartialEq.

```mermaid
stateDiagram-v2
[*] --> StoreAsk : first run
StoreAsk --> Done : journal answers Deleted
StoreAsk --> NotFound : journal answers NotFound
```

## Minted ids
Lines: 122-231
Creates without an id on a bound entity get a UUID minted from a journaled random draw. create_of and id_of dig out the data of a create request with let-else patterns, which bind or panic with a message. The draw helper builds a Random exchange of 16 filled bytes, and is_uuid_v4 checks the shape by splitting on hyphens.

The first run asks for Random, the second run has a draw and produces the store ask, and the third has both the draw and the created answer. Two kernels with different draws mint different ids, and two creates in one step mint distinct ids that replay keeps. A create with an id passes it unchanged. The last mint test shows the in-memory cache mints Ticket-1 instead, so the two mints are different on purpose.

## Collection binding
Lines: 233-239
The last test binds a collection name graph_nodes to Ticket and reads it back with collection_of, which is None for an unbound entity. Nothing outside the tests uses this file.
