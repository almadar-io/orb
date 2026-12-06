## What this file is for
Lines: 1-45
This file tracks which files a piece of work read, along with each file's state at the moment it was read, so a cached result built from them is reused only while none of them changed. It is a module at the root of the base crate, usable by any code that loads files and wants cache invalidation.

ReadSet holds three fields. paths is an Arc around a BTreeMap from PathBuf to an optional stamp string, where None means the path did not exist. includes is a vector of other ReadSets held by reference, so a directory listing replayed into many results is held once. id is a number that identifies a set a recording produced. The type derives Debug, Default and Clone, and cloning is cheap because the map sits behind Arc.

Serialize writes one flat map of every path, using the private collect method. Deserialize reads that map back into a set with no includes and id zero. Open pairs the reads of one active recording with the ids of sets it has already merged. NEXT_ID is a static AtomicU64 for unique ids, and OPEN is a thread_local RefCell stack of Open values, so recordings are per thread and can nest.

```mermaid
flowchart LR
A[ReadSet] --> B[Open]
B --> C[OPEN stack]
A --> D[NEXT_ID]
```

## Stamps and recording
Lines: 46-100
stamp reads symlink_metadata and builds a string describing a path. On Unix it joins size, modification time, change time and inode. On Windows it uses file size, write time and creation time. On other targets it uses length and modified time. The cfg attributes choose exactly one block at compile time. A write, rename or replacement changes the stamp, and a missing path gives None.

begin pushes a new Open onto the thread's stack. end pops it, takes a fresh id from NEXT_ID with fetch_add and Ordering::Relaxed, and returns the ReadSet. note records a path in every open recording, and skips the work when there is no recording or all of them already have the path. It uses Arc::make_mut, which clones the map only if it is shared. read_to_string notes the path before reading, so a change between the stamp and the read counts as a change.

```mermaid
sequenceDiagram
participant C as Caller
participant R as read_set
C->>R: begin
C->>R: read_to_string
R->>R: note and stamp
C->>R: end
R->>C: ReadSet
```

## Replay, verification and inspection
Lines: 101-153
replay adds a finished set to every open recording. A set with id zero, such as one read back from disk, is flattened into the recording's own map. Otherwise the recording stores the set in includes once, guarded by the merged ids, so replaying the same set twice changes nothing. collect gathers every path of a set and its includes into a map of references with a lifetime tied to the set, keeping the first stamp it sees.

is_current checks that every path still has the stamp it was recorded with, recursing into includes. If the set was already merged into the innermost open recording, it counts as current, because the recording keeps its own first stamps and will be verified later. path_is_current checks a single path using a nested function that searches the set and its includes. paths returns an iterator of all paths with impl Iterator in the return type, which hides the concrete iterator type.

## Tests and how the crate uses this
Lines: 154-297
The tests use tempfile to create directories. They show a read stays current until a file changes or a missing file appears, that replay lands paths in the open recording, that nothing is recorded outside a recording, and that a merged set counts as current inside its recording while the recording keeps the first stamp. They also show that replaying twice adds nothing, that a set written to JSON and read back keeps its paths and merges like any other, and that many recordings share one set through Arc::ptr_eq rather than copying it, while a file change makes all of them stale.

Callers elsewhere in the crate wrap file loading in begin and end, call read_to_string or note for each file, and store the ReadSet next to a cached result, later calling is_current before reuse.
