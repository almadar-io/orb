## What this file is for
Lines: 1-72
This is a test module of the kernel. It checks one rule: a set effect whose value fails to evaluate writes nothing, records a failed effect, and stops its transition. No later effect runs, and the step reports none of its client effects or emits. Writes made before the failure stand. The header names a JavaScript twin test with the same intent.

kernel builds a schema from a serde_json::json! value. The broken effect is a set whose value calls behavior/ref with a bad specifier. The transition INIT runs a set, a render, the broken set, another set, another render and an emit. NESTED puts the broken effect inside a do block. PLAIN has no failure and acts as a control. The kernel is created with RuntimeEnvironment::Server, an InMemoryEntityCache cast to an Arc of a dyn EntitySource, and the default KernelConfig.

run dispatches an event and picks the outcome of the Preview trait. has_set uses matches! with a guard to look for a Set effect at a path.

```mermaid
flowchart LR
A[set before] --> B[render]
B --> C[broken set]
C -.->|skipped| D[set ok]
C -.->|skipped| E[emit]
```

## What the failure does
Lines: 74-168
The first test shows the failed set leaves no app key on the row, records an effect result with outcome Failed, and carries an error message mentioning specifier. The second shows effect_runs has six entries, one per authored effect, and the entries from the fourth on have status Skipped. Slicing with a range and then all gives a compact check.

Writes before the failure stand: before is true. The failing step reports no RenderUi or Emit results. A failure inside do stops the rest of the block and result.failure is Some. The control with PLAIN runs every effect: no failure, ok true, two renders, an emit, and no run marked Failed.

## Capturing log lines
Lines: 170-237
The last test checks the log line names the trait and orbital of the failed effect. To read logs it installs a global tracing subscriber. A thread_local holds an optional vector of captured lines in a RefCell, a cell with runtime borrow checking. The Lines struct implements the tracing::Subscriber trait, a trait with many required methods; most are empty, and event collects the level and fields with a Visit implementation defined inside the method.

capture_lines uses std::sync::Once so the global default is installed only once, then turns on capture for the current thread, runs the body closure, and returns the lines. It is visible to the parent module, so other tests may reuse it. The test asserts exactly one line contains set value failed to evaluate, and that it contains trait Preview in orbital Page.

Nothing outside the test build uses this file.
