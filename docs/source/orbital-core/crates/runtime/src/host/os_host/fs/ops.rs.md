## What this file is for
Lines: 1-62
This is the core of the fs family: the code that answers every file and directory operation of the native os answerer, under the program's declared grants. It is a child of the fs module, with further child modules for files, paths, dirs, metadata and, on Windows, platform specifics, listed at the end of the file. It reaches the argument readers through super::super::args and the completion table through super::super::completion.

The imports show the platform split: cfg(unix) imports bring in CString, OsStrExt and the Unix extension traits for modes and metadata, while Windows gets its own pieces later. Two constants limit work: MAX_BYTES at 64 MiB and MAX_LINKS at 40 symlinks. TEMP_SEQ is a static AtomicU64 counter. answer builds a Cx context for the op and calls answer_context. That function handles Close specially: it reads the descriptor and returns None when the id is not an fs descriptor, so the net family can close it, and otherwise removes the entry and cancels its pipe reads. Everything else goes to Cx::run wrapped in Some. obj builds an object Value from a const generic array of pairs, and num and text build Value numbers and strings.

## Lexical paths and symlink resolution
Lines: 72-176
root_of finds the root a path starts at: the slash, or a drive root such as C:\ on Windows, and refuses UNC, device and drive relative prefixes because no grant names them. lexical removes dot and dot dot components without touching the disk and returns None when a path climbs above its root, using a PathBuf as a stack. too_many_links gives an ELOOP error on unix and a generic error elsewhere.

resolve walks a path component by component using a VecDeque as a work queue. For each part it reads symlink_metadata, and if the part is a symlink that should be followed it increments a counter, errors after MAX_LINKS, reads the link, and pushes the link's components back onto the front of the queue, switching root when the target is absolute. A not found part is allowed, so a path that does not exist yet can still be resolved for creation. This is why granting a directory cannot be escaped through a link: the real resolved path is checked against the grant too. kind_of names a file type as symlink, dir, file or other.

```mermaid
flowchart LR
A[raw path] --> B[absolute]
B --> C[lexical]
C --> D[allow norm]
D --> E[resolve]
E --> F[allow real]
```

## Stat values and error mapping
Lines: 178-265
stat_value has two cfg versions. On unix it returns an object with kind, size, mode, uid, gid and the three times as millisecond numbers from MetadataExt. On Windows it reports read only as mode 0o444 or 0o666, zero owner ids and a change time through the windows submodule, with filetime_millis converting 100 nanosecond ticks since 1601 into Unix milliseconds. Located holds a normalised path and its resolved real path, and Flags holds the open options.

io_os_error maps a std io error to an OsErrorKind with a match: not found, exists, denied, timeout, a group of invalid kinds, and a fallback that checks platform error codes through invalid_os_code, which has its own unix and Windows versions. The message begins with the op name and path.

## Reads and completions
Lines: 267-349
finish_read is the blocking half of os/read: it reads from a pipe end when there is one, and maps a ConnectionAborted error to a Closed error saying the fd closed during the read, which is how closing a descriptor interrupts a blocked read. The reply object holds data and eof. read_later gets the read source now, so the file bytes are taken immediately, and runs the pipe read on a worker through Completions::run_later.

OpenedFile owns an allocated descriptor id and a handle to the table. Its Drop impl removes the id from the table if release was never called, which is the RAII idea: an open that is dropped before its completion is delivered does not leak a descriptor. release takes self by value, so the descriptor cannot be released twice. FsCompletion is an enum of the two kinds of outcome, an answer and an open. later clones the tables and grants into a move closure, runs open specially, and delivers through a function that releases the OpenedFile on success.

## The Cx context and the grant checks
Lines: 351-502
Cx borrows the op, grants, anchors and fs table with a lifetime parameter and holds a copy of the working directory. Methods err, io and fd_io build errors. absolute turns a raw path into an absolute one: an anchored form such as a home or program relative path is expanded by the anchors, an absolute path is kept, and a bare relative path needs the working directory set with os/chdir.

locate is the central safety routine. It rejects an empty path, makes the path absolute, normalises it lexically, checks the grant for the normalised path, resolves symlinks, and checks the grant again for the real path when it differs. require re-checks a located path for another mode. write_target locates for write and also requires the create mode when the file is missing. with_fd and with_file run a closure on a descriptor entry, returning Closed when the id is unknown and Invalid when a pipe is used where a file is needed; the closure parameter bound is impl FnOnce. mode_arg reads an optional permission mode and refuses values above 0o7777.

## Dispatching an operation
Lines: 504-591
run is a large match on the OsOp. It forwards most operations to methods defined in the child modules (read_file, write_file, open, copy, rename, remove, mkdir, list_dir, glob, mktemp and so on). Simple ones are written inline: fsync, readlink, realpath, cwd, chdir, stat and lstat (one arm for both, with the follow flag), exists and chmod. WatchFiles answers Unsupported with the message streaming host not implemented. Any other op is an error, not a file operation. Because match on an enum must be exhaustive, the final wildcard arm is what makes this safe when new ops are added elsewhere.

## Platform helpers and child modules
Lines: 593-713
set_mode, open_mode and created_mode have cfg versions: on Unix modes apply through the open call, and on Windows a mode becomes the read only attribute once the file exists. system_time converts milliseconds to a SystemTime with checked_add or checked_sub. c_path builds a CString and refuses a NUL byte. pipe_read has a unix version that waits with libc::poll in 50 millisecond slices, checking the cancelled flag each time and treating an interrupted call as a retry, inside a SAFETY commented unsafe block, and a Windows version that peeks for available bytes in the same bounded way. The file ends by declaring the child modules files, paths, dirs, metadata and the Windows module.

The rest of the crate reaches this file through fs::answer, later and read_later in the parent module, which the os answerer calls when it routes the fs family. The child modules add methods to Cx, so this file's context and checks are shared by every fs operation.
