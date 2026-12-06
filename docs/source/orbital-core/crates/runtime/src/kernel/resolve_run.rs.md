## What this file is for
Lines: 1-12
This file runs a row-set resolve as a resumable step (EXEC-RENDER-3). A row-set reference is resolved the same way as RuntimeKernel::resolve_rows, with the same read check, but each read the resolve makes is a request a host answers. The step replays with the recorded answers, as a dispatch does. The imports bring in the resumable types such as Progress, IoRequest, IoReply, ResolveContinuation and ResolveProgress from the crate's resumable module, which is defined elsewhere.

## Starting and resuming
Lines: 13-51
start_resolve_rows takes a RowSetRef and an optional session and returns Result<ResolveProgress, DispatchError>. It builds a ResolveContinuation, a struct that holds everything needed to continue later: the reference, the session as an Arc<str>, a journal of answered exchanges, the pending requests, a counter for request numbers, an optional store leg and optional seeds. Then it calls drive_resolve. ResolveProgress is an enum, apparently with Await and Done variants as used here, so the caller either gets a continuation and the requests to answer, or the final page.

resume_resolve_rows takes the continuation by value as mut, with the replies for its pending requests. It builds a check closure that validates each answer through checked_answer. If a store leg exists it hands the replies to the driver with accept_into; otherwise it extends the journal with accept_replies. The question mark returns an error early. It clears the pending list and drives again. Taking ownership of the continuation ensures a continuation can be resumed only once.

```mermaid
stateDiagram-v2
[*] --> Driving : start_resolve_rows
Driving --> Awaiting : request unanswered
Awaiting --> Driving : resume_resolve_rows
Driving --> Done : all reads answered
```

## drive_resolve
Lines: 52-126
drive_resolve is the engine. It enters the session with a guard that restores the previous session when dropped; the underscore name keeps it alive until the end of the function. Then a loop handles store legs. A store leg is a sub-run of a store driver that answers a read the program asked for. The loop first seeds the legs from pending store seeds, then takes the current leg out of the Option, destructures it, and drives it with drive_resumable.

If that drive returns Await, the leg is put back inside a Box and the function returns Await with the requests for the host. If it returns Done, the outcomes may need to wait for open work, then a store_reply is built and either a seed landed or an exchange is added to the journal. After the loop it runs the resolve itself with self.io.run_step, passing the journal as recorded answers and a closure that performs resolve_rows. The result comes with an end record.

## Ending a step
Lines: 100-145
The end record says what happened. If the replay diverged it returns DispatchError::Resume. If a store ask was raised and the result is Ok, that would be a contradiction, so it returns an internal error; otherwise it starts the store driver, or records a failed answer when the driver cannot start, and calls drive_resolve again, a recursive call. If host I/O requests are pending, it numbers them with number_requests and returns Await. Otherwise the result is mapped into ResolveProgress::Done, with errors converted into DispatchError::Kernel by map_err. The checks with an internal error guard the rule that a step which awaits cannot also commit. Other crates and hosts call start_resolve_rows and resume_resolve_rows to read rows for rendering when the store is answered by a host.
