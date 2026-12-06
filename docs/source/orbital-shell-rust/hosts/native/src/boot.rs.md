## What this file is for
Lines: 1-34
This module boots a program on the Host. The doc comment says it registers the program, which carries its own messages, configures tracing and credentials from the environment, and refuses a production boot that lacks what it needs. It sits in the native host crate and uses Host, HostConfig and SubstratePort from the parent, and DriverAdapter and PersistenceAdapter from the store module.

pub use re-exports FileLazySource from orbital_core::runtime, so callers can name it from here. configure_trace reads the environment, which is passed in as a map instead of read from the process, so tests can supply their own. If ORBITAL_TRACE_FILE is set and not empty it traces to that file. Otherwise a match on the optional text decides: memory means on, off means off, any other value is an error raised with anyhow::bail, and no value falls back to the caller's default. Using an enum like Option in match makes the missing case explicit.

## Boot entry points
Lines: 36-111
boot_file parses a program file and calls boot_file_with with a HostConfig whose substrate is set. The syntax dots dots HostConfig::default fills the other fields. boot_file_with parses the schema with parse_schema_file, and boots on an in memory DriverAdapter wrapped in Arc, the shared pointer type, as a trait object.

boot_app boots a composed app with a substrate port and an optional expiry for unconnected sessions, then releases boot memory and starts the tick driver. boot_embedded is for the Node and Python add-ons. It parses the program from JSON text, refuses a program that lists lazy pages, because an embedded program has no folder for their files, and boots with a fixed file name. is_some_and checks the optional list is non empty. release_boot_memory asks the runtime to return freed pages, since booting held the program in several temporary forms.

```mermaid
flowchart LR
A[boot_file] --> B[boot_file_with]
B --> C[boot]
D[boot_app] --> C
E[boot_embedded] --> C
```

## The boot function
Lines: 113-173
BootEnv is a type alias for a HashMap of strings, the process environment a host boots from. boot is public with an allow attribute for clippy's too many arguments lint. It logs the loaded schema with tracing fields, builds the Host with a persistence adapter, marks it shared, and sets a FileLazySource placed beside the schema file, so lazy pages are read from there.

It configures tracing, registers the schema, and checks the program is really registered, turning a missing one into an error with ok_or_else. In production, signalled by NODE_ENV equal to production, a failed credential store is fatal, otherwise it only warns. boot_env_problems returns a list of problems, which are fatal in production and warnings elsewhere. It finally logs each orbital at debug level and returns the runtime.

```mermaid
sequenceDiagram
participant B as boot
participant H as Host
B->>H: with_persistence
B->>H: register_schema
B->>H: credential_store_failure
H-->>B: ok or problem
```

## Ticks and environment checks
Lines: 175-196
start_tick_driver clones the Arc, which only increments a count, and spawns a named thread that loops forever: it runs tick_pass with the monotonic clock and the local calendar and sleeps 16 milliseconds, about 60 times a second. spawn returns a Result, and unwrap_or_else logs an error if the thread did not start. boot_env_problems returns a Vec of strings; today it names a Firestore emulator host set in production, which is for local development only.

## Tests and use
Lines: 198-459
Several test modules follow. One checks the production environment check. One boots a fixture program and checks that a late answer reaches a caller that awaits it, that a plain delivery returns 500 with an inbound-unanswered message, and that an unknown hook gives 404. One checks that tracing follows the operator's settings and that an unknown mode refuses to boot.

The composed tests define a stand in SubstrateHandler named Appending that composes programs. They check that a composed boot drives background ticks until a second row appears, that a booted program loads a lazy orbital from the file beside it on the first event, that a missing lazy file fails the event naming the file, and that an embedded program with lazy pages is refused. Other entry points such as orb run and serve call these functions, and the Host type is defined in the runtime file.
