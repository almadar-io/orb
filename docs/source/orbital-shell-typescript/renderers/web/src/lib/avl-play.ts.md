## What this file is for
Lines: 1-33
This file maps played circuit steps onto what the AVL views draw. The header says the steps are CircuitStepResult values produced by playCircuitStep in the verify package, and that this module is a pure mapping: the host plays. Nothing here runs the kernel.

It imports many types from core and the function traitLevelFromDescription with two data types from avl-schema-parser. AvlPlayStep is one recorded step: the orbital, trait, from-state, the fired event and its payload, and the result. The comment tag payloadFor on the payload tells tooling that its type depends on the event. AvlStepRequest has the same fields without a result and is what a Step control asks the host to play. A type alias with an object type is used there instead of an interface; the two are close in use.

## Finding arms
Lines: 35-58
armsOf returns the transitions of a trait that start in a given state and fire on a given event, in declaration order, which the comment says is the order that firedArm and GuardEvaluation.arm index. armPosition finds where a given transition sits among its own such arms with findIndex, matching by the transition's index field. firedTransition returns the transition a step fired: undefined when no firedArm exists or the transition did not fire, else the arm at that position in the list for the step's state and event.

ofTrait is a helper that filters steps for an orbital and trait. AvlStateMachinePlayback has an optional active state and transition and a list of visited states.

## State machine playback
Lines: 60-104
stateMachinePlayback takes a trait, orbital, the steps and a cursor. It slices the steps up to and including the cursor, keeps those of the trait, and builds visitedStates by walking each step's before and after states, adding a state only when it differs from the last one added and is not null. The last played step gives the active state, the after state or else the before state, and the active transition index of the fired arm. With no steps it returns only the visited list.

tracedTransition resolves a recorded hop: the reported arm if there is one, else the single arm that enters the hop's target state, else undefined. tracePlayback does the same walk over transition traces, which come from the runtime debugger's live view.

```mermaid
flowchart LR
A[AvlPlayStep list] --> B[ofTrait]
B --> C[stateMachinePlayback]
C --> D[active state and visited states]
```

## Source lines and transition playback
Lines: 106-146
describedTransitionLines turns a described transition into line numbers in printed source. It builds a trait view from the description, returns undefined if it or the source is missing, finds the arm at the same position in the printed trait as the running trait's transition, then finds that arm's line record in the description's source and returns its start and end.

AvlTransitionPlayback holds the step, whether the arm fired, an optional guard evaluation and the effects. transitionPlayback walks the played steps backward with a for loop, skipping steps for another state or event. For the first one that matches, it computes fired from the transitionFired flag and the arm position and looks up the guard evaluation for that arm. If the arm fired or its guard ran, it returns the step, the flags and the effect traces, which are empty when the arm did not fire. The result uses a conditional spread to add the guard only when present.

The AVL diagram views elsewhere call these mappings as the user steps through a scene; this file never plays anything itself.
