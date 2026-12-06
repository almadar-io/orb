## What this file is for
Lines: 1-64

These tests check EXEC-COST-1: a step and each authored effect carry a measured cost only inside a cost scope and only when a meter is installed, and nothing else about the step changes. The file imports CostMeter and StepCost from orbital_core_base and atomic types from std.

Scripted is a test struct holding two AtomicU64 counters, and it implements the CostMeter trait. now_ns advances a clock by 250 on each call with fetch_add and SeqCst ordering, and allocations returns a count and eight times that in bytes. Atomics let a shared reference mutate a counter safely without a lock. scripted returns it as Arc of dyn CostMeter, a trait object, so the kernel can hold it without knowing the type.

kernel builds a Counter trait with a BUMP arm of two set effects, and bump dispatches BUMP and picks Counter's result out of the outcomes by find on the tuples.

## Cost inside and outside a scope
Lines: 66-100

The first test installs the meter with set_cost_meter and runs bump inside with_cost, a closure-taking method, so cost is only measured within the closure. It then asserts exact StepCost values for each effect run and for the whole step, which are deterministic because the meter is scripted. The control tests show that outside a scope, or in a scope with no meter, cost is None everywhere.

```mermaid
flowchart LR
A[set cost meter] --> B[with cost]
B --> C[step cost]
B --> D[effect run costs]
```

## Traces and trace feeds
Lines: 102-153

The traced transition, produced by transition_of from the dispatch_trace module, has no cost key unless measured, and when measured it adds cost to the step and each effect with the operator name, while every other field is unchanged. The test proves that by removing the cost keys from the measured JSON and comparing it to the plain JSON.

A TraceFeed with a dispatch observer measures dispatches only while its cost flag is on, and keeps a plain and a costed view of each dispatch. A control shows that a cost flag on a feed which is off measures nothing.

## How the crate uses it
Lines: 153-153

The file is test-only. It pins the guarantee that the measuring code in the step processor and dispatch_trace adds data without changing behavior.
