## What this file is for
Lines: 1-12
This module is the entry of the fs family of the native os answerer: files, descriptors, directories, stat, path effects and file watching. Most of the real work is in the child module ops, in a folder next to this file; this file holds the shared tables and the platform routing. It imports HandleSlab, IdCounter and OsHost from its parent, plus CallSite from the resumable layer and Mutex from the base crate.

## Descriptor entries and read pipes
Lines: 13-79
FdEntry is an enum of what a descriptor id names: a File, or an end of a pipe to a spawned child (stdin, stdout, stderr), which the process family registers. The pipe ends are held in Arc so they can be cloned out of the table. An allow dead_code attribute silences warnings on platforms where some variants are never built. cancel_reads matches on self and cancels the read pipes only, with an or pattern for the variants that need nothing.

ReadPipe<T> is a generic struct holding a Mutex around the pipe, an AtomicBool for cancellation and, on unix only, the raw file descriptor. Impl blocks are selected by cfg: the unix one has a bound T: AsRawFd and records the descriptor, the other has no bound. The shared impl exposes lock, is_cancelled and cancel, using SeqCst atomic ordering. The doc comment explains the idea: a reader waits in bounded polls and gives up once os/close has cancelled the pipe, so closing interrupts a read blocked on it. PipeEnd is a private enum of cloned pipe ends, so a blocking pipe call never holds the table lock.

```mermaid
classDiagram
FdEntry --> ReadPipe : stdout and stderr
FsTable --> FdEntry : fds
FsTable --> HandleSlab : slab
```

## The FsTable
Lines: 81-105
FsTable holds the open descriptors in an Arc<HandleSlab<FdEntry>> and the virtual working directory in an Arc<Mutex<Option<PathBuf>>>. Its ids come from the IdCounter shared with the net table, so one id names exactly one handle. new builds both pieces, and clear drains every descriptor, cancelling pipe reads, and resets the working directory. Clone is derived and is cheap because the fields are Arcs.

## Routing by platform
Lines: 107-173
answer returns Option<Result<Value, OsError>>. With cfg any(unix, windows) it forwards to ops::answer. Otherwise it returns unsupported, a function that answers every op with an Unsupported error except Close, which returns None so the other families may handle it. later does the same for operations under a completion route, and in the unsupported branch it runs the answer on a worker through Completions::run_later. read_later routes os/read under a completion route: the read runs on a thread of its own and the call returns at once, so two reads can be outstanding together (EXEC-QUEUE-10). The cfg attributes choose one body at compile time, and the other is not compiled.

## Child modules and how the crate uses the file
Lines: 175-183
mod ops is compiled on unix and windows, and test modules are compiled only for tests, one for unix and one for windows. The os answerer in the parent module calls answer, later and read_later for fs ops, and the process and net families use FdEntry and ReadPipe through the shared table.
