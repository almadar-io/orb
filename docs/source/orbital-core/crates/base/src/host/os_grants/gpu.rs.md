## What this file is for
Lines: 1-16
This file defines the gpu grant in the os_grants module of the host part of the base crate of orbital-core. A gpu grant bounds a device in bytes and lists the kinds of work the program may do on it. The line use super::star imports shared names from the parent module.

GpuKind is an enum with four variants: Open a device, run Compute or Render commands, and Readback a buffer to the host. It derives Debug, Clone, Copy, PartialEq, Eq, Hash and the serde traits, and the serde attribute rename_all lowercase makes the wire form open, compute, render and readback. The named_kinds macro, defined in the parent module, then ties each variant to its name so that code can convert both ways.

```mermaid
classDiagram
GpuGrant --> GpuKind : kinds
GpuGrant --> GpuTarget : target text parses to
```

## The grant and its target
Lines: 18-44
GpuGrant is a struct with a target string and a list of kinds. The attribute deny_unknown_fields makes deserialization fail on a stray key. GpuTarget holds a single field, max_bytes, as a u64. gpu_target turns the text device colon digits into a GpuTarget. strip_prefix with the question mark operator returns None when the prefix is missing, the digits must be non-empty and made only of ASCII digits, and then parse, ok and filter turn the text into a number and reject zero. Option chaining keeps the whole check as one expression.

## Asking the grant set
Lines: 46-53
An impl block adds gpu_allows to OsGrants. It returns true when some granted device lists the kind and its target parses. Entry checks in entries.rs use gpu_target to report malformed or duplicate targets, and the host's gpu answerer, defined elsewhere, uses gpu_allows to decide whether an operation may run and the byte limit to enforce.
