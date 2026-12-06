## What this file is for and the traced run
Lines: 1-131
This file is the part of the kernel that runs a step's effects: the traced run over all of a transition's effects, the evaluation of effect expressions, and each leaf effect. It is a child of the kernel module and extends RuntimeKernel with more methods through an impl block, which is how Rust splits one type across files.

StepRun is a type alias for a five-part tuple: the effect results, the set fields as a Value, how each authored effect ran, an optional failure message, and the let scope of each render result by position. execute_effects_with_entity is a thin wrapper that drops the two parts it does not need.

execute_effects_traced does the work. It takes the outer render scopes with std::mem::take, builds an Evaluator and a PendingSets of writes, and loops over effects with enumerate. Once a failure is recorded, each later effect is pushed as an EffectRun with status Skipped. Otherwise it may run a persist run, a group of persist effects executed together, and keeps their results in a HashMap by index. A persist result is paired with its declared emit routes and an optional completion emit. Any other effect goes to exec_effect_expr. An early error restores the render scopes before returning, and the question mark style with into converts the fault into KernelError. At the end the failure clears the other results, keeping only thrown failures.

```mermaid
flowchart LR
A[execute_effects_traced] --> B[persist run]
A --> C[exec_effect_expr]
C --> D[exec_leaf_effect]
A --> E[effect_run]
```

## Compound effects and credentials
Lines: 133-308
exec_effect_expr runs one top-level effect. The control forms let, do, if and when are not effects; their parts are evaluated through the Evaluator and their body effects dispatched recursively, so a let wrapping a do of set and render-ui works. Nested if-let patterns pull the head string out of an SExpression::Array. A let creates a child context and sets local bindings; a failing binding logs an error and records a failed effect. The loops stop at a thrown failure. if and when use condition_holds and pick a branch.

trace_child runs one body effect and records its run under the compound. with_operator_credentials scans an expression with an inner recursive function collect, which has a lifetime parameter tying output references to the input, finds operators listed in CREDENTIAL_OPERATORS, resolves their secret names through the host's Secret ask, and returns a context holding the secret values. The value lives only in the evaluation context and never reaches program data.

## Leaf effects
Lines: 310-536
server_read_refusal refuses a fetch of an entity declared read server when the step's trait runs in the client. exec_leaf_effect parses the effect and matches on the Effect enum. Set evaluates its value with set_value, refuses a null for a field that declares no null, drops the mirrored context so the write can go in place, and records the set. Fetch and Persist with routes run through the executor and add a completion emit. Match arms with guards select the path: kv operations on a client check the grant of the asking orbital, other OS operations use exec_call, and custom operators route by name to identity, theme, agent port or substrate handlers. Emit, log and cancel resolve against the leaf's scope. RenderUi records the let scope with its position.

## Call-shaped effects
Lines: 538-698
exec_call is the common runner for calls. A CallShape value, a plain struct of flags, says whether the client executes it, whether it records its call site, which verdicts settle it, and whether the completion echoes the key. The run parameter is a generic closure bound by FnOnce. The method reads the verdict the port recorded: Deferred notes a deferred ask for a later completion, and a settled verdict leaves the effect executed with no answer.

exec_call_service fails a call whose key is already used in this step. exec_agent_port and exec_substrate_op handle substrate calls, and deferred ones complete later by their routed events.

```mermaid
sequenceDiagram
participant E as exec_call
participant P as IoPort
participant R as runner
E->>P: set_call_site
E->>R: run effect
R->>E: result
E->>P: take_call_verdict
```

## Relation options and call sites
Lines: 700-773
inject_relation_options gives each form or detail node of a server-role render the options of its relation fields, and stamps field metadata computed once through get_or_insert_with, which builds a lazy cached value. call_site_of builds a CallSite from the step site, frame and the emit routes. prob_entropy and sealed_outputs hand out clones of kernel-owned handles, so a dispatch only clones them.

## Helpers for compounds and shapes
Lines: 775-900
is_compound recognizes let, do, if and when with nested matches! patterns. effect_run decides a status: Failed, Executed or Skipped. A compound counts as run when its body produced any result, following rule EXEC-STEP-2. CallShape derives Clone and Copy, and four associated constants, OS, BROWSER, HOST and PAGE_FACTS, give the flag sets. EffectSite implements Display with a match over pairs of options, which is how failure log lines name the trait and orbital. null_refused_by checks that a null is written only into a nullable field (rule EXEC-STEP-3). condition_holds begins here and requires a boolean.

## Condition failures
Lines: 901-909
The end of condition_holds records a failure when the condition is not a boolean: it logs an error with the site and pushes a failed effect from the form. A non-boolean is never read as false, so a mistaken condition fails the step instead of silently skipping.

## The set value rule
Lines: 911-950
set_value decides what a set stores. A list or map literal is evaluated, using the effect's own source expression when available. A whole binding string resolves, to null if it resolves to nothing, and its text is never stored. A string starting with @ with text after it is interpolated, and any other value is stored as written. Failing to evaluate pushes a failed effect and returns None, which is how the failure tests in set_eval_failure_tests stop the transition.

## Small helpers
Lines: 952-983
push_with_completion appends a result and an optional completion marked with as_completion. routes_of collects the success, failure and cancelled routes using an array of references, into_iter and flatten over the Options. EffectPeak holds an optional allocation meter window opened when allocation metering is installed, and its Drop implementation logs the peak bytes of one effect as it ends. The other kernel files call these functions when a step runs.
