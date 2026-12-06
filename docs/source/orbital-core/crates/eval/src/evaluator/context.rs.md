## What this file is for
Lines: 1-50
This file defines BindingContext, the place where an S-expression finds its variables. The module doc lists the bindings: at-entity, at-payload, at-state, at-config, at-user, at-now, the kernel-filled current theme and pages, and nested paths such as address.city. It sits in the evaluator module of the eval crate, with builder, resolve and tests as child modules declared at the end.

The imports are the error types, SharedEntity, Shared, Value and ValueMap from the base crate, plus HashMap, atomics and Arc. Walk is a private struct that records the state of one resolve walk: the binding tokens being expanded, which bounds cycles, the first typed fault and a flag saying the value is effect data. It derives Default.

EntropySource wraps an Arc of a boxed closure, written as dyn Fn returning a Result of u32 or String, with Send and Sync bounds so it can cross threads. The constructor takes impl Fn with a static lifetime and wraps it in an Arc. A trait object, dyn Fn, lets one struct hold any closure of that shape. A manual Debug impl prints only the type name, because closures have no Debug. SealedOutputs is the same idea for operators that draw entropy: it receives an operator name, operands and a closure that runs on 32 bytes of fresh entropy. The doc comment says the kernel records only the answer, so replay does not rerun the closure.

## Kernel traits and the probability stream
Lines: 72-161
KernelMem and KernelIntrospect are traits that the kernel implements and the evaluator only calls. A trait is a set of methods a type promises to provide. Both require Send, Sync and Debug as supertraits. KernelMem has read and length for the mem operators. KernelIntrospect has methods for the worklist, frame, stamp and two permission checks, and a default method step that returns an error unless a kernel overrides it. This is how eval stays free of the kernel's code: the context holds an Arc of a trait object and the kernel plugs itself in, a form of dependency inversion.

ProbState holds an atomic u32 state and two atomic flags. Atomics allow changes through a shared reference without a lock. to_int32 mirrors JavaScript n | 0 by truncating and wrapping. seed stores the state. next asks the entropy source for a seed once if the stream is unseeded, returning a message naming prob/seed if there is no source, and then runs Mulberry32, a small generator, with wrapping arithmetic, and returns a float in zero to one. reject, take_rejected and restore_rejected manage the flag used by sampling operators, and take_rejected uses swap to read and clear in one step.

```mermaid
flowchart LR
A[BindingContext] --> B[KernelMem]
A --> C[KernelIntrospect]
A --> D[ProbState]
A --> E[SealedOutputs]
A --> F[EntropySource]
```

## The BindingContext struct
Lines: 163-226
BindingContext holds one field per binding. The entity is a SharedEntity, held field by field as the kernel keeps it. Payload, state, config, user, current_theme, pages, locale and event are Arc of Value, so cloning a context shares them. now is an optional float, and None means read the wall clock. messages and catalogs hold the i18n text, with the catalogs nested under Arc. prev_events and prev_states are shared logs, from a util module defined elsewhere. locals is an Arc of a LocalFrame chain. The remaining fields, secrets, prob, prob_entropy, sealed, kernel_mem, kernel_introspect, linear and map_memo, support operators with special needs. Fields without pub are private, so only methods in this file set them.

The struct derives Debug, Clone and Default. Clone is cheap here because nearly every field is an Arc or an Option of one.

## Linear locals and local frames
Lines: 228-359
LocaleStamp is a crate-visible struct that bundles the locale and its catalogs, with a PartialEq that compares by pointer first and by value second, since Arc::ptr_eq is faster than comparing maps.

LinearLocal supports a performance idea: a local that a scope reads at most once can be moved out instead of copied, so a reduce accumulator can be appended to in place. It holds a name, a Mutex around an optional value and optional move counts. read takes the slot lock, using unwrap_or_else with into_inner to survive a poisoned lock. An unplanned local is taken once with Option::take. A planned one counts the reads of each field and, on the last read, moves the field out with std::mem::take only if no other handle shares the record, checked with Shared::is_shared. Otherwise it copies with get_path_owned.

LocalName is an enum with Fixed, Shared and Owned forms of a name, with as_str and several From impls so callers can pass a string, a String or a shared string into the same parameter. LocalFrame holds variables in a vector plus an optional parent Arc, forming a linked chain of scopes. get walks up the chain with a loop and the question mark on an Option parent. put replaces or adds a variable. A binding of None marks one removed in this scope. LocalScope wraps the chain so a later resolution can see the same let bindings. SecretValues holds credential values and its Debug shows only names.

```mermaid
classDiagram
BindingContext --> LocalFrame : locals
LocalFrame --> LocalFrame : parent
LocalFrame --> LocalName : vars
BindingContext --> LinearLocal : linear
BindingContext --> SecretValues : secrets
```

## Methods on BindingContext
Lines: 361-669
with_secret takes self by value, clones the map, inserts the credential and wraps it in a new Arc. This is copy on write by hand. secret returns a borrowed text, exposing the Secret wrapper only here. sealed runs an operator through the boundary and turns a missing boundary or a message into an OrbitalError.

The set_ methods take a mutable self and return it, so calls chain: set_sealed_outputs, set_kernel_mem, set_kernel_introspect, set_payload, set_state, set_config, set_user, set_current_theme, set_pages and more. kernel_introspect and kernel_mem return a reference to the trait object or an error saying the evaluation runs outside a kernel step, using as_deref and ok_or_else. prob and prob_next expose the stream.

set_local takes an impl Into of LocalName, so many types fit, drops any linear local of the same name, and writes into this context's own frame. own_frame checks whether the Arc is uniquely owned with Arc::get_mut. If it is shared, it pushes a fresh frame over the shared chain, and then Arc::make_mut gives a mutable reference. That is how a child scope adds a frame without copying every enclosing binding, and without disturbing contexts that share the chain.

child clones every field cheaply and is the base for let and lambda scopes. local_scope and with_local_scope capture and restore the let bindings. set_linear_local and set_moving_local install a single-read local, and read_linear reads it. The file ends by declaring the builder and resolve modules, re-exporting BindingContextBuilder, and declaring the tests module.

Operators in the sibling operators folder read these fields and call these methods, and resolve.rs, a sibling, expands binding tokens against a context. Both are defined elsewhere.
