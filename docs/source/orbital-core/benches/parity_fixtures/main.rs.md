## What this file is for
Lines: 1-37
This is the entry point of the R0 benchmark in orbital-core. It runs the parity fixtures through the kernel in two ways. With ALMADAR_BENCH_OUT set it writes a JSON row that the bench-report tool merges. Without it, it runs a criterion benchmark.

The header comment explains the choice of kernel. R0 uses the server-role RuntimeKernel because the TypeScript reference runtime (B1) is server-role and R0 must emit the same traces. With ALMADAR_BENCH_ROLE set to client it measures the client-role EmbeddedKernel instead, as row R0-client.

The file declares three modules, r0_client_session, r0_session and scenario_bench, which Cargo finds as sibling files. It also installs a global allocator with the attribute global_allocator. CountingAlloc wraps the system allocator and counts allocations, so the bench can report live heap bytes. A static value of that type is how Rust lets a program swap its allocator, and it needs no code changes elsewhere. The helper fixtures_dir reads the fixtures path from the environment and panics with a message if missing.

## Writing the JSON row
Lines: 38-89
write_json loads fixtures and, if ALMADAR_PARITY_REFERENCE is set, loads reference traces from that file. Option and map chains do the optional step: ok converts a Result into an Option, and map runs only when a value is present. It asks git for the commit hash and picks a reference label with unwrap_or_else, a closure that only runs when the variable is missing.

The sampler closure returns a pair, the live bytes from alloc_meter::totals and the process memory from rss_bytes. u64::try_from converts a signed number to unsigned and the expect message says it can never fail. A tuple destructuring picks the row id and name based on whether the role is client.

The local macro_rules macro named run takes a driver expression and expands to code that builds a BenchOptions and calls run_bench. A macro is used because the two drivers are different types, and a macro pastes the same code for each, where a plain function would need a generic. The final result chooses R0ClientDriver or R0Driver and writes pretty JSON to the output path.

```mermaid
flowchart LR
A[write json] --> B[load fixtures]
A --> C[reference traces]
A --> D[run macro]
D --> E[R0Driver]
D --> F[R0ClientDriver]
```

## The criterion path and main
Lines: 90-123
criterion_run builds a Criterion with a 300 millisecond warm-up, a one second measurement time and a sample size of 30, then configure_from_args reads command line flags. A benchmark group named r0_scenario_steps gets one benchmark per scenario of every fixture, keyed by scenario_key, a function from scenario_bench.

Each benchmark uses iter_batched with two closures. The first, the setup, opens a fresh session with R0Driver.open. The second runs every step through dispatch. This keeps session creation out of the measured time, and BatchSize::SmallInput tells criterion the setup values are small. Both calls use expect, so any error stops the bench.

main matches on the result of reading ALMADAR_BENCH_OUT: Ok goes to write_json, Err goes to criterion_run. Nothing else in the crate uses this file. Cargo runs it as a benchmark target and the sibling modules supply the drivers and shared harness.

```mermaid
flowchart LR
A[main] -->|out set| B[write json]
A -->|out missing| C[criterion run]
```
