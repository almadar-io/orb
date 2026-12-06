## What this file is for
Lines: 1-20

This file handles inbound deliveries, rule EXEC-INBOUND-1. A host carries a name, headers and a raw body from a hook path such as /api/hooks/name; the kernel owns what that means: whether the name is served, the payload the handler event is delivered with, the dispatch, and the HTTP answer read off the handler's own emit of its answers event.

It uses super::star plus resumable types and the inbound helper functions of orbital_core_base. Two cfg attributes appear: the std prelude import when the std feature is off, and an import and a constant INBOUND_OPEN_CHECK of fifty milliseconds that exist only with std, because the waiting code uses threads and channels.

## Finding and starting a delivery
Lines: 21-80

inbound_route searches the registered schemas with find_map for the declared handler and turns a miss into an InboundAnswer through unknown_hook. inbound_credential is an associated function with no self; it takes the route and a dyn SecretSource trait object, returns Ok(None) when the route verifies nothing, and refuses an unset credential with a 401 answer. map_err turns a lookup failure into an answer.

start_inbound delivers a request as a resumable dispatch, so a handler that asks the host for I/O returns Progress::Await. Its headers argument is impl IntoIterator of pairs of borrowed strings with a lifetime a, a generic bound that accepts arrays, vectors and iterators alike. deliver_inbound is the blocking version, running the steps in a chain of match statements that return early with the answer on any refusal.

```mermaid
sequenceDiagram
participant H as Host
participant K as Kernel
participant S as Secrets
H->>K: deliver_inbound
K->>K: inbound_route
K->>S: inbound_credential
K->>K: dispatch_program
K->>H: InboundAnswer
```

## Judging when a delivery is answered
Lines: 82-151

inbound_only_trait says which trait handles an event as an inbound hook so client facing routes can refuse it. inbound_answered says a delivery is settled when the handler emitted its answer event, a later dispatch carried it, the step cap cut it, or one of the handler's effects failed. inbound_cut builds the cap answer when the cross trait cascade cap cut the handler before it answered. inbound_late_answer finds the answer in a later dispatch, using matches with a guard to find an Emit effect for the route's answer that did not fail. cascade_failures collects the failure message of every trait in the dispatch, because a sibling trait's failure is a per trait rejection no other trait can observe.

## Waiting for a late answer
Lines: 153-195

await_inbound_answer exists only with std. It takes the route and outcomes, an mpsc Receiver of late answers, a closure that says whether a keyed call is still open, a dyn Fn that lists failures, and an optional timeout. It loops: if no call is open it takes a late answer without blocking or builds inbound-unanswered naming the handler; otherwise it computes a wait that is the smaller of the remaining time and the check interval and calls recv_timeout. A match on RecvTimeoutError says what to do on disconnect or timeout. This is a polling loop built on channel receive with timeout.

```mermaid
stateDiagram-v2
[*] --> Check
Check --> Wait : call open
Wait --> Done : late answer
Wait --> Check : timeout tick
Check --> Done : no call left
Wait --> Done : deadline passed
```

## Building the answer
Lines: 197-233

inbound_answer takes the first emit of the route's answer event among the handler trait's outcomes, built from iterator adapters filter, flat_map and filter_map, with a closure named own that makes a fresh iterator each time it is called. With none it uses the handler's first failure as the message, then the cap cut, then the cascade failures, and otherwise the bare inbound-unanswered answer.

## Tests
Lines: 235-742

An inline tests module covers the whole behavior with schema fixtures. A calendar fixture has a Push trait with three transitions guarded on a verified flag and on a header, each emitting an answer. A ledger fixture shows that an inbound hook delivery is a program session step, so it may create a server created row (rule EXEC-FIELD-3), while a session's own dispatch of the event cannot. Small structs NoSecrets, Vault and Failing implement SecretSource for the tests.

The tests check that the handler's own emit is the answer, an undeclared name is 404, a delivery no arm takes is unanswered with 500, the credential check gives 400 for a bad token, 401 for an unset credential and 500 for a failed lookup, and that late answers, open calls, timeouts and channels behave as documented, one test using std::thread and an AtomicBool. A looping fixture shows a handler cut by CROSS_TRAIT_CASCADE_CAP is answered with the cut rather than parked forever.

## How the crate uses it
Lines: 742-742

Hosts call deliver_inbound or start_inbound and the waiting helpers; route level refusal uses inbound_only_trait. The helper functions and InboundRoute type are defined in orbital_core_base.
