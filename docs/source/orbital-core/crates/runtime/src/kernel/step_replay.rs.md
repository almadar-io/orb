## What this file is for, the clock and the credentials
Lines: 1-71
This file replays authored steps on a kernel. Each step seeds a trait with a starting state, entity row or identity, pins the clock, dispatches one event, and reports every outcome of the cascade the event started. The command orb execute with steps, and the program/step operation, read this report. The host that owns the program text supplies only the dispatch.

StepClock is a tuple struct wrapping an Arc of a Mutex of an optional f64. The clone of the Arc is shared, so dispatch_clock returns a closure, a DispatchClock, that moves its own handle in with the move keyword and reads the pinned time or else the wall clock. pin sets or clears the value.

StepCredentials is a Mutex around a BTreeMap from name to value. It implements the SecretSource trait, so credential asks are answered from the held map and nothing else. The comment says these values are never printed and never journaled.

## Scripted answers
Lines: 73-178
StepAnswers holds the host answers a replayed step scripts. Three mutex-guarded vectors hold scripted OS answers, scripted client host answers, and deferred answers waiting for their completion. Each scripted entry is a tuple with an index and an Option, and taking an answer calls Option::take so it can be used only once. ScriptedAnswers is a private struct that groups what a step declares.

take finds the first unused answer naming an operator with iter_mut and find, then and_then takes it out. unused lists answers no ask took, formatted as answers[n] and the operator, which later becomes the error that a step refused. take_deferred uses std::mem::take to empty the vector.

scripted_answers parses the answers JSON of one step. A match on the serde_json::Value variants rejects a non-list, and rejects answers on a live replay. Each answer must be an object with only operator, ok and error keys, and exactly one of ok or error. An operator that OsOp::from_name knows becomes an OS answer; one that runs on the client becomes a RelayedAnswer; anything else is an error. This is error handling with Result of String and the question mark.

```mermaid
flowchart LR
A[answers JSON] --> B[scripted_answers]
B --> C[os answers]
B --> D[host answers]
C --> E[StepAnswers]
D --> E
```

## Report types
Lines: 180-339
host_asks collects the client host asks a dispatch made, flat_map over outcomes and filter_map over effect results, with a move closure so each inner iterator owns the trait name. trait_definitions collects the inline trait definitions of a program into a BTreeMap, using filter_map over a match on TraitReference. to_value converts JSON to an evaluator Value.

The data types of the report follow: StepEmit, StepGuard, StepOutcome, StepCollapsed, PendingAsk, StepResult, StepReport and StepRefusal. They derive Debug, Clone, Serialize and Deserialize, and use serde attributes such as rename_all camelCase, rename trait, default and skip_serializing_if. These attributes control the JSON shape the command prints. cfg_attr lines add ts_rs derives only when tests and the ts-export feature are on, so TypeScript types are generated from the same structs. StepRefusal::new takes impl Into of String.

## Building the outcome and the played steps
Lines: 341-509
outcome_report turns one trait's ProcessEventResult into a StepOutcome: the emits from non-failed Emit effects, the guards tried with their pass flags, effect runs mapped through played_effect, and collapsed deliveries when there are any. Option and then_some choose the optional field.

played_emits and played_guard convert report entries back into the played types, returning StepRefusal on a bad payload. played_steps answers a list of PlayRequests from a StepReport: request i reads step i, finds the outcome of its own trait, and refuses when the trait did not run. A guard verdict of Pass, Fail or Unguarded comes from a match with guards on the fired arm. collect into Result of Vec turns an iterator of results into one result that stops at the first error.

## Step config, answering asks and replaying a dispatch
Lines: 511-679
with_step_config folds each step's config knob values over the declared defaults in the program JSON. It uses a BTreeMap keyed by trait and knob, refuses two steps giving one knob different values, and edits the program value through a chain of as_array_mut, flatten and find, which is mutable iteration over nested JSON. It returns None when no step overrides a knob.

step_answer answers one IoRequest for a replay: a scripted OS answer is taken first, a deferring operation stores its answer to be delivered later and answers ServiceDeferred, other keyed OS asks, guests and substrate asks stay pending, cancel-call succeeds, a Secret ask is answered from the step's credentials, and everything else is answered as a kernel with no host answers.

replay_dispatch drives a dispatch with drive_blocking and then loops. Each time it delivers scripted deferred completions and scripted client host answers as events, in the order the asks were made, until none is left. let-else patterns skip entries that cannot be routed.

```mermaid
sequenceDiagram
participant R as replay_dispatch
participant K as RuntimeKernel
participant A as StepAnswers
R->>K: start_dispatch
K->>R: asks
R->>A: take answers
R->>K: dispatch_route completion
```

## Completions and seeded snapshots
Lines: 681-900
StepCompletion is a plain public struct for one delivered completion. with_completions appends each completion's hops to the step's outcomes. A completion that failed marks matching executed effect runs as Failed and routed, because a routed failure is a handled outcome (rule EXEC-STEP-7). asks_with_key checks an effect's JSON for the key.

seeded_snapshot builds the TraitSnapshot a request's seeds make: the from state and the seed fields written over the row. play_step is a long function with an allow for too many arguments. Its first part validates a step field by field: trait and event must be strings, entity an object, viewer is retired, session a non-empty string, identity an object, settleMs only on live calls, credentials only with no live host, and now a number. Each check returns a Result error naming the step number.

## Running one step
Lines: 901-1013
The rest of play_step restores the seeded trait state, pins the clock, holds the credentials and answers, calls the dispatch closure, and releases everything afterward. The dispatch is a mutable dyn FnMut parameter, so the caller chooses a replay or a live host. If the dispatch is refused, the refusal becomes that step's result and later steps still run. Unused answers refuse the step, and a cascade cut is an error. Entities are collected per executed trait, entering the program session for program-wide traits.

every_state lists the state of every trait. play_steps loops over steps, collecting reports. A failing step becomes a StepRefusal carrying the failing trait and the outcomes so far. A successful replay returns a StepReport with the dispatch modes.

```mermaid
flowchart LR
A[play_steps] --> B[play_step]
B --> C[dispatch closure]
B --> D[outcome_report]
A --> E[StepReport]
A -->|error| F[StepRefusal]
```

## Test programs and sessions
Lines: 1015-1213
The tests module defines JSON programs as raw string constants: MODES, KEYED, ASKING and later others. play, play_on and play_refusable build a kernel with an InMemoryEntityCache, a StepClock and the default config, register the schema and call play_steps with a closure running replay_dispatch.

The session tests show a step naming a session runs as a served request, so its boot delivery is a program session step, while without a session the delivery fails with a message. The cap tests show a cascade that never ends is cut at 2000 and refuses the replay, while a bounded chain reports success. The log tests install a custom tracing Subscriber with a visitor for the message field, use with_default to scope it, and check the evaluated message, level and the almadar:program target. A log with an unknown level is skipped.

## GPU and host ask answers
Lines: 1215-1361
The GPU program opens a device and creates a buffer, each asking a keyed OS operation with success and failure routes. The tests show a scripted deferred answer is completed by the kernel, which mints the handle the next ask uses, so the replay reaches the state made. A device number fed through a payload is a forged number that the kernel refuses. An error answer takes the failure route, with no answers a keyed ask stays pending, and an answer no ask took refuses the step.

The CONSENT program uses an operator declared to run on the client, installed through install_operator_sites. Host ask answers fire the success route with fields and the key, an error fires the failure route with its kind, and an outcome with no declared route fires nothing. The malformed answer test loops over an array of pairs and checks each error message.

## Credentials, from states and refusals
Lines: 1363-1623
The credential test shows a step holds only its own credentials and the report never shows the value. A secret held in step one is not held in step two. The from tests show a step with from plays from that state, a step without from plays where the last left off, and a seeded entity is the starting row. The malformed step test checks each error message. Another test checks the states after each step and that a refusal mid-replay carries the failing trait and the outcomes so far.

A play that keeps no states answers the same outcomes without the per-trait state maps. A refused dispatch is that step's result and later steps still run. A replayed cancel-call succeeds, and a pinned now is read only while the step runs.

## Config, played steps and pending asks
Lines: 1625-1800
The step config test checks overrides of a declared knob, conflicts, and an unknown knob. The played_steps test builds PlayRequests from JSON and checks the pass and fail verdicts, the fired arm, the state, and the refusal when a trait did not run. The typed report test deserializes the JSON report into StepReport and back, and shows a refusal is a different shape that fails to parse as a report.

The pending ask tests use the ASKING program. A keyed ask nested inside let and if is listed pending with its evaluated arguments and key, an answered ask is not listed again, and an earlier open ask stays with its own step. A step with no ask lists none.

## More pending ask checks
Lines: 1801-1860
The remaining tests show a step lists only the asks it left open, not those of earlier steps, and two pending asks keep the order the kernel recorded them. The report converts to a StepReport and back with equal JSON.

## Batch helpers
Lines: 1862-1876
batching builds a program text from a persistence kind and a list of operations, using the json! macro and to_string. staged plays one step of it. two_creates returns a pair of create operations. These helpers let the tests vary the operations without repeating the program.

## Batch tests and how the crate uses this file
Lines: 1878-1896
A one-op batch, a two-create batch, and a compensated batch with a duplicate id are replayed. The first two answer the success route, and the compensated batch answers the failure route and never the success. The command line, the program/step operation and the render probe call play_steps and its helpers from other crates and files.
