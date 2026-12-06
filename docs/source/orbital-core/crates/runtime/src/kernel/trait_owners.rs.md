## What this file is for
Lines: 1-13
This small module builds one routing index: which orbital owns which trait. Hosts that address a server leg per orbital, such as the FFI wire and the client kernel, share this one index instead of each computing their own.

The file starts with a conditional import. When the std feature is off, it pulls the std prelude from the alternate std crate, which is how the crate stays usable without the standard library. It then imports RuntimeKernel from the sibling kernel module and two ordered collections, BTreeMap and BTreeSet. Ordered collections give deterministic iteration, which matters when an error message or a trace label lists candidates.

## The TraitOwners type and from_kernel
Lines: 14-28
TraitOwners is a tuple struct wrapping a map from trait name to a set of orbital names. It derives Debug, Clone and Default, so it can be printed, copied and created empty. The inner field is private, so only the methods here can touch it; this is how Rust modules enforce an invariant through visibility.

from_kernel borrows the kernel immutably and walks list_orbitals. For each orbital it asks get_orbital for the detail, which returns an Option, and uses if let to skip orbitals that vanish. Each trait name in the detail is inserted through the entry API with or_default, which creates an empty set the first time a trait is seen. The point is that one trait name can be declared by several orbitals, so the value is a set.

```mermaid
flowchart LR
A[RuntimeKernel] -->|list_orbitals| B[from_kernel]
B -->|get_orbital| C[OrbitalDetail]
C --> D[TraitOwners]
```

## Lookups and errors
Lines: 30-64
declares answers whether any orbital declares a trait, using contains_key. owning_orbital returns Result of a borrowed string slice or an error String. It matches on the map lookup: no entry is an unknown trait error, a set of exactly one yields that orbital, and anything larger is an ambiguity error that names every candidate and picks none. The returned reference borrows from self, and the elided lifetime ties it to the index.

label is for traces. It joins all owners with a comma, so an ambiguous trait is never attributed to one orbital alone, and an unknown trait gives an empty string through unwrap_or_default. iter returns an impl Iterator over the pairs, hiding the concrete BTreeMap iterator type behind a return-position trait.

```mermaid
flowchart LR
A[owning_orbital] -->|one owner| B[Ok orbital]
A -->|none| C[unknown trait]
A -->|many| D[ambiguous trait]
```

## How the crate uses it
Lines: 64-64
The crate root re-exports TraitOwners, so hosts build it once from a registered kernel and route each dispatch to the orbital that owns its trait. The doc comment names orbital-ffi and orbital-client as the two consumers; their code is defined elsewhere.
