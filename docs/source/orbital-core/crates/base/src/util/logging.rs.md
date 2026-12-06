## What this file is for
Lines: 1-77
This file is the Rust mirror of the TypeScript @almadar/logger: structured, namespaced logging and span timing on top of the tracing crate. The header documents the contract. Namespaces are colon-delimited and hierarchical, and in Rust they are the tracing event target. Levels are the usual five. The ALMADAR_DEBUG variable is an allowlist of namespace patterns, exact, prefix wildcard or star, and warnings and errors always fire. LOG_LEVEL sets the global floor, ALMADAR_LOG_LEVELS gives a namespace its own floor, ALMADAR_LOG_FORMAT=json writes one structured entry per line, and ALMADAR_LOG_DIR also keeps JSON lines per level per day. Timing is done with spans.

The always-available part is small. The public module ns holds namespace constants such as RUNTIME_KERNEL and PROGRAM. OUTCOME is the span field name, and record_outcome is generic over T and E, taking a reference to a Result and recording ok or failed into a tracing span without caring about the types.

Everything else sits in a private module named hosted, gated by cfg(feature = "std") and re-exported with pub use hosted::*, because the subscriber machinery needs the standard library and is absent on bare metal. The imports at the top bring in tracing, tracing_subscriber layers, and a Mutex from crate::sync.

```mermaid
flowchart LR
A[ns constants] --> B[LogConfig]
B --> C[NamespaceFilter]
C --> D[event_layer]
D --> E[init]
```

## Patterns and the LogConfig
Lines: 78-293
Pattern is an enum with All, Prefix(String) and Exact(String). parse trims the text and chooses a variant by looking at a trailing star. matches tests a target name, spelling writes the pattern back, and specificity gives a number so an exact pattern beats any wildcard and a longer prefix beats a shorter one. parse_level lowercases and matches the five level names.

LogConfig holds the global floor, the allowlist, the per-namespace levels and a list of skipped entries to report. Its Default impl uses the warn floor. parse takes three optional strings; a bad value does not fail, it is pushed to skipped as a message, which is a forgiving approach for configuration read from the environment. The levels string is split on commas and each entry on the last equals sign, using and_then with the question mark operator inside a closure on Options. from_env reads the variables. env does the reverse, producing the four variable pairs that reproduce the config in a child process, and a test checks it round trips.

namespace_level picks the level for a namespace: the matching per-namespace entry with the greatest specificity found with max_by_key, else trace if allowlisted, else the floor. enabled uses the tracing ordering where a more verbose level is greater, and lets warn and error through regardless of the allowlist. NamespaceFilter applies a LogConfig as a per-layer filter by implementing the tracing_subscriber Filter trait.

## Formats, layers, tags and daily files
Lines: 294-499
LogFormat is an enum of Console and Json, read from ALMADAR_LOG_FORMAT. ConsoleOptions holds flags for color, uptime stamps and span prefixes. stderr_supports_color checks that stderr is a terminal and NO_COLOR is unset.

event_layer returns Box<dyn Layer<S> + Send + Sync>, a boxed trait object so the two formats can share one return type. Its where clause uses higher-ranked trait bounds, for<'a> LookupSpan<'a> and for<'w> MakeWriter<'w>, meaning the bound holds for any lifetime. For console format it builds a compact fmt layer, optionally with an uptime timer, filtered by the NamespaceFilter. For JSON it uses the local JsonLines layer.

A thread_local stack called LOG_TAGS and the guard LogTagsGuard let a thread add tags to every JSON line it writes. log_tags pushes, the Drop impl pops, and a PhantomData of a raw pointer makes the guard not Send so it cannot leave its thread. tagged merges the tags into a line's data without overriding the line's own fields.

DailyLevelFiles keeps open files per level and UTC day in a shared mutex-guarded HashMap. Its writer, DailyLevelLine, implements std::io::Write and creates the folder and file on first use, appending. MakeWriter lets the subscriber ask for a writer per event level. file_layer and file_layer_from_env build the file layer, the latter only when ALMADAR_LOG_DIR is set.

## Initialization, severity and JSON lines
Lines: 500-694
report_skipped logs a warning for each ignored environment entry. init uses a static Once so it is idempotent. It builds the stderr event layer, optionally the file layer, composes them on the registry, and reports skipped entries only if try_init succeeded, meaning no other subscriber was installed. Stdout is never used, because it is the data channel for JSON output.

LogSeverity maps tracing levels to Cloud Logging names, with serde renames, and trace becomes DEBUG. StructuredLogEntry is the serialized line: severity, time, namespace, message and optional data. JsonFields implements the tracing Visit trait, a visitor with one method per value type, collecting fields into a JSON map and keeping the message separate.

JsonLines is the layer that writes one entry per line. It implements Layer with callbacks. on_new_span stores a SpanStart with the start time and fields in the span's extensions, on_record merges later fields, on_event writes an entry, and on_close writes a PROFILE entry with elapsedMs. Spans use their extensions, a typed map stored on each span, to carry state between callbacks.

```mermaid
sequenceDiagram
participant T as tracing
participant J as JsonLines
participant W as writer
T->>J: on_new_span
T->>J: on_event
J->>W: json line
T->>J: on_close
J->>W: PROFILE line
```

## Timings and the timing tree
Lines: 695-900
SpanRecord describes a closed span with its name, target, path from the root, start offset, elapsed time, a small thread number and fields. Timings holds an Arc of a mutex-guarded state with the origin instant and a list of closed spans. It is Clone, so a handle can be kept while its layer is installed. The layer method returns an impl Layer filtered to spans only, so events cost it nothing.

TimingsLayer records the path of each span by copying its parent's path and adding its name, assigns a thread number from a static counter held in a thread local, and on close pushes a SpanRecord. chrome_trace turns the records into the Chrome trace JSON format with a complete X event per span in microseconds.

TimingTree merges closed spans by path. TimingNode counts calls, sums total time, remembers the first start and holds children. self_time subtracts the children's totals with saturating_sub, so parallel children never give a negative result. insert_record descends a path with split_first, creating nodes as needed, and sort_nodes orders children by first start.

## Rendering the tree
Lines: 901-964
TimingTree::of builds the tree from records. is_empty is a convenience. format_duration chooses a scale: two decimals of milliseconds under ten, one decimal under a second, otherwise seconds.

The Display impl for TimingTree walks the tree with a nested function walk that takes lifetime 'a so the collected rows can hold references into the tree. It chooses branch drawing characters with a match on a tuple of top and last flags, collects labels and nodes, finds the widest label by counting characters, and writes a header and each row with writeln! into a String, using width and pad format arguments. A table such as this appears in command output when timing is requested.

## Tests for configuration and trees
Lines: 965-1100
The first tests pin the filtering rules. The default config fires warn and error only. An allowlisted namespace fires every level while others keep the floor. A raised floor reaches every namespace without an allowlist and only allowlisted ones with it. A quiet floor still fires errors. An exact namespace level beats every prefix, and the longest prefix wins. Malformed environment entries are skipped and reported. A config written to environment variables parses back to the same behavior, and an empty config writes empty lists that read as none.

The tree tests use a helper that builds SpanRecords by hand, and show that repeated paths merge, children order by first start, self time is never negative, the rendered tree draws branch characters, and durations print at the right scale.

## Tests for output and how the crate uses this file
Lines: 1101-1236
The remaining tests exercise real tracing subscribers. One installs a Timings layer on a registry with with_default and checks that recorded spans carry their path, fields and an outcome recorded as failed, and that the Chrome trace has the expected events. Another defines a Buffer writer and checks that JSON lines follow the structured entry shape, including a PROFILE line from a closed span, and that a debug line below the floor is dropped.

A further test uses a temp directory to check one file per level per day, with nothing written below the floor, and the last checks that log tags appear on lines written under the guard, that a line's own field wins, and that lines outside carry none.

The binaries in the workspace call init at startup, other crates use the ns constants as tracing targets, and the CLI uses Timings for its timing tree and Chrome trace output. Those callers are defined outside this file.
