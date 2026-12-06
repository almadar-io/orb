## What this file is for
Lines: 1-20
This module is the cost meter port. A host gives the kernel two readings: its monotonic clock and the allocation counts of its counting allocator for the current thread. The kernel reports the cost of a step or an effect only when an ask names it. The file sits in the host part of the base crate of orbital-core, which holds the ports a host implements.

CostMeter is a trait with the bounds Send and Sync, a supertrait bound that means every implementor can be shared between threads. It has four methods. now_ns and allocations are required. held and restart_peak have default bodies, so a host without peak tracking implements only the first two, and held returns None by default. The underscore prefix on the parameter of restart_peak marks it as deliberately unused in the default body.

```mermaid
classDiagram
CostMeter <|-- Scripted
CostMeter <|-- Held
CostMeter --> CostStart : used by
```

## StepCost
Lines: 22-43
StepCost is a Copy struct holding one step's or effect's cost: the start time, elapsed nanoseconds, allocation count, bytes allocated and a peak of bytes held. It derives Serialize and Deserialize, and serde rename_all camelCase makes the wire names startNs, allocBytes and so on. The ts_rs attributes, only active with the ts-export feature, force the TypeScript type to number for the u64 fields. The peak field is skipped on output when zero, through skip_serializing_if naming the private function is_zero, which takes a reference to match what serde passes.

## Measuring a step
Lines: 45-85
CostStart holds an Arc of a dyn CostMeter, a shared, reference-counted pointer to a trait object, plus the readings taken at the start. begin reads the allocation counts and the held bytes, asks the meter to restart its peak at the live byte count, then reads the clock last, so the cost of the bookkeeping itself is mostly left out.

finish takes self by value, so a measurement cannot be finished twice, since the value is moved. It reads the clock and counts again, computes the differences, and works out the peak. When both a start and an end reading of held bytes exist, it restarts the peak at the larger of the outer peak and this step's peak, so that an enclosing step does not lose its own highest mark when a nested step runs. u64::try_from turns the signed difference into an unsigned number, and unwrap_or gives 0 if it would be negative.

```mermaid
sequenceDiagram
participant Kernel
participant CostStart
participant CostMeter
Kernel->>CostStart: begin with meter
CostStart->>CostMeter: allocations, held, now_ns
Kernel->>CostStart: finish
CostStart->>CostMeter: now_ns, allocations, held
CostStart->>Kernel: StepCost
```

## Tests and how the crate uses it
Lines: 87-179
The tests define two fake meters. Scripted advances a clock by 250 and an allocation counter by 3 on every read, using atomic integers with SeqCst ordering so the shared reference needs no mutable access. The first test checks that finish gives the difference between the two readings. Held keeps live and peak bytes inside a Mutex, which lets the test grow and shrink them and checks that a step reports its peak above its own start and that an inner step does not hide the outer step's peak. A control shows a meter with no held reading reports no peak, and one test checks the wire names.

The kernel calls begin and finish around steps and effects when an ask names the cost, and the hosts, defined elsewhere, implement CostMeter with their own clock and allocator.
