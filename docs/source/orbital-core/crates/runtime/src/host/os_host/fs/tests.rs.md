## What this file is for
Lines: 1-138
This is the Unix test module for the fs family, compiled only for tests on Unix through the cfg declaration in the parent fs module. It tests the behaviour of the ops module through the same answer function the os answerer calls, using real temporary directories. The imports pull in the parent with use super::*, the Secret wrapper, OsGrants and FsGrant, tempfile and the std Unix symlink function.

ALL lists the five FsMode values. Fx is the fixture: a TempDir kept alive by an underscore named field, a canonical root path, grants covering everything under the root, and a fresh OsHandles. grant builds an FsGrant. with_grants takes self by value and a closure bound FnOnce(&Path) -> Vec<FsGrant>, replaces the grants and returns the fixture, which is the builder idiom that lets a test narrow its grants. call builds an OsHost and runs answer, turning a None answer into a Closed error, because an unknown handle returns None so other families can try it. ok panics on failure, kind returns the error kind of an op that must fail, and open returns a new descriptor number. Free helpers (st, n, get, num_of, str_of, data_of, write) build and unpack Values.

```mermaid
flowchart LR
A[Fx] --> B[with_grants]
A --> C[call]
C --> D[ok]
C --> E[kind]
```

## File content tests
Lines: 140-273
The first tests show that read answers its data as bytes, that a write accepts bytes or base64 text, and that every byte value from 0 to 255 round trips. read_file_controls checks missing files, directories and a non string argument, and the 64 MiB cap: exactly the cap reads fine, one byte more is Invalid with a message naming 64 MiB. write_file checks truncation, the mode argument and bad input, and append creates the file. The descriptor test opens with r+, reads, seeks with set, cur and end, writes, fsyncs, reads to end of file where the answer shows eof true, closes, and then shows every later use of the closed descriptor is Closed.

## Descriptors, flags and removal
Lines: 275-505
Further tests check that seeks to negative positions and unknown whence words are Invalid while a seek past the end is allowed, that standard descriptors 0, 1, 2, unknown and negative ids are Closed, that oversized and negative read counts are Invalid, and that a zero read is not end of file. Open flag tests cover create, exclusive create (Exists), missing files, unknown flags, the x flag with r, read only descriptors and append. Truncate works by path and by descriptor, grows with zero bytes, and refuses negative sizes, unknown descriptors and absent paths without creating them. Copy and rename work onto an existing file.

The recursive rmdir test uses with_grants to give Remove only on some entries: a tree with a file the grant does not cover is Denied and untouched, and a tree containing a symlink to an outside directory is removed without following the link, so the outside secret survives.

Three pipe tests use std::process::Command to spawn /bin/sh. One shows a blocking pipe read does not hold the descriptor table, using thread::scope so the spawned thread can borrow the fixture. Another shows closing a child pipe interrupts a blocked read, which returns Closed well before the child exits. A third shows reads work before close and fail after it.

## Directories, links, listing and globs
Lines: 507-742
remove takes files and rmdir takes directories, and each refuses the other. mkdir covers plain, recursive, existing and mode cases. links_symlinks_readlink_and_lstat_kinds checks hard links, symlinks, readlink, and that Lstat reports symlink while Stat follows it. stat_reports_the_contract_fields checks the exact key order of the stat object. list_dir is sorted with kinds. The glob tests check sorted results with double star and single star patterns, and the safety test checks that a glob never returns paths the grants do not allow and never follows a symlink out of the grant, with a pattern that could reach outside being Denied. mktemp makes twenty unique files with the given prefix inside the directory and refuses bad prefixes.

```mermaid
sequenceDiagram
Test->>Fx: ok or kind
Fx->>answer: op and args
answer->>Cx: run
Cx->>Fx: Result
```

## Working directory, metadata and chown
Lines: 744-876
realpath resolves symlinks and needs the target to exist. The cwd test shows the working directory is virtual: it does not change the process's real current directory, relative paths need os/chdir first, a dot dot path that climbs out is Denied, chdir to a file is Invalid, and close_all on the handles clears it. access and exists answer ok flags. chmod round trips several modes and refuses negative or too large modes. chown to the current ids and to minus one succeeds, a bad id is Invalid, and utimes round trips access and modified times exactly.

## Grants and denial
Lines: 878-1151
An empty grant list is tested against a table of every path op, with a list of cases of op and arguments built in a Vec of tuples, asserting each is Denied and the files were not touched. A grant that misses the path or the mode denies reads of other files, of a similarly named sibling directory, and writes, r+ opens, removes, chmods, copies and renames when only Read is granted. Create is shown to be separate from Write: an existing file can be overwritten but a new file, open with w, or mkdir is Denied. Dot dot traversal out of the grant, and a path built under a covered root with dot dot, are Denied.

The symlink test builds links to an outside file, an outside directory, a dangling link, and a link made of dot dot. Reads, list, stat, open, write, mkdir, realpath, chdir, chmod, truncate and copy through them are Denied, nothing outside changes, and lstat and remove of the link itself still work. A link that stays inside the grant is followed. Last in this part is the watch test, which shows WatchFiles is Unsupported with the message streaming host not implemented.

## Finite fs completions
Lines: 1152-1232
The nested module finite_fs_completion tests keyed fs asks that complete later through a NativeHost. Sink is a test OsCompletionSink that sends outcomes over an mpsc channel. Paused and pause_first use the test observer on the Completions table to stop a worker at a chosen phase, BeforeWork or BeforeClaim, with channels to signal that it entered and to release it, wrapped in a Mutex around the receiver so the closure is Sync. native and native_context build a NativeHost with the fixture's grants. request builds an Os request with a call site that has success and failure routes. open checks that a keyed Open answers ServiceDeferred before any worker has run, and terminal waits until the worker for a given lease has finished.

## Completion context tests
Lines: 1233-1334
The first test shows Close preserves its results for a file, a socket and an unknown handle, both inline and keyed. The second shows a deferred read captures the virtual working directory when it is asked, so a later chdir does not change it. The third shows a deferred call captures the original grants and boot anchors even if the host's handles later change, with Arc::get_mut used to prove the worker holds only shared tables.

```mermaid
stateDiagram-v2
[*] --> Deferred : keyed ask
Deferred --> Paused : observer holds worker
Paused --> Delivered : release
Delivered --> [*]
```

## Descriptor leak tests
Lines: 1335-1436
A denied stat keeps its original error kind and message whether inline or deferred. The last three tests are about descriptor leaks. A cancelled Open closes its exact allocated descriptor, through the OpenedFile guard. close_all before a late Open prevents an unreachable descriptor from being left behind. A reused key keeps only the new Open's allocation, with leases showing the old worker's cleanup does not close the new descriptor. These tests are the reason the ops module uses leases and a drop guard for opens. Nothing else in the crate uses this test file.
