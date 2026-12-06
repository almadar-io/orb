## What this file is for
Lines: 1-12

This file produces the credential manifest for the services a program calls. Its doc comment notes that call-service is a kernel ask that the native kernel answers, so no client code is emitted here; only the documentation of required secrets is.

collect_invoked_services takes a borrowed OirModule and returns a BTreeSet of service names, a sorted, unique set of owned Strings. It simply delegates to the invoked_services method on the module, defined in orbital_core_base. The comment says it covers every depth of nested forms, such as a call inside an expression argument.

## Building the manifest
Lines: 14-45

generate_env_manifest returns an Option of a tuple of two Strings: the env example text and the secrets markdown. Option makes the no services case explicit with None, and the early returns use that.

It reads the baked credential registry and builds with_creds, a Vec of pairs, with iter, filter_map, a nested filter, and map. The explicit type annotation on the Vec spells out the borrowed references, so the pairs live only as long as the invoked set and registry do. If none of the services declare credentials it returns None.

It then pushes comment lines and per-service blocks into a mutable String with push_str and format!, choosing the word required or optional from the boolean field required.

```mermaid
flowchart LR
A[OirModule] --> B[collect_invoked_services]
B --> C[credential registry]
C --> D[env example]
C --> E[SECRETS markdown]
```

## The markdown manifest
Lines: 47-87

The second string is a SECRETS markdown document: a heading, an explanatory paragraph, a table with one row per credential showing service, environment variable, required flag and description, and a section for Firebase App Hosting. It then lists the firebase secrets set command per variable in a bash fence and an apphosting yaml env block. Loops with a tuple pattern in the for header destructure each pair. The function ends by returning Some of the two strings.

## How the crate uses it
Lines: 87-87

lib.rs does not re-export it; codegen/mod.rs re-exports everything public here with a glob, and the backend, defined elsewhere, calls generate_env_manifest while writing project files.
