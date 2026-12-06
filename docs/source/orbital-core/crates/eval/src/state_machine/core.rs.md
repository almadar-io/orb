## What this file is for
Lines: 1-41
This file holds StateMachineCore, the engine that takes one event and a state machine and decides which transition fires. It sits in the state_machine module of the eval crate. As its doc comment says, it evaluates guards and returns effects without executing them, so running the effects is left to the caller. It imports the result types from the types sibling, the BindingContext and Evaluator from the evaluator module, the OrbitalError type, and the schema types StateMachine, TraitDefinition and TransitionDefinition from orbital_core_base.

StateMachineCore is a struct with one private field, an Evaluator, and it derives Debug and Clone. Default is implemented by hand and calls new. Two constructors exist: new, and with_evaluator, which takes a custom evaluator. Keeping the field private means a caller can only make a core through these constructors.

## Processing an event
Lines: 43-87
process_event takes the state machine by reference, the current state name, the event payload and a binding context, and returns Result<TransitionResult, OrbitalError>. It calls the private select method, which returns a result and the index of the fired transition. If a transition fired, it stores the effects of that transition in the result as TransitionEffects::Owned, cloning the vector or using unwrap_or_default when there are none.

process_event_shared does the same over a registered trait that is held in an Arc. Instead of cloning expressions, it stores TransitionEffects::Shared with a clone of the Arc and the index. Arc::clone only increases a reference count, so the effects stay in the one trait definition. The two methods show the same behavior with two ownership strategies.

```mermaid
sequenceDiagram
participant C as caller
participant P as process event
participant S as select
C->>P: machine state payload ctx
P->>S: select
S-->>P: result and fired index
P-->>C: result with effects
```

## Selecting the arm
Lines: 89-218
select is the heart of the file. It first finds the id of the fired event from the machine's events list by key, with a chain of Option adapters, and later matches transitions by id when both sides have one and by name otherwise. It collects the matching transitions, those whose from matches the current state and whose event matches, together with their indexes, into a Vec of tuples. If there are none, it returns a no_transition result.

Then it builds an evaluation context with the payload and records the from state. It loops over the matching arms in declaration order. For each it sets the to state in the context. An arm with no guard fires at once. A guard that raises an error blocks its arm exactly like a false one, so the next arm is tried, and the code logs a warning with the tracing macro and records the guard in the list. A guard whose value is not a boolean is handled the same way. A false guard is recorded and skipped. A true guard fires the arm. Each success sets fired_arm and transition_index and moves the guards vector into the result, which is cheap because the vector is moved and not copied.

If no arm fired, the result reports the last guarded arm as guard_blocked, and returns no index. The let-else form handles the case that there were no guards at all.

```mermaid
stateDiagram-v2
[*] --> Matching
Matching --> NoTransition : none match
Matching --> TryArm : each arm in order
TryArm --> Fired : no guard or guard true
TryArm --> TryArm : guard false or error
TryArm --> Blocked : last arm failed
```

## Helper functions
Lines: 220-310
event_matches compares ids when both the fired event and the transition carry one, and falls back to comparing names. A tuple pattern inside if let matches two Options at once. build_context creates a child context from the base context and sets the payload to the event data directly, so a guard reads payload.amount and not payload.data.amount.

The remaining functions are associated functions with no self: get_initial_state finds the state marked initial or falls back to the first state, get_trait_initial_state calls it for a trait, find_transitions_for_event and find_transitions_from_state return vectors of references with an explicit lifetime a that ties them to the state machine, is_valid_state, get_state_names, and get_event_names, which sorts and removes duplicates with sort and dedup.

## Tests and how the crate uses it
Lines: 313-804
The tests build two small machines. One is a registration flow with guarded and unguarded transitions, and the other is a modal editor machine where several arms share one event and differ by guard. They check that a guard that throws blocks its arm and the next arm is tried, that when nothing fires the guards are still recorded, that an unguarded arm fires with no guards, that failure reasons are the expected enum variants, that dispatch works by id when the name is stale, and that dispatch falls back to name without ids. The manager file wraps this core to dispatch to many trait instances, and the rest of the crate calls process_event and process_event_shared.
