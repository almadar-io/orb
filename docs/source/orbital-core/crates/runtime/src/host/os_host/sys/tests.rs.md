## What this file is for
Lines: 1-62
This is the test module of the sys family, a child of sys.rs, so use super::* brings in the parent's private items: posix, procfs, run_tool, run_chain, first_percent, procargs2 and the filetime helpers. It also imports the grant types. The first test is cfg unix and checks parse_proc_loadavg keeps three readings and rejects a missing or incomplete line.

The helpers: s builds a string value, all_sys builds an OsGrants with every sys kind except the two signal kinds, safe_desktop grants the harmless desktop kinds and leaves out power, ask builds a host from the grants and calls the family answer, and field reads one field of an object.

## Shapes and the conformance check
Lines: 64-109
Shape is an enum describing the closed output shape of an operation: Num, Str, Bool, NumOrNull, StrOrNull, StrList, and three recursive forms, List, Map and Obj, each holding a static slice of name and Shape pairs. Because the variants hold references with a static lifetime, whole shape trees can be written as consts, as COUNTERS is. conforms matches the pair of shape and value in one match. A closed closure checks that an object has exactly the declared number of fields and that every declared field is present and conforms. This makes the test strict in both directions: an extra field fails, as does a missing one. Numbers must be finite.

```mermaid
flowchart LR
A[Shape tree] --> B[conforms]
C[Value answer] --> B
B --> D[pass or fail]
```

## Grants and argument checks
Lines: 111-238
The first big test loops over every sysinfo operation with its SysKind. With no grants the result must be denied. With a wrong kind it must still be denied, which proves the grant is checked by kind and not just as any grant. With the right kind the answer must not be denied, though it may be unsupported on a given host. The desktop test checks every desktop operation is denied without its grant and that power operations need their own, separate grant even when the safe desktop grants are given.

Argument validation runs before any tool: a non-number or out-of-range brightness, a negative or NaN volume, a string where a boolean is needed, a number for speech, a bad urgency and a missing body are each invalid. A test runs /bin/echo through run_tool with a dangerous looking argument list and checks the output is the arguments joined, so semicolons, substitution and backticks are never interpreted. A missing tool is unsupported and the message names the tool. watch-cron is unsupported with the stream message.

## Clock, identity and the closed shapes
Lines: 248-476
The clock test calls the monotonic clock fifty times and requires the value never to decrease. The identity test, unix only, compares uid, gid and the user name with libc directly, looks up the group name through getgrgid and checks group-of returns the same gid and a members array. An unknown group is not found, and a name with an embedded NUL is invalid.

every_sysinfo_op_returns_its_closed_shape_or_unsupported is the main conformance test. A vector of tuples holds an op, its arguments and the expected Shape. For each, the result must either conform or be an unsupported error, which lets the same test run on Linux, macOS and other hosts. A second vector covers operations that answer one list under one key, and battery status has its own check. The portable readings test, on unix, asserts that several operations succeed and that values are sane: cpu between 0 and 100, memory used not above total, disk numbers positive, a missing directory not found and a NUL path invalid.

## Parser fixtures
Lines: 531-738
The procfs tests feed fixture text to the pure parsers, which run on any host. cpu_percent is checked on a sample line that gives 20 percent, plus zero, malformed and empty input. meminfo covers the modern kernel and the older estimate and a missing total. Mounts skip virtual file systems and decode an escaped space. The longest-prefix test shows that /datafoo falls back to the root and /database is not covered by /data. The diskstats, net_dev and route test checks partitions and loopback are skipped, bytes are multiplied by 512, and the gateway bytes are read in little endian order into 192.168.0.1.

first_percent is checked against pactl and amixer lines. The process list tests, for unix and windows, find this very process in the list once with a parent, memory, cpu time, a start time before now, arguments, its own flag and an absolute command, and check every pid is distinct. More tests cover a stat line whose name contains spaces and parentheses, cmdline splitting including an empty argument, the boot time, the macOS procargs buffer layout and a unix test that process 1 appears with user 0 whoever asks.

## Windows time
Lines: 740-746
The last test checks the two file-time helpers with known values: a tick count for the epoch gives zero, a known date gives its Unix seconds, and a span of 25 million ticks is 2.5 seconds. Those helpers are compiled everywhere so the conversion can be tested without Windows. Nothing else in the crate uses this file.
