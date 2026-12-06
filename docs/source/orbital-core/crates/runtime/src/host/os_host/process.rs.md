## What this file is for
Lines: 1-126
This file is the process family of the native OS host: spawn, wait, kill, pids, environment, stdio and tty size. It is one of the family modules that mod.rs routes to, and like the net module it exposes one answer function that returns an Option.

ProcTable holds the children this program spawned, keyed by pid, in an Arc Mutex HashMap of std::process::Child, and an environment overlay where a None value means the variable is unset. It derives Default. Its clear method kills and waits for every child, then empties both maps, which is what the host's close_all calls at teardown. The Arc around the children map lets a background waiter share it.

Several small helpers follow: err and invalid build OsError values with the op name prefixed, io_error maps three io kinds and falls back to Io, object builds a Value object from a vector of pairs, and number turns an i64 into a Number value. valid_env_name rejects empty names and those with an equals sign or a NUL. lookup_env checks the overlay first and then std::env::var, mapping a non-unicode value to an io error through Error::other.

Mode is a Copy enum with Inherit, Pipe and Null. stdio_mode reads an option by key. A missing or null value is Null, an unknown string is invalid and a non-string is invalid. Choosing Inherit needs a stdio grant for that stream. as_stdio converts a Mode to the std Stdio value with a match.

```mermaid
flowchart LR
A[ProcTable] --> B[children map]
A --> C[env overlay]
D[stdio_mode] --> E[as_stdio]
```

## Platform specific spawn options
Lines: 128-182
detach is compiled on unix only. It uses the CommandExt trait to call pre_exec with a closure that calls setsid, so the child leads a new session and survives this process and a terminal interrupt. pre_exec is unsafe because the closure runs between fork and exec, where only async-signal-safe calls are allowed, and the SAFETY comment says setsid qualifies. On windows a constant holds the creation flags for a detached process.

Priority is a two-variant enum. set_priority on unix reads this process's niceness with getpriority, adds ten, and sets that in the child through another pre_exec closure with move capture. A Normal priority returns early. The windows version combines creation flags for detaching and the below-normal class. These cfg pairs mean each platform compiles only its own version of the function, so call sites carry matching cfg blocks.

## The spawn function
Lines: 184-336
spawn validates its arguments in order. It reads the command string, then a list of strings, using collect into a Result, which turns the first inner error into the outer one. It reads an optional options object and rejects any key outside a fixed list. It then checks the exec grant for the command, resolves an optional cwd through the anchors and checks fs read permission, reads the three stdio modes, and reads the detached and priority options. A detached child with a piped stream is refused.

The environment is built from the overlay's set values, then the env option. A string value needs a grant when spawn_env says so, and the name PATH is covered by the test later in the file. A null value inherits the variable, which needs its own grant, and the value is looked up or removed. Anything else is invalid.

The Command builder clears the environment, applies the vars, sets stdio and an optional cwd, applies platform options and spawns. The pid becomes an i64. Each piped stream is taken from the child with take, and stored in the fs table's fds slab as an FdEntry variant, so the program reads and writes them with ordinary fd operations. Ownership moves: the child is then inserted in the table by pid. The answer lists pid and the stream handles.

## Wait and reap
Lines: 338-445
await_exit on unix loops on waitid with the WEXITED and WNOWAIT flags, so it blocks until the child ends without reaping it, retrying on interrupts. On other platforms it does nothing and the later wait does the blocking. wait checks the pid is a spawned child, waits, then reap removes the child from the table, calls Child::wait and builds an object with an optional code and, on unix, an optional signal through ExitStatusExt. Both fields are optional because a process ends in exactly one of the two ways.

wait_later is the keyed version. It begins a lease on the key, spawns a thread named for the pid that awaits exit, claims the current lease, reaps, and delivers the outcome to the completion sink. If the key was cancelled first, claim_current fails and the child is left unreaped for a later wait. If the thread cannot start, the lease is cancelled. The closure moves clones of the Arcs, which is the standard way to hand shared state to a thread.

## Signals and kill
Lines: 447-568
table_signal_names reads the allowed signal names from the operator table's declaration of os/kill, so the host does not hold its own list. It is a case of the language data living in the registry. libc_signal maps each name to a libc constant, and signal_number checks the value against the table first and then the libc map.

may_signal states who may be signalled. A spawned child always may. The program's own pid needs the self-signal grant. Another process needs the process-signal grant, may not be below LOWEST_SIGNALLED_PID, must exist and must belong to the same user, which the sys module's process_is_own answers. The doc comment records the owner rulings behind the rules. kill combines these on unix with an unsafe libc kill call, and on windows allows only TERM and KILL through sys::terminate. Other platforms answer unsupported.

## Environment and stdio
Lines: 570-708
getenv checks the env grant, looks the variable up and answers an object with a value key only when it is set. The comment explains that the operator table declares an optional field, so an unset variable has no key rather than a null one. setenv serves both Setenv and Unsetenv through a boolean, checks the grant, the name and any NUL, and writes the overlay entry. environ gathers granted names from the process and the overlay into a BTreeSet, adding set names and removing unset ones.

write_stdio checks the grant, locks stdout or stderr, writes all bytes and flushes, answering the byte count. std_fd accepts only fds 0, 1 and 2 and checks the stdio grant. is_tty uses isatty on unix, and tty_size uses an unsafe ioctl with TIOCGWINSZ into a zeroed winsize, answering rows and columns, or an error when the fd is not a terminal.

## Stdin reading
Lines: 710-829
stdin_count reads the optional per-chunk count, defaulting to STDIN_CHUNK, checks the stdio in grant, and refuses an interactive terminal because a bounded read would block forever. read_once reads once into a buffer capped at STDIN_CAP, retrying interrupts, and answers data and eof. stdin_read serves it in place.

stdin_later is the keyed form. route_stdin is generic over R with the bounds Read, Send and a static lifetime: the reader must be movable to another thread and own its data. If the call site has no onMessage route, the read runs once through run_later. With such a route, stream_stdin takes a lease and starts a thread that reads chunk after chunk, sending each as a message until eof, an error or a lost lease ends it.

```mermaid
sequenceDiagram
participant P as program
participant R as route_stdin
participant T as stdin thread
participant C as completions
P->>R: keyed stdin-read
R->>T: spawn if onMessage
T->>C: message per chunk
T->>C: eof delivered
```

## Current exe and the answer table
Lines: 831-891
current_exe answers the path of the running binary, refusing a non-UTF-8 path. The answer function is a match on the OsOp: Spawn, Wait, Kill, Pid, Ppid with unsafe getppid on unix, CurrentExe, the env operations, stdio writes, Isatty, TtySize and StdinRead. The three watch operations answer unsupported. Everything else returns None so the dispatcher can try another family. The tests live in process/tests.rs, and the mod.rs dispatcher and the keyed deferral code call spawn, wait_later and stdin_later from here.
