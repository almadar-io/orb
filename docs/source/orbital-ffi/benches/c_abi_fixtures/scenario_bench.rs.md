## What this file is for
Lines: 1-37
This is the row-independent half of the embedded-kernel benchmark. It loads the parity fixtures from the folder named by ALMADAR_PARITY_FIXTURES and mirrors a TypeScript bench tool's scenario code, so the JSON a row writes merges into the same report. It keeps the same trace shape per step, with trait, event, states, effects and emits, the same statistics and the same workload keys of the form fixture hash index. A row supplies a Driver. The header says the file is the same in the orbital-core benches and the orbital-ffi benches, because each crate must build from a standalone clone and cannot reach into the other's folder.

It defines constants, WARMUP_RUNS of 5, MEASURED_RUNS of 50 and MEMORY_EVENTS of 10,000, and then three plain structs: Step with a trait name, event and optional payload, Scenario with an optional name, an orbital name and steps, and Fixture with a name, a schema, clock field names and scenarios. Everything is plain data over serde_json values, aliased to Json.

## Loading fixtures
Lines: 39-114
string_field reads a string from a JSON object or returns an error naming the location and key. to_step builds a Step, to_scenario builds a Scenario, and when there is no steps array the scenario itself is read as a single step. The collect call with a turbofish naming Result of Vec turns an iterator of results into one result, stopping at the first error.

load_fixtures lists the folder, keeps files with a json extension, sorts them and parses each, collecting the scenarios and clock fields. scenario_key formats the fixture name, a hash and the index.

The file then defines two traits. Session has a dispatch method that returns the trace step for one Step. Driver has an associated type Open that must implement Session, and an open method that returns it. This is the seam where each benchmark row plugs in. run_scenario is generic over D with the bound Driver and runs all steps of a scenario in a fresh session.

```mermaid
classDiagram
Driver --> Session : Open
Driver --> Fixture : open
Session --> Step : dispatch
Fixture --> Scenario : scenarios
Scenario --> Step : steps
```

## Comparing traces
Lines: 143-251
TraceDifference records the step index, the field and both values. canonical normalizes a JSON value for comparison: arrays map recursively, objects are rebuilt through a BTreeMap so keys are sorted, and floating numbers that are whole and small enough become integers, so 1.0 equals 1 across hosts.

with_clock_fields replaces numeric payload fields named by the fixture's clock field list, in the form event dot field, with a marker string, since wall clock values differ between runs. compare_traces walks both step lists in parallel and checks trait, event, states and effects, then emits with the clock fields masked, and reports the first difference. At the end it reports a length difference using bool then, which builds an Option from a condition. reference_traces reads a bench result file and returns a HashMap of workload key to trace, filtering out null traces.

```mermaid
flowchart LR
A[Expected trace] --> C[canonical]
B[Actual trace] --> C
C --> D[Compare fields]
D --> E[TraceDifference]
```

## Timing and memory
Lines: 253-352
percentile uses the nearest-rank method on a sorted slice with ceil and clamp. median sorts with f64::total_cmp, which gives floats a total order, and calls percentile. latency_stats pools the samples of all runs, and reports p50, p99, min, max, the sample count, the median of the run medians and the spread of those medians, using fold with infinities as starting values.

ms_since converts an Instant into milliseconds. RunOutcome holds a trace, the mount time and per-step latencies. run_once opens a session, times the open as the mount time, times each dispatch and returns the outcome. MemorySampler is a type alias for a dyn Fn trait object returning heap and resident bytes. measure_memory opens a session, samples, then dispatches steps in a cycle for the given event count with try_for_each, and samples again if no step failed.

BenchOptions is a generic struct with a lifetime, holding the driver reference, labels, optional references, commit and environment JSON, run counts and the sampler.

## Benchmarking a workload
Lines: 354-494
failure builds the JSON for a workload that did not time cleanly, with a status, a trace, and optional parity failure and error fields. bench_workload does the work for one scenario. It builds a base object with key, fixture and scenario name, and looks up the reference trace, which must exist when references are in use. It defines a gate closure that compares a trace to the reference, and a run closure that returns Result of Json for success and Json for failure, so the question mark operator can carry a ready-made failure out.

Inside it measures cold start, opens a session, times the first dispatch, collects the first trace and checks it against the reference. Then it runs the warm-up runs and the measured runs through a checked helper, collects per-run latencies and mount times, measures memory and builds the timing object, with steps per second computed from total dispatch time. The final line unwraps either side of the result, since both are Json.

run_bench is generic over the driver, flat_maps all scenarios across fixtures with a move closure, calls bench_workload for each, and returns the whole report in the bench tool's result shape.

## Environment helpers
Lines: 496-550
command_output runs a program and returns its trimmed standard output, or an empty string if it fails. rss_bytes asks ps for the process's resident set size in kilobytes and multiplies by 1024. cpu_model tries sysctl for macOS and falls back to reading /proc/cpuinfo. load_average reads /proc/loadavg or sysctl and parses up to three numbers, trimming braces. machine_environment gathers the toolchain version under the key node, since the report format was written for Node, plus the OS, architecture, CPU model, CPU count, load and a note from the environment.

The main bench file in this folder imports everything here with a glob and drives run_bench or criterion. The c_abi_session file implements the Driver and Session traits, and a sibling copy of this file exists in orbital-core.
