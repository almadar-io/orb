## What this file is for
Lines: 1-5
This file adds file and descriptor operations to the fs family: whole file reads and writes, open, read, write, seek and truncate. It is a child of ops, imports everything from its parent with use super::*, and holds one impl<'a> Cx<'a> block, so each function is a method on the same context struct that carries the op, the grants and the descriptor table. Every method returns Result<Value, OsError> so the os answerer can turn it into an answer or a typed error.

## Whole file reads and writes
Lines: 6-42
read_file locates the path for Read mode, opens the file and reads through take(MAX_BYTES + 1), an adapter from the Read trait that stops after a limit. Reading one byte more than the cap lets it detect an oversize file without reading it all, and it then tells the caller to use os/open and os/read. The result is an object with data as bytes.

write_file serves both write and append, chosen by the append flag. write_target does the grant checks, including the Create grant when the file is missing. The data comes from arg_bytes, which accepts bytes or base64 text. The code builds OpenOptions with write and create, then append or truncate, applies the optional mode, writes everything with write_all and calls created_mode. It answers the number of bytes written. The question mark after map_err propagates a typed OsError at each step.

## Flags and open
Lines: 44-111
parse_flags reads a flag string like the C library does: r, r+, w, w+, a, a+, optionally ending in x for exclusive. A tuple of five booleans comes out of a match on the base string, and an unknown string is an Invalid error naming the allowed forms. An exclusive flag without create is refused.

open decides the first grant mode from the flags (Write if it writes, else Read), locates the path, and also requires Read for read plus write. It decides whether the call will create the file, which is when the create flag is set and either exclusive or the file is missing, and requires the Create grant in that case. It builds OpenOptions, opens the resolved real path, inserts a FdEntry::File in the descriptor table, and returns an OpenedFile guard holding the id. The guard, defined in ops, removes the descriptor if it is dropped without release, so a failed completion does not leak a handle.

```mermaid
sequenceDiagram
Cx->>Cx: parse_flags
Cx->>Cx: locate and require
Cx->>fs: open real path
Cx->>FsTable: insert FdEntry
Cx->>OpenedFile: guard with fd
```

## Reading, writing and seeking descriptors
Lines: 113-187
read calls read_source and finish_read, which are split so the same code serves in place reads and reads under a completion route. read_source validates the count against MAX_BYTES, then runs a closure on the descriptor entry with with_fd. For a file it reads now, since a file read does not block. For a child pipe it hands back a PipeEnd for the blocking read, cloning an Arc. A stdin pipe is write only and is refused. The closure returns a Result of an Option, and the buffer is filled through a mutable borrow captured by the closure.

write mirrors that: a file is written in the closure, a child stdin returns a clone of the Arc so the actual write happens after the table lock is released. That is the reason the tables hand out clones: a blocking pipe call must never hold the table lock. The write then locks the pipe, writes and flushes.

seek reads an offset and a whence string and builds a SeekFrom: set needs a non negative offset, cur and end accept any. It answers the new position. The match uses u64::try_from to turn a negative number into an error.

## Truncate and how the crate uses the file
Lines: 189-209
truncate accepts either a numeric descriptor or a path. A numeric first argument selects the descriptor branch, using is_numeric on the Value and with_file, and otherwise the path is located for Write, opened for write and set_len is called. A negative size is refused. Cx::run in the ops module dispatches ReadFile, WriteFile, AppendFile, Open, Read, Write, Seek and Truncate to these methods.
