## What this file is for
Lines: 1-24
This file is one part of the lower module in the eval crate. Lowering turns the parsed S-expression tree of a program into the typed intermediate form, OirExpr, that the evaluator runs. This file holds the methods that lower the data-touching effects: emit, persist, fetch, fetch-stream, send-server and set.

All of the methods sit in a single impl block for NodeLowerer, which is defined in a sibling file. The line use super::* pulls every name of the parent module into scope, and the methods are marked pub(super), so only the lower module and its children can call them. This is how Rust splits one large type across several files: an impl block may live in any module of the same crate, and visibility controls who can see each method.

The first method, resolve_emit_effect, checks that the argument list is not empty, reads the event name as a string, and resolves an optional second argument as the payload. Errors are returned as LowerError::InvalidSExpr inside a Result, and the question mark operator hands any inner error straight to the caller.

## Persist and batch persist
Lines: 25-154
resolve_persist_batch_effect handles the form persist batch. It imports helpers from orbital_core_base::persist_batch, which is defined elsewhere. It collects the entity names, then classifies the operations as Literal, Mapped or Expression through a match on the BatchOps enum. A match must cover every variant, so the compiler guards against a forgotten case.

For literal lists and for the tuple returned by a mapping lambda, each operation tuple is rewrapped with a list marker through the small inner function as_list. That keeps the tuples as array values rather than calls to an operator named create or update. The code clones the expression, mutates it through iter_mut and get_mut, and then passes the owned copy to resolve_owned. Cloning gives the function a private value to edit without touching the borrowed input.

resolve_persist_effect first forwards to the batch path when the first argument is batch. Otherwise it reads the operation and the entity, then checks whether the last argument is an options object carrying an emit key. If so, the data argument position shifts back by one. The operation string is matched to a constructor such as OirEffect::create or OirEffect::delete, with an unknown operation falling back to update. Finally an if let with a ref mut pattern reaches into the Persist variant and sets its emit field, which shows how a pattern can borrow a field of an enum mutably.

```mermaid
flowchart LR
A[resolve persist effect] -->|batch| B[resolve persist batch]
A -->|other| C[OirEffect constructors]
B --> D[classify ops]
C --> E[OirExpr effect]
B --> E
```

## Fetch and fetch-stream
Lines: 156-378
resolve_fetch_effect is the longest method. It accepts three shapes. The first is an options object with id, include, filter, orderBy, offset, limit, nearest and emit. The second is a legacy shorthand string that looks like a binding ending in id. The third is positional arguments for filter, order and limit.

Each optional field repeats the same pattern: look the key up in the object, treat SExpression::Null as absent, and otherwise resolve the expression into an OirExpr. The result is an Option, which is Rust's way of encoding a value that may be missing without null. The include list goes through strip_literal_list_marker, defined elsewhere, and filter_map keeps only string items, which shows a closure used as an iterator adapter.

When an id is present, the code builds a fetch by id effect. Otherwise it builds one with options and then fills the extra fields offset, include, nearest and emit through the same ref mut pattern used for persist.

resolve_fetch_stream_effect is a smaller sibling. It reads only id, filter and emit and builds OirEffect::FetchStream directly as a struct-like enum variant.

```mermaid
flowchart LR
A[args] --> B[options object]
A --> C[id shorthand]
A --> D[positional args]
B --> E[fetch by id]
B --> F[fetch with options]
D --> F
```

## Send-server and set
Lines: 380-463
resolve_send_server_effect resolves the event as an expression instead of a plain string, which lets the event name be computed, and an optional payload. It returns the SendServer variant.

resolve_set_effect needs at least a target and a value, plus an optional options object that carries emit. If the target is an array starting with the word path, it is a dynamic path, so the path is resolved to an expression and the result is an OirEffect::set_dynamic. Otherwise the target is read as a string and parsed by OirBinding::parse, and ok_or_else converts the None case into a LowerError. In both cases the value is rejected if it resolves to an effect. The error message explains that asynchronous substrate operators must be top-level effects that report through emit events. That is an example of the type system and a runtime check working together: the OirExpr enum is matched with matches! to refuse an invalid combination at lowering time.

## How the rest of the crate uses it
Lines: 464-464
These methods are only called from the dispatcher in the parent lower module, which looks at the head of an effect form such as persist, fetch or set and routes to the matching resolve method here. The helper extract_emit_config, sexpr_as_str, resolve_sexpr and resolve_owned are defined in sibling files and not shown here. The result is always an OirExpr that the evaluator later runs.
