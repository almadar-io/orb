## What this file is for
Lines: 1-17

This file is the whole router of the orbital-router crate. It holds a registry of instances, a mailbox for each one, the routing of envelopes between them, and the detection and reporting of instances that go down. The kernel judges envelopes, and this file only moves them. The crate root re-exports its public items.

The imports show the pieces. The Instance trait comes from instance.rs. The envelope types, including Envelope, EnvelopeVerdict, InstanceRef and the refusal types, the helper envelope_id, and the constants DELIVERY_REJECTED and HOP_CAP come from orbital_core_base::envelope, so they are defined in another crate. Value and ValueMap build payloads, and parking_lot::Mutex gives a lock without poisoning. Three standard collections are used: BTreeMap for slots by name, HashMap for lookups, and VecDeque for mailboxes.

Three constants follow. ROUTER_INSTANCE is the sender name of every envelope the router creates, INSTANCE_DOWN is the built-in event sent to a supervisor, and DEFAULT_MAILBOX_CAPACITY is 1024.

## Configuration and down records
Lines: 18-71

RouterConfig is a Copy struct with a mailbox_capacity, and Default is implemented by hand so that the default uses the constant. DownReason is a plain enum with Crashed, Killed, Unreachable and Exited, and as_str takes self by value, which is cheap because the enum is Copy, and returns a static string through a match.

DownRecord stores the instance name, the reason and an optional causal id. It is kept whether or not a supervisor heard the event. Lost holds an envelope and the refusal kind for an envelope that could be neither delivered nor answered. RouterError is an enum with the thiserror derive; its one variant, AlreadyRegistered, carries the name, and the error attribute with a format string gives the message. An error enum with a derive is the standard way to give a library error a readable display.

```mermaid
classDiagram
class RouterConfig
class DownReason
class DownRecord
class Lost
DownRecord --> DownReason : reason
RouterConfig : mailbox_capacity
Lost : envelope
```

## Internal state and admission
Lines: 73-124

Slot holds an Arc of dyn Instance, a VecDeque mailbox of envelopes and an Option of DownReason that says whether it is down. State holds the capacity, a BTreeMap of slots by name, a HashMap of supervisors, a HashMap of down counts, a down log and a lost list. A BTreeMap is used for slots so that iteration goes in name order, which makes delivery order predictable.

refusal builds a DeliverRefusal from a kind and a borrowed envelope, and router_ref builds the InstanceRef that stands for the router itself.

State::admit is the one place that queues an envelope. It checks four things in order: the hop count against HOP_CAP, the existence of the target slot, whether the slot is down, and whether the mailbox is full. Each failure returns an Err with the matching DeliverRefusalKind. The let else form takes the slot out of get_mut or returns. Copying the capacity into a local before borrowing the slot mutably avoids borrowing self twice. A success pushes the envelope to the back of the queue, which gives first in, first out order. lose records an envelope that was lost.

## Rejecting an envelope
Lines: 126-159

reject answers the sender of an original envelope with a DELIVERY_REJECTED envelope. If the original came from the router itself, it is recorded as lost instead, because a refusal is never answered with another refusal. This rule stops an endless loop of rejections.

Otherwise it builds a DeliveryRefused record with the id, destination, event, reason and causal id, then an Envelope whose id comes from envelope_id with the router name and a format string, whose destination is the original sender, and whose payload comes from the record's payload method. It then calls admit on that reply, and if even that fails, the reply goes to the lost list. The pattern if let Err(failed) = self.admit(...) handles only the error case and ignores the success value.

```mermaid
sequenceDiagram
participant S as Sender
participant R as Router
participant T as Target
S->>R: route envelope
R->>T: dispatch on pump
T-->>R: Rejected verdict
R->>S: DELIVERY_REJECTED envelope
```

## The Router and its registry
Lines: 161-231

Router has two Mutex fields. state guards all the data, and pumping is a Mutex of the unit type, a lock that guards no data but makes sure only one pump runs at a time. Default and new build a router from a config.

register takes an Arc of dyn Instance, copies its name, locks the state, refuses a duplicate with RouterError::AlreadyRegistered, and inserts a new slot. unregister removes a slot, removes its supervisor route, and answers each queued envelope with an unknown-instance rejection; a deliberate removal is not a down transition, so no INSTANCE_DOWN goes out. register_supervisor stores where a child's INSTANCE_DOWN should go. route answers a sender's Deliver ask: it locks the state, calls admit, and maps success to Accepted with map(|()| Accepted). The lock guard is a temporary here and is released at the end of the statement.

## Pumping mailboxes
Lines: 233-258

pump delivers every queued envelope once. First it takes the pumping lock into a variable named _turn, so the guard lives until the end of the function. Then, in an inner block, it locks the state and builds a list of batches: for each slot that is not down and has mail, it clones the Arc of the instance and drains the mailbox into a Vec. The block ends and drops the state lock before any instance is called.

This matters: instance code runs without the state lock held, so an instance may call back into the router, for example to route a new envelope, without a deadlock. For each batch, each envelope is dispatched with a clone, and a Rejected verdict is answered to the sender by locking the state again and calling reject. Envelopes queued during the pump, including those rejections, wait for the next call. The function returns the number dispatched.

## Marking instances down and up
Lines: 260-356

mark_down returns false for an unknown or already down instance. Otherwise it sets the reason, drains the queued envelopes and rejects each with the down kind, increments a per instance counter using the entry API with or_insert, and pushes a DownRecord. If there is a registered supervisor, it builds a payload ValueMap with instance, reason and causalId, where a missing causal id becomes Value::Null through map_or, and creates an INSTANCE_DOWN envelope with hop 1, a fallback causal id made from the router name, instance and count, and an id that uses the count so that a second down after a restart has its own id. The envelope goes through admit, and a failure goes to lost.

mark_up clears the down mark with Option::take inside is_some_and and tells whether it was down. is_down, mailbox_len, down_log and lost are small readers that lock the state; the last two return clones, so callers get a copy and no lock escapes. The crate root re-exports the type, so hosts use it as the single registry and delivery service.

## Tests
Lines: 358-718

The test module builds a Fake instance with a Mutex of seen envelopes and a fixed verdict, and helpers such as at, envelope, router_with and field. The tests cover the behaviors above. A full mailbox refuses and accepts again after a pump, an unknown or removed instance is refused, a duplicate registration is an error, a down instance refuses and a restarted one accepts, and hop sixteen passes while seventeen is refused.

Further tests check that two senders interleaved keep each pair's order, that a Rejected verdict returns to the sender as DELIVERY_REJECTED, that Accepted and Duplicate verdicts answer nothing, and that a refused reply is lost and not answered again. The down tests check that INSTANCE_DOWN is delivered once to the supervisor, that the payload carries null without a causal id, that a down with no supervisor is only logged, that a second down after a restart has its own envelope, and that queued envelopes for a downed or removed instance are rejected back to their senders.
