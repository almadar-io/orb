## What this file is for
Lines: 1-60
This file defines what a dispatch asks the host and how the host answers: requests, routes, call sites and answers. It is the vocabulary of the resumable protocol. When a step needs I/O, the kernel returns IoRequest values and later receives matching IoAnswer values. It lives in the resumable folder of the kernel module and starts with use super::* and OsGrants.

GuestKernel is a tuple struct wrapping an Option of a live guest session. It derives Clone and Default but implements Debug and PartialEq by hand: Debug prints live or detached, and PartialEq always answers true, so two asks naming the same session compare equal whatever kernel they carry. The comment says it is live state that is never serialized. GuestOpenFn is a type alias for a boxed FnOnce closure that is Send and returns a Result. GuestOpenWork wraps it in an Arc<Mutex<Option<...>>>; run uses take on the Option, so the closure runs at most once and a replay is refused with an error instead of repeating the work.

## Request ids and guest replies
Lines: 61-86
RequestId is a newtype over u64 with a pub(super) field, so only this module tree can build one directly, while from_raw and raw give controlled access. It derives Copy, Eq and Hash so it can key maps. GuestReply describes the reply option of a program/dispatch into a guest (EXEC-CONC-7): the events, a field, a value and a timeout. It derives serde Serialize and Deserialize with camelCase names.

## IoRequest
Lines: 88-295
IoRequest is a large public enum of everything the kernel needs a host to do, each variant a struct-like variant with named fields. The row verbs are ReadRow, ListRows, QueryRows, WriteRows, CommitRows, CreateRow, WriteRow and DeleteRow; the doc comment says the kernel applies policy, filters and paging itself, so a host answers plain storage reads and writes. Then come CallService and CancelCall, Substrate, Guest and GuestOpen, the browser asks PageFacts, Prompt, Embed and Tab, the credential asks Secret, SecretSet, SecretRotate and the Credential family, Random, Clock, Sealed, Os and Deliver.

Optional key and site fields mark asks that can be deferred and answered later. A credential value is a Secret type that never prints. The variant Sealed is answered by the kernel itself, never a host. An enum with so many variants is how Rust models a closed set of messages, and exhaustive match forces every handler to consider each.

```mermaid
classDiagram
IoRequest <|-- ReadRow
IoRequest <|-- CallService
IoRequest <|-- Os
IoRequest <|-- Secret
IoRequest <|-- Deliver
IoRequest <|-- OtherVariants
```

## Call routes, sites and keys
Lines: 297-357
CallRoutes holds the events a call routes its success, failure, cancellation and live messages to. CallSite names the trait whose transition runs the call, its orbital, whether the step is a follow-on, the frame key and the routes. host_call_key builds a scoped key from a session, a trait, a row and the program's key, with each leading part prefixed by its length and a colon, so one part can never be read as another and two callers' same program key never collide (EXEC-QUEUE-10). program_call_key undoes it: a loop three times splits off a length and takes that many bytes, using let else to return the original key when it does not parse. call_key_session reads the session back out, returning Option<Option<&str>> to tell the program session from an unscoped key.

## Completion events
Lines: 359-441
substrate_completion_event and completion_event turn an outcome into the event and payload fired on a call site's routes. The question mark on site.emit.success.clone()? returns None when the site declares no route for that outcome. A record result gains a key field; any other value is wrapped or passed as it stands. CallOutcome is an enum of Answered, Failed and Cancelled, and call_completion_event handles it, with a closure with_key that adds the program's key to object payloads. Cancelled needs a key, and the filter at the end drops it for a keyless call. CallVerdict has Cancelled and Deferred.

## IoAnswer and answers
Lines: 443-616
IoAnswer is the answer enum, with a variant for the kind of each request, each carrying a Result so that failures travel as data. There are also special variants such as QueryUnsupported, WriteUnsupported, ServiceCancelled and ServiceDeferred. ModelFailureKind and ModelFailure describe why an on-device model gave no answer, and PageFacts holds page data.

IoAnswer::answers checks that an answer is the kind a request calls for. A few if let cases with a tuple of references handle deferred answers, then one matches! macro lists every valid pairing, using the or pattern with the pipe symbol. The resume code in answer.rs uses it to reject a wrong-kind reply.

## Tests
Lines: 618-674
The tests build a CallSite and check that each outcome fires its route with the program's key, not the host's scoped key, that a non-record answer is passed as it is, that a keyless call adds no key, and that an outcome whose route is not declared fires nothing.
