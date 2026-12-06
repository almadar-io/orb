## What this file is for
Lines: 1-5
This file belongs to the lower module of the eval crate. Lowering converts the parsed S-expression tree into typed OirExpr values. The file covers the effects that ask the host to do something: call a service, run an operating-system operation, draw random bytes, manage credentials, check access, and cancel a call.

Like its siblings it adds methods to NodeLowerer through an impl block, with use super::* importing the parent module's names. Every method is pub(super), so they are visible inside lower and nowhere else. The blocks are small because the same shape repeats: validate the argument count, resolve the arguments, pull out an optional options object, and build an OirEffect.

## Call-service and the options helper
Lines: 6-74
resolve_call_service_effect reads a service name and an action name, and optionally an args payload. A trailing object is treated as options only when it holds an emit or key entry, so a plain trailing object still counts as the call's payload. The key is resolved as an expression and the emit part goes through extract_emit_config, defined in the options file. The final step uses an if let with ref mut bindings to write emit and key into the CallService variant after construction.

resolve_emit_only_options is a small shared helper. It takes the operator's head name for error messages and an Option of a borrowed SExpression. A match turns an absent or null value into Ok(None), an object into the emit config, and anything else into an error that prints the value with the Debug format. The Option of a reference shows how Rust passes an optional argument without copying it.

## OS and random-bytes effects
Lines: 76-144
resolve_os_effect handles every name beginning with os/. It looks the operation up with OsOp::from_name, which lives in orbital_core_base. A local closure named language converts the base crate's LanguageDataError into a LowerError, and it is reused through map_err. A closure is an anonymous function that can capture its environment, here only for formatting the code and message.

split_envelope separates positional arguments from the optional options object, and accepts_arity checks the count against the minimum and maximum the language data declares for that operation. The code then resolves each positional argument through an iterator map and collects into Result<Vec<_>, _>. Collecting into a Result stops at the first error and returns it, which is a compact way to turn many fallible steps into one.

resolve_random_bytes_effect takes one or two arguments. It uses the range check (1..=2).contains, and a match on the second argument to read key and emit.

```mermaid
flowchart LR
A[os name] --> B[OsOp from name]
B --> C[split envelope]
C --> D[accepts arity]
D --> E[resolve args]
E --> F[OirEffect os]
```

## Credential, access-check and cancel effects
Lines: 146-250
resolve_credential_effect serves two operators through a bool parameter: credential-status and credential-forget. It validates one or two arguments, reads emit-only options, resolves the credential expression and picks a constructor.

resolve_credential_admin_effect looks up a CredentialAdminOp by name with a let-else, which binds on success and must diverge otherwise. The op itself reports whether it takes a request, and usize::from(bool) turns that into the index of the options slot. For credential-rotate, which has no request, the request becomes OirExpr::null.

resolve_credential_connect_effect and resolve_access_check_effect each take one request object and optional options. resolve_cancel_call_effect uses a slice pattern, let [key] = args else, to demand exactly one argument. Slice patterns match on length and bind elements in one step.

```mermaid
flowchart LR
A[resolve emit only options] --> B[credential status or forget]
A --> C[credential admin]
A --> D[credential connect]
A --> E[access check]
```

## How the rest of the crate uses it
Lines: 251-251
The dispatcher in the lower module sends each effect head to one of these methods. The type OirEffect, OirEmitConfig, the OsOp table and the credential admin operations are defined in orbital_core_base and not here. The evaluator and the hosts later receive the OirEffect values that these methods produce.
