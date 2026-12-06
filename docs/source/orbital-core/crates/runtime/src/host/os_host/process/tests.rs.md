## What this file is for
Lines: 1-132
This is the unit test file for the process family, declared at the bottom of process.rs, so it is a child module. It pulls in the parent's private items with use super::*, reaches two levels up with super::super for the completion sink trait, answer_os and OsHandles, and so tests private functions such as may_signal and read_once directly. That works because privacy in Rust follows the module tree, and a child can see its ancestors' private items.

The helpers shape every test. s and list build string and list values. grants gives an OsGrants that allows only /bin/sh, with the rest from Default. call builds an OsHost with a no-op event closure and calls the family answer. field and int unpack values and panic on a wrong shape. sh builds the argument list for running a shell script. read_all looks up an fd in the table, matches on the FdEntry variant and reads to the end. spawn_out spawns with stdout piped.

The first tests cover the basics. Piped stdout lands in the fd table and the exit code is zero. On unix a detached child leads its own session, checked with getsid, while an attached one stays in ours. A low priority child runs ten nice steps below the test process, with normal and unset as controls. Edge tests show priority accepts only normal or low, and a detached child takes no pipe and needs a boolean.

## Exit, signals and grants
Lines: 134-264
The exit code test shows wait reaps once and a second wait is closed. The kill test sends TERM to a sleeping child and checks the wait reports signal 15 with no code, then compares the type of the signal field with the shape declared by the emit contract for os/wait. A signal outside the closed set is invalid, including a lowercase name and numbers. The next test checks the table is the single source: the declared signal names number nine, every one maps to a libc signal and passes signal_number, os/watch-signal declares the same set, and an unknown name's error lists them all.

Grant tests show a command outside the grant is denied and creates no child, and a granted but missing command is not found. Two tests show shell metacharacters and command substitution in arguments are passed literally, because the command is run directly without a shell, which is why there is no injection. The environment test shows the child environment is cleared to only the given variables.

```mermaid
flowchart LR
A[spawn args] --> B[grant check]
B --> C[env cleared]
C --> D[child process]
D --> E[wait result]
```

## Environment, stdio and tty
Lines: 266-540
A null env entry passes the host value only when granted. Unknown pids are closed, and the program's own pid without self-signal is denied, with a message citing EXEC-CONC-6. getenv needs a grant and answers no key when unset. environ lists only granted names. The setenv overlay reaches spawn but never changes the real process environment, which the test verifies with std::env::var.

A stdin pipe feeds the child: the test writes through the stored ChildStdin and then removes the fd, which closes the pipe so the child sees end of input. Inheriting a stream or a cwd each needs a grant, and an inherited stream gives the program no handle, answered as null, while a piped stream beside it does. Stdout and stderr writes need stdio grants, isatty and tty size cover only fds 0 to 2, and current exe answers an absolute existing path with no grant. The pid test checks pids and that watch operations are unsupported. The last in this group shows close_all kills and reaps running children.

## Keyed waits
Lines: 542-726
The Recorder struct implements OsCompletionSink and sends a tuple through an mpsc channel. with_sink installs it and routed builds a CallSite with success and failure routes. ask_wait goes through answer_os, so the test exercises the deferral logic in mod.rs. A keyed wait with a route returns ServiceDeferred in under half a second and later completes with signal 15 exactly once.

Controls follow. An unkeyed wait still blocks until the child exits. A keyed wait with no sink, or with no site, is answered in place. A deferred wait of an unknown pid fails in place, and a reused key is invalid. Cancelling the key before the child ends drops the completion and leaves the child unreaped, so a later wait still returns the signal.

## Streaming stdin
Lines: 728-944
Feed implements Read over an mpsc receiver, so a test controls exactly what the reader returns and when it ends. Replier is a sink that records routed events and, for a CHUNK event, sleeps and then records a REPLY, simulating a dispatch that writes a reply before returning. This is how the tests prove ordering: the next chunk is not delivered until the reply for the current one was produced. fed_stream, next and stdin_site build the fixtures.

The tests show a stdin read without an onMessage route completes one read while one with the route streams chunks and then an eof event, chunks arrive as separate events before eof, replies are ordered before the next chunk, cancelling the key stops the stream and frees the key, an empty feed gives eof only, a second stream on an open key is refused, and the unkeyed read_once returns at most count bytes and then the next chunk, with an empty read marking eof.

```mermaid
sequenceDiagram
participant F as feed
participant S as stdin thread
participant K as sink
F->>S: bytes
S->>K: CHUNK message
K->>K: REPLY written
S->>K: EOF on close
```

## Signal permissions
Lines: 946-1005
The last tests call may_signal directly with a table of cases. The program's own pid needs the self-signal grant. A spawned child needs nothing, and a stranger is refused even with self-signal. Another process of the same user needs process-signal. A process of another user, pids 1, 0, -1 and -7, and the program itself are never reached by that grant, and a missing process is closed. A unix test spawns a real sleep outside the host, checks that a kill is refused without the grant and the process keeps running, then signals it under the grant. The rest of the crate does not use this file; it only runs under cargo test.
