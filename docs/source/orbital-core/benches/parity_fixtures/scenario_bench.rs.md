## What this file is for
Lines: 1-38
This is the shared harness of the embedded-kernel benchmark. The header says it is the row-independent half: it reads the parity fixtures from the folder named by ALMADAR_PARITY_FIXTURES and mirrors the TypeScript bench tool's scenario code, so the JSON a row writes merges into the same report. The trace shape per step is trait, event, states, effects and emits, and workload keys look like the fixture name, a hash sign and an index. A row supplies a Driver. The file is the same in orbital-core and in orbital-ffi, because each crate must build from a standalone clone and neither may reach into the other's folder.

It is loaded as a module by each benchmark binary. Three public constants set the defaults: five warm-up runs, fifty measured runs and ten thousand memory events. A private constant holds the clock marker text. Step, Scenario and Fixture are plain structs. Step has a trait name, an event and an optional JSON payload. Scenario has an optional name, an orbital name and a list of steps. Fixture adds the schema as JSON and a list of clock fields. Option marks values that may be absent.

## Reading fixtures
Lines: 39-114
string_field reads a key from a JSON value as a string. Indexing a serde_json value by key returns null for a missing key rather than failing, and as_str returns an Option, so ok_or_else turns the miss into a Result with a message that names the place. The where_ name has a trailing underscore because where is a keyword.

to_step, to_scenario and load_fixtures build the structs from JSON. Each returns Result of the value or a String, and the question mark operator hands the first error back to the caller. to_scenario accepts either a steps array or a single step written inline, using a match on an Option, and uses enumerate so error messages carry the index.

load_fixtures lists a directory with read_dir, keeps the paths ending in json, sorts them and converts each file. filter_map with Result::ok drops directory entries that failed to read. The inner closure uses the question mark inside a closure that returns a Result, and collecting at the end into Result of Vec stops at the first bad fixture. scenario_key builds the workload key with format!.

```mermaid
flowchart LR
A[load fixtures] --> B[to scenario]
B --> C[to step]
A --> D[string field]
```

## Driver, Session and the trace compare
Lines: 115-277
Session and Driver are the two traits a row implements. Session has one method, dispatch, that takes a Step and returns a JSON trace entry. Driver has an associated type Open with the bound Session, and open returns that type. The bound means every driver names a concrete session type, and generic code can call dispatch on it without dynamic dispatch. run_scenario is generic over D with the bound Driver, opens a session and collects the steps into a JSON object.

TraceDifference is a struct deriving Debug and PartialEq that records the first step, field, expected value and actual value that differ. canonical rewrites a JSON value so objects have sorted keys, using a BTreeMap, and whole floats become integers, so JavaScript and Rust numbers compare equal. is_iso_instant checks a text by hand against the year-month-day-time pattern with optional fraction and a final Z, using byte slices and a closure named digits.

mask_at replaces clock readings at a path with a marker. A let else on split_first handles the end of the path, and a match on a pair of the head and the value handles a star for arrays or a key for objects. with_clock_fields applies it to the emits, and compare_traces checks the steps in order, field by field, using zip and an early return of Some. It returns None when the traces match, and uses bool then to report a length mismatch last.

```mermaid
classDiagram
Driver --> Session : Open
Driver --> Fixture : open
Session --> Step : dispatch
```

## Statistics and one run
Lines: 278-398
reference_traces reads a bench result file from the TypeScript tool and builds a HashMap from workload key to recorded trace, skipping workloads with a null trace. percentile takes a sorted slice and a percent, computes a rank with ceil and clamps it so an empty edge cannot index out of range. median clones and sorts with total_cmp, which gives floats a total order. latency_stats pools the samples from every run and writes the percentiles, minimum, maximum and the spread of run medians into a JSON object, using fold over iterators with the infinity constants.

ms_since turns an Instant into milliseconds. RunOutcome holds the trace, the mount time and the per-step latencies. run_once opens a session, times the open as mount, then times each dispatch separately and collects the traces. Instant is a monotonic clock, so measuring a difference cannot go backwards.

MemorySampler is a type alias for a trait object, dyn Fn returning a pair of u64, and sample turns it into JSON. measure_memory opens a session, samples after mount, then dispatches the requested number of events cycling through the steps with the remainder operator, using try_for_each so the first error stops the loop. BenchOptions is a struct with a lifetime parameter and a generic driver D. Its fields borrow the driver, the labels, the references and the sampler, so the options need no copies.

## Running one workload
Lines: 399-526
failure builds a JSON result for a workload that did not time, with a status, the trace and optional parity or error fields. bench_workload does the main job for one scenario. It builds a base JSON map with the key, fixture and scenario name, looks up the reference trace for the key, and returns an error result if references were given but this key is missing.

Inside it, a closure named gate compares a trace to the reference and returns an Option of difference. A second closure, run, returns Result of Json or Json, so both outcomes are JSON, the Err side holding a failure row. This lets the question mark operator exit with a ready-made failure. The run closure opens a cold session and times init and the first dispatch, gets the first trace, and checks parity on it. A nested closure named checked wraps run_once with the same parity check. It then runs the warm-up passes, the measured passes, and measures memory. On success it inserts a timed status with the trace and a timing block of latency stats, steps per second, median mount and cold-start numbers.

The last line, unwrap_or_else with an identity closure, turns either side of the Result into the returned JSON. A parity failure therefore is recorded in the report rather than stopping the whole bench.

```mermaid
stateDiagram-v2
[*] --> Opened
Opened --> Checked : first trace
Checked --> Warmed : warmups
Warmed --> Measured : measured runs
Measured --> Timed : memory
Checked --> Failed : parity differs
```

## Whole bench and machine facts
Lines: 527-596
run_bench is the public entry. It goes through every fixture and scenario with flat_map and a move closure, which takes ownership of the loop's index and fixture reference so the inner iterator can use them. It calls bench_workload for each and returns a JSON object in the shape of the TypeScript tool's BenchResult, with the harness id, name, reference label, commits, environment, run counts and the workloads.

command_output runs a program and returns its trimmed standard output, or an empty string on any failure, using ok, filter and unwrap_or_default. rss_bytes calls ps with the process id and multiplies the kilobytes by 1024. cpu_model tries sysctl, which exists on macOS, then reads the proc cpuinfo file, which exists on Linux, then falls back to unknown. load_average reads the proc loadavg file or a sysctl fallback, strips braces and takes three numbers.

machine_environment gathers the compiler version, operating system and architecture constants, the CPU model, the CPU count from available_parallelism, the load average and a note from the environment. The node key carries the Rust toolchain, as its comment says, because a Rust row has no Node.

The three benchmark binaries use this file through a module declaration: the floor row, the R0 server row and the R0 client row. They call run_bench, load_fixtures, scenario_key and the machine helpers, and implement Driver and Session themselves.
