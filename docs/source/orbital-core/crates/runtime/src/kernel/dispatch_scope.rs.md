## What this file is for
Lines: 1-30

This file holds dispatch-scoped state: the stamp, i18n and entropy, and the guards for session, asker and locale. Each guard follows the same Rust idiom: a value that restores something in its Drop implementation, so the state is cleaned up when the guard leaves scope, even when a panic unwinds. It is part of the kernel module and begins with use super::star.

DispatchStamp holds an optional shared slot, an Arc around an RwLock of an optional f64, and the time itself. KernelI18n derives Debug, Default and Clone and holds the declared locales, a nested Arc of catalogs and the viewer's locale. Sharing catalogs through Arc makes clones cheap.

entropy_from builds an EntropySource from a closure that asks the IoPort for four random bytes. The move keyword makes the closure own the Arc. The bytes are converted to a four-byte array with try_into, and a wrong length becomes an error string through map_err, and the result is built with u32::from_le_bytes. sealed_from builds the sealed-output boundary the same way: an operator that draws entropy runs on fresh entropy the kernel never journals, and the port journals only its output.

## Session, asker and seam guards
Lines: 38-97

SeamGuard holds a set of thread keys and removes its thread on drop when it was entered. While it is held, a thread steps a store driver's run and sees the anonymous viewer as the user (EXEC-STORE-4).

SessionGuard holds the map from thread to session, the outer session and an optional scratch tuple of frame table, carried rows, state manager and view records. Its Drop restores the outer session by matching on Option take, inserting or removing the thread's entry, and, for a scratch session, drops the session's instances and views so they go with it. AskerGuard does the same restore for the asker's session. Both match arms return different insert and remove results that are discarded with a trailing semicolon.

```mermaid
flowchart LR
A[SessionGuard] -->|drop| B[restore outer session]
A -->|drop| C[drop scratch frames]
D[AskerGuard] -->|drop| E[restore outer asker]
```

## Dropping a session's instances
Lines: 99-123

drop_session_instances removes everything that ends with a session suffix. The suffix is a unit separator character followed by the session name, built by session_suffix with format!. It uses retain on the frame table and carried-rows map with closures, and retain_instances on the state manager, which returns a set of trait names held, so callers know which traits had state for that session. SESSION_SEPARATOR is a crate-visible char constant.

## Locale and stamp guards
Lines: 125-142

LocaleGuard holds a slot for the viewer locale and clears it on drop. The impl Drop for DispatchStamp clears the stamp slot when the outermost entry that set it returns or unwinds. The kernel's enter_locale, enter_session and begin_dispatch functions return these guards, and the tests in client_dispatch_tests.rs hold them in underscore-prefixed bindings so they last for the test.
