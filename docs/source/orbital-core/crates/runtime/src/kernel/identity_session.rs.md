## What this file is for
Lines: 1-56

This file implements a session's bound identity, rules EXEC-IDENTITY-1, 3 and 4. The effect identity/sign-in binds a sealed Verified value's subject to a session, identity/sign-out clears it, and the @user for a dispatch in a bound session is the program's identity row of that subject.

IdentityBinding is an enum: Subject with a shared string and an optional user Value, or Anonymous. Arc of str is a shared immutable string slice. ReplayIdentity is a guard that holds a step harness identity; its Drop implementation restores the previous binding, using std::mem::take on the session string and a match on the saved Option. RAII, running cleanup in Drop, is how Rust undoes a temporary change even on early return. PROGRAM_SESSION is the empty string for the program session. IdentityDecl describes the program's identity entity, and Refusal is an enum with a Suspended variant and a Failed variant carrying a kind and a message.

```mermaid
classDiagram
IdentityBinding <|-- Subject
IdentityBinding <|-- Anonymous
ReplayIdentity --> IdentityBinding : previous
```

## Reading the identity
Lines: 57-129

identity_key is the session key of the current thread, else the program session. session_identity returns the subject. mirrored_identity returns a FrameIdentity to carry to a client, and returns None on a client kernel, which mirrors and never owns. For a Subject with no user held yet it reads the row through session_user.

seed_cached_identity lets a pending client kernel take an identity the browser kept from an earlier visit. session_identity_frame, mirror_identity and identity_pending handle the client side: a client mirrors the server's bound identity, and an identity with no id is logged with tracing::error and ignored. identity_pending is true for a client kernel that has not been told its identity yet.

## The user of a session
Lines: 131-192

identity_decl scans the registered schemas for the identity entity with find_map and the question mark inside the closure. user_key picks the session whose identity @user reads, possibly the asker of a program session step. session_user returns Result of Value or Fault: anonymous when nothing is bound, the held row when present, otherwise it reads the row from the entity source, returns Fault::Suspended if the I/O seam suspended, and caches the row into the binding after checking the binding still names the same subject. session_viewer wraps it for hosts and converts the fault into a KernelError.

```mermaid
sequenceDiagram
participant S as session_user
participant B as Bindings
participant E as EntitySource
S->>B: binding for session
S->>E: find subject row
E->>S: row
S->>B: cache user
```

## Holding and staging
Lines: 194-295

hold_replay_identity binds a user for the step harness and returns a ReplayIdentity guard. bind_test_identity exists only under cfg test. exec_identity runs the effects: a client kernel delegates them to the server through the effect executor, while a server kernel resolves the arguments, calls sign_in or sign_out, and builds completion events from the emit routes, success or failure, with payloads of subject and session or error and kind. A Suspended refusal just returns so the step replays.

stage_identity writes the change into the running step only; settle_identity applies it when the step committed and drops it otherwise, so a suspended and replayed step starts from the identity it started from. bound_session says only a program session step may name another session to sign in or out.

## Signing in and out
Lines: 297-388

sign_in accepts one or two arguments by slice patterns, requires a value sealed as Verified, and reads its subject. For a runtime identity it builds the row from verified claims through runtime_identity_row, merging declared defaults; for a persistent one it finds the row in the store and refuses when it is missing. sign_out stages Anonymous and returns the previous subject or the anonymous name. object_of is a generic function over a const array length N, building an object. anonymous_user and subject_user build the @user values.

## How the crate uses it
Lines: 388-388

The kernel's step runner calls settle_identity at the end of a step, and the rest of the kernel reads the viewer through session_user and session_viewer. The Verified value is made elsewhere, by the jws verify operation.
