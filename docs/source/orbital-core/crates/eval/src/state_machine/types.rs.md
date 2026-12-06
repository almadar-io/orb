## What this file is for
Lines: 1-12
This file holds the data types of state machine execution in the eval crate: the state of a trait instance, the result of processing an event, the result of a guard, the reasons a transition can fail, the event payload and the instance identifier. The sibling core and manager files use them, and the parent state_machine module re-exports them. The imports bring in SExpression, TraitDefinition, Value and ValueMap from orbital_core_base, serde's Serialize and Deserialize, and Arc.

## TraitState
Lines: 14-93
TraitState is a struct holding the trait name, the current state name, an optional entity id and entity data, a ValueMap of extra data, and the time the state was entered. It derives Debug, Clone, Serialize and Deserialize, so it can be saved and restored. The constructor new starts at an initial state, with_entity binds an entity, transition_to changes the state and stamps the time, and transition_to_at takes a time from the caller. The comment says that this lets a state's age read the same clock as the ticks that test it, rule EXEC-TICK-8. The remaining methods read and write the entity data and the data map. Methods take &mut self when they change the value and &self when they only read.

## TransitionResult and its effects
Lines: 95-158
TransitionResult records whether a transition ran, the previous and new state as Options, the effect list, the guard result, the reason for failure, the index of the arm that fired, and every guarded arm evaluated while choosing it. The effect list is a TransitionEffects enum with three variants. None holds nothing. Shared holds an Arc of the trait definition and an index of the transition, so no expression is copied, only a reference count is bumped. Owned holds a Vec of SExpression for when the caller handed the machine in by reference. Its as_slice method matches on the variant and returns a borrowed slice in every case, so callers do not care which one it is. ArmGuard pairs an arm position with a GuardResult.

```mermaid
classDiagram
class TransitionResult
class TransitionEffects
class ArmGuard
class GuardResult
TransitionResult --> TransitionEffects : effect list
TransitionResult --> ArmGuard : guards
ArmGuard --> GuardResult : guard
```

## Result constructors and guard results
Lines: 160-290
TransitionResult has an effects method and three constructors: success, success_with_guard, and no_transition, plus guard_blocked. Each fills in the fields and leaves the others at None or empty. Named constructors make the cases easy to read at the call site and keep the field lists in one place.

GuardResult holds whether the guard passed, the guard expression in an Arc, the evaluated value and an optional error message. Its three constructors passed, failed and error take guard as impl Into<Arc<SExpression>>, so a caller can give either an Arc or a plain expression and the conversion happens inside. That is a generic parameter with a trait bound written in argument position.

## Failure reasons, payloads and instance ids
Lines: 292-400
TransitionFailureReason is an enum with variants for each way a transition can fail: NoMatchingTransition, GuardBlocked, GuardError, StateMachineNotFound and InvalidState. Each carries named fields with the data the message needs.

EventPayload holds an event name, data, an optional source trait for cross-orbital events and a timestamp, with constructors new and with_source. TraitInstanceId identifies an instance by the trait name and an optional entity id. It derives Hash, PartialEq and Eq so it can be a key in a hash map. The constructors new, singleton and for_entity cover the common cases. A Display implementation writes the name alone for a singleton and name:id for an entity-bound trait, using a match and the write! macro.

## How the rest of the crate uses it
Lines: 400-400
The core file builds TransitionResult and GuardResult values when it selects an arm. The manager file stores TraitState values by TraitInstanceId. The parent module re-exports every type here.
