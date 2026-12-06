## What this file is for
Lines: 1-55

This file records an evaluation trace: for every node of an expression it keeps entry, value and exit, identified by a structural path, plus lambda re-entries and the arguments an operator never ran. It is off by default, and the header says eval_expr pays only one relaxed atomic load when tracing is off. It lives in the evaluator module and hooks into eval_expr through the step function.

PathSeg is an enum with an Index for array positions and a Key for object fields. NodePath is a type alias for a Vec of PathSeg. TraceStep is an enum with Enter, Iter, Exit and Skip variants, and the Exit variant carries a Result of Value or String, so an error is recorded as text. The derive attributes generate Debug, Clone, PartialEq and Eq where they are listed.

Collector holds a map from raw pointers to SExpression to their paths, the list of paths entered, and the steps. Keying a map by pointer address identifies a node by where it lives in memory. ACTIVE is a static AtomicUsize and COLLECTOR is a kernel_local cell of RefCell of Option of Collector. An atomic lets any thread test whether tracing is on without a lock, and Ordering::Relaxed means no ordering guarantees are needed for a simple flag. is_active is marked inline and pub(super).

```mermaid
classDiagram
class TraceStep
class PathSeg
class Collector
TraceStep --> PathSeg : path
Collector --> TraceStep : steps
```

## Indexing and adopting nodes
Lines: 57-104

index_tree walks the expression recursively and records the path of every node by address, inserting into the map. A debug_assert checks a node is not given two different paths. For an array it appends an Index segment, and for an object a Key segment.

adopt handles a lambda body that was cloned from an original: the clone has a different address, so it is indexed under the original's path and its evaluations show up as iterations of the original. It returns at once when tracing is off. with_collector takes a closure with an impl FnOnce bound and runs it on the collector if one is installed, returning Option. ran_under checks whether any entered path starts with a given path.

## The step function
Lines: 110-153

step wraps one evaluation. It receives a function pointer, run, of type fn taking an SExpression and a BindingContext, which keeps the hook generic over what evaluation does. If the node has no recorded path it simply calls run. Otherwise it pushes an Iter step if the path was entered before, else records it as entered, pushes Enter, runs, and pushes Exit with the result, cloning a value or turning an error into text.

After a successful call whose head is a known operator it pushes a Skip step for each argument that never ran, using get_operator to know it is a real call. That is how lazy operators like if show which branch was skipped.

```mermaid
sequenceDiagram
participant E as eval_expr
participant S as step
participant C as Collector
E->>S: expr ctx run
S->>C: Enter
S->>E: run expr
S->>C: Exit and Skip
```

## Active guard and the public entry
Lines: 155-183

Active is a unit struct with a Drop implementation. Drop runs when the value goes out of scope, which gives scoped cleanup: it decrements ACTIVE and clears the collector. That works even if evaluation panics, because destructors run during unwinding.

evaluate_traced is the public function. It makes an unshared copy of the expression so addresses are unique, indexes it, installs a Collector, bumps ACTIVE, creates the guard, runs eval_expr from the operators module, takes the steps with mem::take, drops the guard and returns the result together with the steps. The comment says it never panics on an evaluation failure, because the error is returned in the first tuple element. Other parts of the crate that need a trace, such as debugging tools, call this function; adopt is called by FnOp in the lambda file of the operators.
