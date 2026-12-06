## What this file is for
Lines: 1-13
This file holds one constructor function per effect. It is a submodule of the effects file in the ir module. It starts with use super glob, which brings in OirEffect, OirExpr, OirBinding, OirEmitConfig, OirPersistOp and the others imported by the parent. The whole file is a single impl block for OirEffect, so every function is an associated function called with the double colon, such as OirEffect set.

The reason for constructors is that OirEffect variants have many optional fields. A constructor sets every optional field to None, so callers state only what they mean. The first one, set, takes a target binding and a value expression and returns Set with emit None. set_dynamic does the same with an expression target.

## Emit and fetch constructors
Lines: 24-103
emit and emit_with_payload take the event name as impl Into of String. The bound Into String means the argument can be a string slice, a String or anything convertible, and the function calls into to get an owned String. This is a common idiom to avoid forcing callers to write to_string.

The four fetch constructors, fetch, fetch_by_id, fetch_with_filter and fetch_with_options, each write out all nine fields of the Fetch variant. Rust has no named default arguments, so each constructor spells the unused fields as None. fetch_with_options takes Option values for filter, order and limit, and leaves the offset, include and nearest unset.

```mermaid
flowchart LR
A[fetch] --> E[Fetch variant]
B[fetch_by_id] --> E
C[fetch_with_filter] --> E
D[fetch_with_options] --> E
```

## Persist and navigation constructors
Lines: 105-204
persist_batch builds PersistBatch. create, upsert, update, delete, read, list and query each build Persist with a different OirPersistOp value; the operation enum is defined in the classification file. navigate and navigate_back build the routing effects, render_ui builds the UI effect from a slot and an OirPattern, and log, spawn and despawn complete the local effects.

## Service and host asks
Lines: 206-296
call_service takes service and method as impl Into of String and builds CallService with no key or emit. cancel_call, random_bytes, os, credential_status, credential_forget, credential_connect, credential_admin and access_check build the server-only host asks. Most of them take an optional OirEmitConfig, since these effects reply through bus events.

The other parts of the crate use these constructors when they lower a program into the IR, and tests use them to build small effects, as in the effects tests file. The variants themselves are defined in the parent effects file.
