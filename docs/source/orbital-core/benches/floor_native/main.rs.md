## What this file is for
Lines: 1-23
This is a benchmark program in the benches folder of orbital-core, built as its own binary with a main function. It measures row F1, the native floor of the embedded-kernel benchmark. The server-role RuntimeKernel is driven through dispatch and nothing else, and the result of each dispatch is dropped unread. The header comment explains the idea: the row R0 minus F1 is the cost of building responses and serializing them, so F1 is the bound a faster kernel is measured against.

The comment also lists the environment variables. ALMADAR_PARITY_FIXTURES names the fixtures folder and ALMADAR_BENCH_OUT names the JSON file to write, and both are required. Three more variables shorten the run. The file reuses the shared scenario_bench module through a path attribute, which tells the compiler to load a module from a file in a sibling folder rather than from the default location. The allow(dead_code) attribute silences warnings for the parts of that module this binary does not call.

## Decoded steps and the floor driver
Lines: 24-73
DecodedStep holds a trait name, an event and a payload already converted to the runtime Value type. FloorSession holds the RuntimeKernel, a Vec of decoded steps and a cursor. The cursor is a Cell of usize, a type that allows changing a value through a shared reference by copying it in and out. That matters because the Session method dispatch takes &self.

FloorDriver is a unit struct that implements the Driver trait, defined in scenario_bench. The trait has an associated type, Open, which here is FloorSession, so each driver names the session type it produces. The open method decodes the fixture schema from JSON with from_json_value, then maps over the scenario steps and decodes every payload once, up front. A missing payload becomes an empty object. The closure returns a Result, and collect into Result of Vec turns a list of results into one result that fails on the first error. Errors are Strings built with map_err and format!.

The kernel is made with RuntimeKernel::new for the Server environment, an Arc of InMemoryEntityCache cast to Arc of dyn EntitySource, and default settings. The cast makes a trait object, which lets the kernel hold any entity source behind one pointer type. register_schema then loads the schema.

```mermaid
flowchart LR
A[FloorDriver] -->|open| B[FloorSession]
B --> C[RuntimeKernel]
B --> D[DecodedStep]
```

## The dispatch loop and the entry point
Lines: 74-120
The Session implementation for FloorSession takes a Step but ignores it, named _step. It reads the cursor, advances it modulo the number of decoded steps, and dispatches the pre-decoded step instead. This is how the benchmark avoids charging JSON decoding to the measurement. The payload is cloned for each call because dispatch takes it by value. The outcome goes through std::hint::black_box, which tells the optimizer the value is used so the call cannot be removed, and the function returns a JSON null.

env_count reads an environment variable and parses it into a usize, panicking with a clear message on a bad value and using a default when the variable is absent. main reads the required variables with expect, loads fixtures, asks git for the commit hash through command_output, and builds a BenchOptions struct. The row is F1, references are None, and the sampler is a closure that returns zero for live bytes and the process memory from rss_bytes. run_bench, defined in scenario_bench, returns a result that main writes out as pretty JSON.

The rest of the crate does not call this file. Cargo builds it as a benchmark binary, and its output file is read by the bench-report tool named in the header comment.

```mermaid
sequenceDiagram
participant M as main
participant R as run bench
participant S as FloorSession
M->>R: options and fixtures
R->>S: dispatch step
S-->>R: null
R-->>M: result row
```
