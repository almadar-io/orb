## What this file is for
Lines: 1-25
This file decides when a client session ends (rule EXEC-DIST-9). The kernel frees a session's states and frames once all its live streams have dropped and nothing of its own runs or waits. Hosts only report I/O facts, and the kernel decides. A session whose stream never opened is freed after a quiet period its host declared.

SessionPending is a public trait with a Send and Sync bound, which means implementors can be shared between threads. It has one method, pending, saying whether a host still has work for a session. EndedSession is a type alias for a boxed slice of boxed strings, a compact owned list of trait names. Life is a private struct, deriving Default, counting streams and active requests with flags for opened and dropped and an idle timestamp.

## SessionLives
Lines: 27-70
SessionLives holds a mutex-guarded map of lives, a read-write lock around an optional expiry, a lock around an optional Arc of a dyn SessionPending trait object, and many shared handles to kernel tables: guests, mounts, views, frames, carried rows, the state manager, ended sessions, identities, themes and pages. Each is an Arc, shared ownership, because the kernel owns them too. The new constructor just stores them.

free drops everything a session holds, one table at a time: guests it opened, state instances through dispatch_scope::drop_session_instances, views, identity, theme, page and mount, then records the session in the ended table with the names of the traits whose state it held.

```mermaid
flowchart LR
A[free] --> B[guests]
A --> C[state instances]
A --> D[views]
A --> E[mounts]
A --> F[ended table]
```

## Freeing quiet sessions and admitting requests
Lines: 72-115
streams_dropped reads a flag. free_quiet reads the pending report and the expiry, takes the lives lock, and collects every session that has ended, either because its streams dropped or because it never opened one and has been idle past the expiry, with no active requests and no pending host work. saturating_sub avoids underflow. It frees them while still holding the lock, so a request is admitted before or after but never in between.

admit takes the lock, checks the ended table, refuses a non-mount request for an ended session with a SessionEnded error, lets a mount revive it and returns the trait names, and increments the active counter. The question mark and Result carry the refusal up.

## Guards: streams and active requests
Lines: 117-165
SessionStream and SessionActive are guard types that implement Drop. Dropping a stream decrements the stream count, sets the dropped flag when it reaches zero, and calls free_quiet. Dropping an active hold decrements the active count, records the idle time, and calls free_quiet. This ties the session's lifetime to scope, so no explicit close call is needed.

RequestSession is an enum with three variants: Program, Scratch with a guard, and Client carrying the active hold and the set of restored trait names. A struct-like enum variant holds named fields.

## The kernel methods and the error type
Lines: 167-219
RuntimeKernel gets set_session_pending, open_session_stream, admit_request, set_unconnected_session_expiry and free_quiet_sessions. admit_request returns a scratch session for a wire request with no client, the program session for any other request with none, and otherwise admits the client. The expiry is converted to milliseconds with try_from, clamped to i64::MAX if it does not fit.

SessionEnded wraps a string and derives Debug, Clone, PartialEq and Eq. Implementing Display with the write macro gives the message telling the client to mount again with the frames it holds. The rest of the kernel calls these methods when streams open and when ticks pass.
