## What this file is for
Lines: 1-57
This file works out what an os call requires from its literal arguments, and whether the grants allow it. It belongs to the os_grants module in the host part of the base crate of orbital-core. The line use super::star imports the grant types from the module root. The operator table says which arguments of each operation name a path, host or similar target, through the OsGrantNeed type defined in the parent file. This file reads the literal arguments of a call site against those declarations and produces requirements.

OsRequirement is an enum with a variant for each kind of thing a call can need: Fs with a path and mode, FsTree for every path under a root, FsAnchored and FsAnchoredTree for paths written against an anchor, Exec, ExecAnchored, Net, NetPattern and NetAnchored, Env, Stdio, Sys, Desktop, Kv, Dev, Mem, MemShared, Kernel, Ffi and Gpu. The doc comment on each variant states which grant covers it. The serde attributes are unusual: remote equals Self with a tag attribute makes serde generate inherent functions named serialize and deserialize on the type, and two hand-written trait implementations then call them. The deserializer goes through a helper, deserialize_via_value, defined in the json_value module. This is the pattern for customizing how a type is read while keeping the derived logic.

Two small constructors, inherited_env and spawn_env, say what an environment entry of a spawn needs: the variable's grant when the child inherits it, and for PATH also when the call sets it.

```mermaid
flowchart LR
A[OsGrantNeed] --> B[need_of]
B --> C[OsRequirement]
D[OsGrants allows] --> C
```

## Does the grant set allow it
Lines: 73-120
allows is a method on OsGrants that takes an OsRequirement and returns a bool. It is one match with an arm for every variant. The arms for file paths exist twice, one under cfg feature std that calls fs_allows or fs_tree_allows and one under the no-std build that always returns false, an example of conditional compilation inside a match. Other arms call the allow methods defined in matching.rs, such as exec_allows, net_allows, env_allows, kv_allows and gpu_allows, and anchored requirements compare the anchor and match a relative glob. Because the match covers every variant, adding a new requirement forces a decision here.

## Literal readers
Lines: 122-257
Deferred is a type alias for a reference to a dyn Fn closure that tells whether an argument is deferred, meaning the caller cannot read it yet and so it contributes no requirement. literal returns the text of a string argument that is not a binding, which is a string not starting with an at sign. It returns Ok of None for an absent or deferred argument and Err with the argument index for a computed one, so the caller can report which argument was not a literal. literal_port and literal_int do the same for numbers, checking that a number is whole and in range before casting.

mmio_need, irq_need, mem_need, kernel_need, ffi_need and gpu_need each build the requirements for one kind of need. They read their arguments with these helpers and use the question mark operator to pass on an Err. gpu_need reads a literal list of command objects and collects one requirement per kind of command, without duplicates.

## File targets and anchored paths
Lines: 259-366
concat_static_prefix looks at a str/concat expression and returns the leading pieces that are known before the call runs, cut after the last literal piece ending in a slash, so a computed tail is always bounded by a directory. It returns a borrowed slice of the expression with a lifetime tied to it.

FsTarget is a private Clone enum: Exact, Tree, AnchoredExact and AnchoredTree. anchored_target decides the target of an anchored path argument; a string literal is exact, a concatenation is the tree under its literal directory, and a computed path is the anchor's whole tree. map_while keeps the leading literal pieces. fs_target reads an argument into a target, using map_err with an empty tuple pattern to turn an error into the index. fs_requirement and fs_need turn a target and mode into an OsRequirement.

## Net, glob and spawn needs
Lines: 368-510
net_need handles host and port. A local closure called anchored_part recognizes an env-anchored object. If neither part is anchored it reads a literal host and port into a Net requirement, or a NetPattern if the host is computed but the port is a literal. If one is anchored it builds NetAnchored. glob_prefix cuts a glob at its first wildcard segment, and anchored_glob_need does the same for an anchored glob. open_modes maps open flags to modes, for example write flags and a plus sign mean read as well.

spawn_needs reads the command, as an anchored command or a literal, then walks the options object with a match on a tuple of the key text and the value. It adds requirements for a cwd as a file read, environment entries, and stdio entries set to inherit. A match arm with a guard handles deferred values.

```mermaid
sequenceDiagram
participant Validator
participant os_requirements
participant need_of
Validator->>os_requirements: op and args
os_requirements->>need_of: each OsGrantNeed
need_of->>os_requirements: requirements or arg index
os_requirements->>Validator: list or first computed index
```

## The public entry points
Lines: 512-647
os_requirements takes an operation and its positional arguments and returns the requirements or the index of the first target argument that is not a literal. It calls os_requirements_deferring with a closure that always says false. The deferring version supports callers that check a program before every target is known. It also expands an argument that picks from a literal list, found by literal_list_pick, into each possible choice, building the combinations with flat_map and a move closure, and unions the requirements of every expansion without duplicates.

anchored_arg_positions and anchored_positions_of say which arguments may be written as an anchored path. requirement_target_positions lists every argument that names what a grant is checked against, using a match over all OsGrantNeed variants so that a new variant must be handled, and sorts and dedups the positions.

## Resolving anchored arguments
Lines: 649-733
anchored_net_args and anchored_net_of find the host and port positions that may be env anchors. resolve_anchored_args, only with the std feature, rewrites the arguments of a call so that every anchored path, command, spawn cwd and env-anchored host or port is replaced by what it names on this host. Then the grant check runs on the plain value against the boot-resolved grants. It builds closures, refuse, unset and path, that return OsError values with the kinds Denied, NotFound or Unsupported. An env anchor that is unset is reported as not found, since the target is absent and not refused. It copies the args with to_vec, edits by index, and resolves a bare command through the boot tool paths.

## Possible uses and the dispatcher
Lines: 735-827
kv_need reads a store name. os_possible_uses reports grants a call may use without requiring them, for self-signal and process-signal when a pid is not a literal, and for gpu command kinds when a command list is built from data. The unused-grant analysis reads it, and a requirement is never derived from it. requirements_of loops over the table's needs for an operation, and need_of is the dispatcher: a match with one arm per OsGrantNeed variant that calls the helper functions above.

The static_check.rs file in this module and the hosts, defined elsewhere, call os_requirements and allows to decide whether a program's calls are covered by its declared grants.
