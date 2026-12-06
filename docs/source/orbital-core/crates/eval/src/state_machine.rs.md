## What this file is for
Lines: 1-23
This file is the root of the state_machine module in the eval crate. Its doc comment lists the four public types the module provides: StateMachineCore, which processes events through transitions, StateMachineManager, which manages many trait instances across entities, TraitState, the current state of an instance, and TransitionResult, the result of processing an event. The comment also holds a doc example in a fenced block. Rust compiles doc examples as tests, though here the interesting calls are commented out so the block mostly checks that the imports resolve.

## Submodules and re-exports
Lines: 24-34
The file declares three public submodules: core, manager and types. Then it uses pub use to re-export names, so a user writes state_machine::StateMachineManager instead of reaching into manager. From types it re-exports ArmGuard, EventPayload, GuardResult, TraitInstanceId, TraitState, TransitionEffects, TransitionFailureReason and TransitionResult. From core it re-exports StateMachineCore, and from manager it re-exports ManagerStats and StateMachineManager.

A pub use creates a second public path to an item without moving it. It lets a crate keep a tidy file layout while exposing a flat public interface. The file contains no logic of its own.

```mermaid
flowchart LR
A[state machine] --> B[types]
A --> C[core]
A --> D[manager]
B --> E[re exports]
```

## How the rest of the crate uses it
Lines: 34-34
Other code in the crate and in downstream crates imports these names from the state_machine path. The types file defines the data, the core file holds the engine that selects and fires a transition, and the manager file holds the registry of instances. Each is described in its own lesson.
