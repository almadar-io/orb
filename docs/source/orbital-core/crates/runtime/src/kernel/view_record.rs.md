## What this file is for
Lines: 1-22
This file implements the client view record, the kernel's way of telling a client what changed. Per session the kernel remembers the frames it last sent and a version number. A response carries the diff of what a dispatch wrote against that record, and then the record advances. A client that fell behind gets a snapshot from frames_since. The header says the record is the one reconciliation owner: a client applies ops only at the version they start from and never merges rows by its own rules.

The imports pull in frame delta types, an ordered IndexMap and a Mutex from the base crate. PROGRAM_SESSION is a public string constant for dispatches that name no client. FrameWrite is an enum with three variants: Fields carries absolute fields while other fields stay, Replaced carries the full field set, and Removed carries nothing. An enum with data in variants lets one type describe three distinct operations, and match must handle each.

## ViewRecord diff and snapshot
Lines: 24-101
ViewRecord is a private struct, derived Default, holding a version, an ordered map of frame name to SharedEntity, and the last identity and theme sent. Its diff method takes a mutable self and a vector of writes, and returns FrameOps. For Removed it uses shift_remove and emits a Del only if the frame existed. For Replaced it compares the held frame to the new one and does nothing if equal, otherwise it inserts and emits Del when one was held, then Put. For Fields on a missing frame it inserts and emits Put; on a held frame it compares each field, sets only changed fields, and pushes a Set op for the changes.

snapshot builds a FrameDelta from version zero: a Clear op, then a Put for every held frame, carrying the current version and the identity and theme.

```mermaid
stateDiagram-v2
[*] --> Empty
Empty --> Versioned : first diff adds Clear
Versioned --> Versioned : diff bumps version
Versioned --> Empty : drop_session
```

## ViewRecords and the cursor
Lines: 103-153
ViewRecords is the table of every session's record, with a Mutex around a HashMap, a Mutex over scratch session names and an AtomicBool named unversioned. Its methods are pub(super): keep_none flips the atomic, mark_scratch records a scratch session, drop_session removes both entries and retained counts records. The guard returned by lock is released at the end of the statement.

Cursor is a private enum with Session and None. view_cursor on RuntimeKernel returns None when unversioned or when the thread's session is scratch, the program session for no session, else the named session.

## Sealing and diffing frames
Lines: 155-264
seal_frames stores the diff of writes on a response. diff_frames first merges consecutive Fields writes for the same frame, searching backward with iter_mut().rev().find and a match on a tuple, extending with one write's map. It then reads mirrored identity and theme. With Cursor::None, it builds unversioned ops directly and returns a FrameDelta only if there are ops, identity or theme, using bool then_some.

With a session cursor it drops frames of endpoint traits, locks the records, takes the entry or default, runs diff, and compares the identity and theme with what was sent. If nothing changed it returns None, so there is no version bump. The first delta of a record gets a Clear inserted at the front. The record version increments and the delta carries from and to. frames_since returns an empty delta when the client is current, else a snapshot, and uses let else to return None without a session cursor.

```mermaid
sequenceDiagram
participant K as RuntimeKernel
participant R as ViewRecord
participant C as Client
K->>R: diff writes
R-->>K: FrameOps
K-->>C: FrameDelta from to
C->>K: frames_since version
K-->>C: snapshot
```

## Turning outcomes into writes
Lines: 266-378
frame_writes takes a slice of trait name and ProcessEventResult pairs, an optional entity id and a whole_frames flag. With whole_frames, as for a mount, it gathers every non-empty frame of the session, sorted by key, into Fields writes so the viewer is seeded. Otherwise it walks the outcomes, skipping those not executed or belonging to boot traits, and collects each written value under the right frame key, splitting a trait's own intrinsic fields from shared ones. It copies the row id into each frame, and appends Removed writes from take_removed_rows. The closure-heavy iterator code uses chain and once to treat one or two keys uniformly.

seal_outcomes chains frame_writes and seal_frames. response_for builds an EventResponse from process results and seals it. view_records_held reports how many sessions keep a record.

## The inbound side
Lines: 380-618
The second half is the client side. InboundViews and InboundView record, per server session, the version a client is at, each frame's id and the frames known. FramesResync names a session and version to refetch, serialized in camelCase. FramesApplied reports writes, an optional resync, ids and host_left.

frame_home finds which trait and entity type a frame writes through, handling the shared prefix. frame_is_kept_here takes a dyn Fn trait object, a closure passed by reference, to ask whether the client keeps its own copy. apply_server_frames folds a server delta: a delta already applied changes nothing, a version gap applies nothing and asks for resync, and a snapshot replaces. It turns ops into writes, filters out frames kept here and fields equal to the base the client sent, validates each write against a declared frame and the entity's row shape, returning KernelError on refusal, then writes or removes the trait frames and mirrors identity and theme before storing the new version.

```mermaid
flowchart LR
A[FrameDelta] --> B[version check]
B -->|gap| C[FramesResync]
B -->|ok| D[ops to writes]
D --> E[write frames]
```

Elsewhere in the kernel, the dispatch paths call response_for and seal_outcomes for every answer, and client hosts call apply_server_frames; those callers are defined in other files.
