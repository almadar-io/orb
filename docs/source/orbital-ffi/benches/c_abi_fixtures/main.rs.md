## What this file is for
Lines: 1-20
This is the entry point of the R1 benchmark, a bench program that runs criterion over the parity fixtures through the C ABI and can also write a JSON row. The row is merged by a bench report tool, and subtracting the in-process row R0 from R1 gives the cost of the C-string and JSON boundary and of the client role. The header lists the environment variables: ALMADAR_PARITY_FIXTURES names the fixtures folder and is required, and ALMADAR_BENCH_OUT switches the program to writing a JSON row, with optional reference, label and note variables. Without the output variable criterion runs.

It declares two modules, c_abi_session and scenario_bench, and imports criterion, serde_json, the allocator types, the atomic types and Duration. The mod lines pull in sibling files in the same folder.

## A counting allocator
Lines: 22-42
CountingAlloc is a unit struct that implements the unsafe trait GlobalAlloc, the interface the program's allocator must provide. Its alloc, dealloc and realloc methods add or subtract the size from a static atomic counter, LIVE_BYTES, and then forward to System, the default allocator. The attribute global_allocator on the static ALLOC installs it for the whole program. An unsafe trait is one whose implementors must uphold rules the compiler cannot check, here that the returned memory is valid and the sizes match.

The counter measures live heap bytes. Atomic operations with Relaxed ordering are enough because only the count matters, not the order relative to other memory.

```mermaid
flowchart LR
A[Any allocation] --> B[CountingAlloc]
B --> C[LIVE_BYTES]
B --> D[System allocator]
```

## The JSON report path
Lines: 44-84
fixtures_dir reads the fixtures environment variable and panics with a clear message if it is missing, through expect. write_json loads the fixtures, optionally loads reference traces from a file named by another variable, and finds the git commit with command_output on rev-parse. env! reads CARGO_MANIFEST_DIR at compile time. It picks a reference label from the environment or from whether references exist, then defines a sampler closure that returns the live byte count and the process resident size.

It builds BenchOptions with the driver CAbiDriver, the row id R1, a row name, the label, references as an optional borrowed map, the commit, the machine environment, and the run counts from scenario_bench. run_bench returns a JSON value, and the program writes it pretty-printed to the output path.

## The criterion path and main
Lines: 86-118
criterion_run builds a Criterion value with short warm-up and measurement times and a sample size of 30, and configure_from_args lets command-line flags override them. For each fixture scenario it adds a benchmark to the group r1_scenario_steps, named by scenario_key. iter_batched takes a setup closure that opens a fresh session and a routine closure that dispatches every step, so session creation is not timed as part of the dispatch. BatchSize SmallInput tells criterion the setup output is small.

main matches on the ALMADAR_BENCH_OUT variable: if set, it writes the JSON, and otherwise it runs criterion. Most of the real logic is in scenario_bench and c_abi_session, defined elsewhere in this folder.

```mermaid
stateDiagram-v2
[*] --> CheckEnv
CheckEnv --> JsonRow : ALMADAR_BENCH_OUT set
CheckEnv --> Criterion : not set
JsonRow --> [*]
Criterion --> [*]
```
