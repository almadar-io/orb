## What this file is for
Lines: 1-35
This file holds StateMachineManager, the registry that keeps many trait instances and their current states. It sits in the state_machine module of the eval crate. A trait is a state machine definition, and an instance is that machine running for one entity, or alone as a singleton. The manager owns the definitions and the states, and it asks StateMachineCore, defined in the sibling core file, to decide which transition fires.

The struct has three fields. core is the StateMachineCore. trait_definitions is an Arc of a HashMap from name to Arc of TraitDefinition, which the comment says is program data shared copy-on-write with a fork's manager. states is a HashMap from TraitInstanceId to TraitState. Wrapping the map in an Arc lets a fork share the whole program without copying it, and wrapping each definition in an Arc lets individual definitions be shared too. Default is implemented by calling new.

## Registering definitions
Lines: 37-87
new and with_evaluator build a manager with an empty shared map, using Arc::default. register_trait inserts a definition using Arc::make_mut. That function gives a mutable reference to the data inside an Arc, and it clones the map first only if another owner holds it. This is copy-on-write: the manager can mutate without disturbing a fork that shares the same map. register_shared_trait inserts an Arc already held elsewhere, share_definitions_from replaces the manager's map with a clone of another manager's Arc, and shared_trait returns a clone of one definition's Arc. register_traits loops over a Vec. get_trait returns a plain reference by dereferencing the Arc twice, with the expression &**t.

```mermaid
classDiagram
class StateMachineManager
class StateMachineCore
class TraitDefinition
class TraitState
StateMachineManager --> StateMachineCore : core
StateMachineManager --> TraitDefinition : definitions
StateMachineManager --> TraitState : states
```

## State lookup and creation
Lines: 89-138
get_or_create_state builds a TraitInstanceId from the trait name and the optional entity id. If no state exists, it looks up the definition, finds the initial state with StateMachineCore::get_trait_initial_state, and creates either an entity-bound or a singleton TraitState. Each failure turns an Option into an OrbitalError::StateMachine with ok_or_else, which builds the error only when needed. The method returns a reference into the map, found again with get and unwrap, because holding a reference across the insert would not satisfy the borrow checker. get_state returns an Option of a shared reference, and get_state_mut returns an Option of a mutable one.

## Processing events
Lines: 140-262
process_event_with_ctx dispatches an event against a context the caller built. The comment explains why: guards such as a check of the user role or a config read must see the exact same context the kernel assembled for the dispatch, and not a poorer one rebuilt from scratch. The method ensures the trait exists, creates the state if needed, and then destructures self into its three fields with let Self { core, trait_definitions, states } = self. This split borrow lets the code hold a reference to a definition while it later mutates the states map, because the borrow checker sees them as disjoint fields. It calls process_event_shared on the core, and if a transition executed, it moves the state forward with transition_to_at, using the context's own clock.

evaluator_for returns a clone of the core and an Arc of the definition, so a caller can evaluate guards without holding any lock on the manager, and commit_transition then writes the chosen state. This separates the pure choice from the write, which allows other owners to evaluate at the same time. process_event is the simpler version that builds a context from the trait's own state and entity data.

```mermaid
sequenceDiagram
participant C as caller
participant M as manager
participant K as core
C->>M: process event with ctx
M->>K: process event shared
K-->>M: TransitionResult
M->>M: transition to at
M-->>C: result
```

## Entity data, initialization and queries
Lines: 264-418
process_event_with_entity stores the given entity data on the state in an inner block, so the mutable borrow ends before the next read, and builds a context with that entity set. build_context_with is a private associated function that makes a BindingContextBuilder with the state name and the entity data.

initialize_trait puts an instance at a named state after checking the state exists, which is useful for tests and recovery. reset_trait moves an existing instance back to its initial state. remove_trait_instance deletes one. retain_instances takes a closure typed impl FnMut(&TraitState) -> bool and passes it to HashMap::retain, so the caller decides which to keep. get_instances_for_trait and get_instances_for_entity filter the map with iterator adapters and return vectors of references. stats returns a ManagerStats with the number of registered traits and active instances.

## Statistics and the test fixtures
Lines: 420-593
ManagerStats is a small public struct with two counts. The tests module begins with create_user_management_trait, a long literal TraitDefinition for a user-management flow with browsing, registering, viewing and editing states and guarded transitions. The struct literal lists every field because the type has no default here. It exercises the same transition table as the core tests.

## Manager tests, part one
Lines: 595-900
The tests check registration, creation of a state at the initial state on the first call and reuse on the second, a simple event that moves the state, a guarded transition that passes, a guard that blocks and leaves the state unchanged, several instances with different entity ids moving independently, initialization at a chosen state, reset, per-trait instance listing, and a full user flow from browsing through registering, saving, viewing, editing, cancelling and going back.

## Manager tests, part two
Lines: 901-914
The end of the full user flow test checks the last step, a BACK event that returns the instance to browsing. It is the closing assertion of a flow that walks the whole machine.

## Statistics and context tests
Lines: 916-1043
test_stats checks the counts of registered traits and active instances. create_gated_trait builds a small trait with a guard on the user role and an effect that reads a config value. guards_see_user_and_config builds a context with a user and a config through BindingContextBuilder and calls process_event_with_ctx. A clinician passes the guard and moves to closed, while a second manager given a member role does not execute. This shows that the guard sees real user and config values through the caller-built context.

## How the rest of the crate uses it
Lines: 1044-1044
The kernel and the runtime hold a StateMachineManager to register a program's traits and to dispatch events. The parent module re-exports StateMachineManager and ManagerStats. The core file supplies the transition choice, and the types file supplies the data the manager stores.
