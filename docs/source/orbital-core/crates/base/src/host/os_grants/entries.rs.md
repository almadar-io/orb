## What this file is for
Lines: 1-6
This file lists a grant set as atoms and finds the entries a host cannot honor. It belongs to the os_grants module in the host part of the base crate of orbital-core. The line use super::star imports everything from the parent module, so OsGrants, GrantAtom, EntryProblem and the grant types for fs, exec, net, env, stdio, sys, desktop, credentials, dev, mem, kernel, ffi, gpu and kv are defined elsewhere. The file adds two methods to OsGrants through an impl block placed outside the type's own file, which Rust allows inside the same crate.

## Splitting a grant set into atoms
Lines: 7-180
The method atoms turns a grant set into a Vec of GrantAtom, where each atom is a grant set of its own with one mode or one kind. It starts with an empty vector and loops over each category of grants. For every fs entry it loops again over the modes, and pushes a GrantAtom with a path such as fs[0], a label for messages built with format and the Debug formatting, and an OsGrants value holding just that one mode.

The recurring idiom is struct update syntax: an OsGrants literal names the one field it sets and then adds dot dot OsGrants::default(), which fills every other field with its default. The star of the method is therefore a long run of similar loops: fs, exec, net, env, stdio, sys, desktop, credentials, dev, mem, kernel, ffi, gpu, the key-value stores held in a map, and then the three anchored categories fs, net and exec. A mode or kind is Copy, so it is dereferenced with a star, while strings are cloned.

Splitting a set into atoms lets a caller test each single permission on its own, for example to check which parts of a requested set a host would refuse.

```mermaid
flowchart LR
A[OsGrants] --> B[atoms]
B --> C[GrantAtom]
C --> D[path and label]
C --> E[one entry grants]
```

## Finding entries that can never match
Lines: 182-342
entry_problems returns a Vec of EntryProblem for entries that cannot match anything. It creates a closure named problem that captures the output vector mutably and pushes a new problem, so each rule below is one short call. A closure that mutates captured state must itself be declared mut, which it is.

The checks go category by category. An fs entry needs an absolute glob without parent segments and at least one mode. A kv store name must be made of letters, digits and a few punctuation characters. An exec entry must be one command name, or an absolute path without parent segments or glob characters. A net entry must be host and port, and a host pattern may use only a leading wildcard label with at least two literal labels after it; the match uses an arm with a guard. A dev target must parse with dev_target, a mem target with mem_target, and an arena target cannot grant the atomic kind. A gpu target must parse, must have a kind, and may not appear twice, found by slicing the vector up to the current index. A kernel target must parse, and each kind must be one that target grants. An ffi entry needs a library, a symbol without whitespace, a signature that parse_ffi_signature accepts, and no duplicate pair. An env name cannot contain an equals sign.

For the anchored categories it defines a second closure, anchor_problem, which matches on the anchor and uses a guard to flag a bad environment variable name. It then checks anchored fs, exec and net entries, including the net host and port parts in a small loop over an array of references.

```mermaid
flowchart LR
A[entry_problems] --> B[valid_glob and valid_name]
A --> C[dev_target and mem_target]
A --> D[gpu_target and kernel_target]
A --> E[parse_ffi_signature]
A --> F[anchored checks]
```

## How the crate uses it
Lines: 343-343
The host and the static checker, in other files of this module, call entry_problems to report entries that grant nothing, and call atoms to look at one permission at a time. The helper functions named here live in other files of the module: anchors.rs, gpu.rs and ffi.rs among them.
