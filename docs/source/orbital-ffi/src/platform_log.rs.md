## What this file is for
Lines: 1-26
This module routes tracing events from the kernel and from orbital-canvas to the platform log: logcat on Android and the unified log on Apple systems. It is installed once, on the host's first call, and a host that installed its own subscriber keeps it. It sits in the orbital-ffi crate, and kernel_c_api calls install at init.

ENTRY_BYTES is a constant chosen by cfg: 4000 on Android and 900 elsewhere. It is the longest chunk one log entry keeps whole. install uses a function-local static of type Once, a primitive that runs a closure exactly once even from several threads, through call_once. Inside it builds a tracing_subscriber fmt subscriber with level INFO, no ANSI color, no time stamp and PlatformLog as the writer, and calls try_init. The result is ignored with let underscore, because try_init fails harmlessly when a global subscriber already exists.

## Levels and chunking
Lines: 28-52
rank maps a tracing Level to a number. Error is 3, warn 2, info 1 and everything else 0. The platform writers add their own offsets. The match dereferences the level reference because Level is Copy.

chunks splits a line into pieces of at most max bytes. It loops while the rest is longer than max. A cut position starts at max and moves left until is_char_boundary says it sits on a UTF-8 character boundary, because slicing a str inside a multi-byte character would panic. Each piece is a borrowed slice of the original, so the function returns a Vec of str references with no copying. The doc comment says lines are split, never cut, so no byte is lost.

```mermaid
flowchart LR
A[Long line] --> B[chunks]
B --> C[Piece 1]
B --> D[Piece 2]
C --> E[write_entry]
D --> E
```

## The platform writers
Lines: 54-87
write_entry has three versions selected by cfg. On Android it declares the foreign function __android_log_write from the log library inside the function body, and calls it with a priority of rank plus 3, which maps to the Android DEBUG, INFO, WARN and ERROR codes, a tag Orbital written as a C string literal, and the text. On Apple targets it calls orbital_ffi_os_log, a function defined in the C file that build.rs compiles. On any other target it prints to standard error. Exactly one of the three definitions exists in a given build, which is how cfg replaces a trait object or a runtime check with a compile-time choice.

emit trims trailing newlines, splits the line with chunks, replaces any nul characters with the replacement character because a CString cannot hold nul, builds the CString, and calls write_entry for each piece.

## The writer type
Lines: 89-129
PlatformLog is a unit struct that implements the MakeWriter trait from tracing_subscriber. MakeWriter creates a fresh writer for each event. Its associated type Writer is EventLine, a struct holding a rank and a byte buffer. EventLine implements std::io::Write by appending bytes to the buffer, and its Drop implementation emits the buffered text to the platform log when the formatter drops it. Writing at drop time means the whole event goes out as one logical entry.

make_writer gives rank 1 for events with no metadata, and make_writer_for reads the level from the event's metadata to set the rank. The trait carries a lifetime parameter tick a, which ties the returned writer to the borrow of the maker.

## Tests and how the crate uses the file
Lines: 131-155
The first test builds a line with a multi-byte letter and checks it splits on the character boundary with all bytes kept and no piece longer than the limit. The second checks that a short line and an empty line each make one entry and that level ranks order error above warn above info, with debug equal to trace.

The crate calls install from orbital_kernel_init and orbital_language_install in kernel_c_api, so the first call from the host sets up logging. The Apple C function is defined in native/apple_log.c, outside this file.

```mermaid
sequenceDiagram
participant T as tracing event
participant M as PlatformLog
participant E as EventLine
participant L as Platform log
T->>M: make_writer_for
M-->>E: new EventLine
T->>E: write formatted bytes
E->>L: emit on drop
```
