## What this file is for
Lines: 1-44
This file defines what a dispatch that waits looks like: its progress, the replies that answer it and the continuations that resume it. A resumable dispatch returns control to the host whenever it needs I/O, and this file holds the types that carry its state across that gap. It starts with use super::*, so IoRequest, IoAnswer, RequestId and others come from sibling files of the resumable folder.

PendingRequest pairs a RequestId with an IoRequest, and IoReply pairs an id with an IoAnswer. Both derive Debug, Clone and PartialEq. Progress<T> is a generic enum with two variants: Done(T) and Await, which carries a DispatchContinuation and the requests to answer. The expect attribute for clippy::large_enum_variant records the reason the lint is silenced, that the public unboxed layout is the API and is pinned by a test. Debug for Progress is written by hand, with a bound T: Debug, using debug_tuple and debug_struct.

```mermaid
stateDiagram-v2
[*] --> Await : dispatch needs host
Await --> Await : resume with more asks
Await --> Done : resume completes
```

## Errors
Lines: 45-70
ResumeError lists why a set of answers cannot resume a dispatch: an unanswered request, an unknown one, a duplicate, an answer of the wrong kind, and a divergence where the replayed step asked for something other than what was recorded. It uses the thiserror crate: the error attribute holds a message template, and the template can call methods like raw on the field. The Diverged variant holds Box<IoRequest> values to keep the enum small.

DispatchError has two variants, Kernel and Resume. Each uses error(transparent), which forwards the message of the inner error, and from, which generates a From implementation, so the question mark operator converts a KernelError or ResumeError into a DispatchError without code.

## DispatchContinuation
Lines: 72-136
DispatchContinuation is the whole of what the kernel's resume method needs: the run state, the journal of answered exchanges, the pending requests, the next request id, a shared read cache, an optional store leg, boot seeds still to write, the kernel lane held while parked, a hold on keyed calls, child continuations for deliveries to keyed rows, a flag for children, and an optional owner kernel. Fields are pub(crate), so only this crate reads them. The lane and keyed fields tie to the lane module, where holding a LaneHold keeps the dispatch's turn while it is parked (EXEC-CONC-1).

Methods include dispatch_id, parked_on_reply and answering_leg, which walk the nested structure recursively through the store leg's driver or the first child using Option combinators and the question mark. reply_ready uses is_none_or. answering_lane and turn expose lane state, and the public turn method gives the token a call made on the dispatch's behalf carries.

## Store legs and accepting replies
Lines: 138-177
StoreLeg is a parked row ask and the dispatch of the driver that answers it: the ask, an optional driver continuation, a wait object, and an optional seed key. A DispatchContinuation inside a StoreLeg inside a DispatchContinuation is a recursive type, made finite by the Option and the Box at the field that holds the leg.

accept_into hands replies to the innermost place that is waiting: the store leg's driver, the first child, or this dispatch's own pending list, where accept_replies builds exchanges that extend the journal. It calls itself recursively, and returns Result<(), ResumeError>. The Debug implementation prints only the pending requests, the journal length and the store ask.

## Resolve continuations
Lines: 179-213
ResolveContinuation is the equivalent for a row-set resolve: reference, session, journal, pending, next id, store leg and seeds. ResolveProgress is an enum of Done(RowPage) and Await. Both have Debug written or derived. The resolve_run.rs file in the same kernel folder builds and drives these, and the host-answering code in answer.rs and hosts.rs consume the progress types.
