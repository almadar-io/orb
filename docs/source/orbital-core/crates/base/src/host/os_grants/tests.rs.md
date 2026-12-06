## What this file is for
Lines: 1-24
This is the unit test file for the os_grants module in the base crate of orbital-core. It is declared inside the module with the usual cfg(test) pattern, so it can reach private items through use super::* and through the requirements submodule, where ffi_need, gpu_need, kernel_need, mem_need and need_of live. Everything it tests is defined elsewhere: OsGrants, the grant entries for each family, OsRequirement, the operator table behind OsOp, and the static checker that produces OsGrantFinding values.

The idea under test is a closed-by-default permission model. A program declares what the operating system may do for it (files, commands, network, environment, devices, memory, GPU, kernel calls, foreign functions) and every call the program makes must be covered by one of those grants. The tests check three things: the matchers that answer whether a need is allowed, the code that derives a need from the arguments of a call, and the static pass that compares the two across a whole program.

The top of the file defines small helpers. findings runs the static checker and unwraps its result, fs_grants builds a one-entry file grant, and allows asks the grant set a yes or no question for a path and mode. Helpers are plain functions, so each test builds its inputs from a few lines instead of repeating struct literals.

The Rust idea here is modules and visibility. A child module named tests sees its parent's private functions, which is why these tests can call internals directly and still live in a separate file.

```mermaid
flowchart LR
A[Grant entries] --> B[Matchers]
C[Call arguments] --> D[Requirements]
D --> B
B --> E[Allow or deny]
D --> F[Static check]
A --> F
```

## Filesystem globs and path rules
Lines: 25-187
The first test, empty_grants_deny_everything, loops over every enum variant for each family and asserts that a default OsGrants allows none of them. It iterates arrays of enum values such as FsMode, NetKind, StdioKind, SysKind and DesktopKind, which shows how a for loop over an array by value works on Copy types.

The next tests pin down the glob language for files. A double star glob allows its whole subtree and the directory itself but not a sibling that shares a prefix. Dot-dot segments are collapsed before matching and any climb above the root is refused. A relative path is always denied, and a relative or dot-dot glob matches nothing. Modes are granted only when listed, and the modes of one grant never leak to another glob. A single star stays inside one path segment, a question mark is exactly one character, a double star in the middle spans any depth including none, and doubled or trailing slashes do not change the answer.

Many assertions are written in pairs: a positive case and a control case that differs in one detail. The control messages are passed as the second argument of assert, which is a macro that formats a custom failure message from its trailing arguments.

## Exec, net, env, stdio, sys, desktop, device, memory and GPU grants
Lines: 188-538
Exec grants are tested as exact strings, so a trailing space, a full path or a different case is a different command. Net grants are a host, a port and a kind. Host matching ignores case, ports and kinds must match, and a longer host name does not match a shorter grant. IPv6 literals in brackets work, and malformed entries such as a missing port or a non-numeric port are ignored by the matcher rather than matching anything.

The device tests parse grants from JSON with from_json_value and serde_json::json. A dev grant names either an mmio window as base plus size or an irq line. The tests probe the boundaries: the last word of the window is allowed, one byte past it is not, and an irq grant for one line does not cover another. Entry problems report a bad target by its path in the grant, such as dev[0].

Memory grants name an arena or shared target with a decimal byte bound. Creating an arena is bounded by that bound, freeing needs its own kind, and atomics need a shared target. The mem_need function turns the arguments of an arena creation into an OsRequirement, and a computed capacity returns Err with the argument index. GPU grants name a device bound and kinds open, compute, render and readback. gpu_need reads a literal command list and asks for compute, render or readback only for commands present, once each. A union of two grants merges kinds for the same target, and covers reports what a held grant does not contain.

The Result<Vec<OsRequirement>, usize> shape that appears in these tests is the language idea to notice: success carries the list of needs, and failure carries the position of the first argument that is not a literal.

```mermaid
classDiagram
OsGrants --> FsGrant : fs
OsGrants --> NetGrant : net
OsGrants --> MemGrant : mem
OsGrants --> GpuGrant : gpu
OsGrants --> KernelGrant : kernel
OsGrants --> FfiGrant : ffi
```

## Kernel and foreign function grants
Lines: 539-738
A kernel grant is either apply with an exact operator name, apply with a namespace star such as math/star, or one of the named targets queue, introspect and guest. Each target admits only its own kind. The tests check that a namespace does not match a longer namespace name, that a bare symbol like plus is an exact name, and that malformed targets such as a double star or a star in the middle are entry problems. kernel_need reads the literal operator name of a call and returns Err for a computed one.

The foreign function section tests parse_ffi_signature, which accepts a closed grammar: a parenthesised list of parameter types, an arrow, and a return type. Types are widths of numbers plus ptr and mutptr, void is allowed only as a return, and there is a limit named FFI_MAX_PARAMS. The test loops over a list of refused strings and asserts is_err for each, and checks that the error text names the offending type. An FFI grant matches the exact library and symbol, returns the granted signature, and duplicates in the same library are entry problems. The test for ffi_need shows a deferred library, a config value checked later by the host, contributing no requirement.

Closures such as never and need appear throughout. They are local closures that capture nothing or a little, and they stand in for the predicate that decides whether an argument is deferred to configuration.

## Device calls and literal target lists
Lines: 739-930
Device calls turn operator arguments into needs: reading mmio at a base, offset and width, writing it, waiting on an irq and acknowledging it. A computed offset gives Err with the index of the bad argument. os_requirements_deferring takes a predicate that marks config-rooted arguments as host-checked and gives an empty list for them.

The grants_deserialize test shows the documented JSON spellings, including kebab-case names like power-state, and that an unknown sys kind is rejected. A local function call wraps os_requirements for an operator and a JSON list of arguments.

Then come the pick-from-a-literal-list tests. When the program chooses a target with array/nth over a literal list and a computed index, the call needs every element it could pick. This lets a program say which of several commands it might run without naming one. The mixed-list test covers elements that are plain strings and anchored objects, and a knob list wrapped in a let that reads its own binding back is treated as the same static list. A let that does not read the binding back is not static, so the test expects Err. A literal index picks only one element, and an out-of-range index needs nothing.

## Spawn, glob, handle calls and the wire shape
Lines: 931-1233
File calls need their literal path in the mode the host will check: read, write, remove and create for a rename, meta for chmod. Open reads its modes from the flag string. Spawn needs the command, the working directory as a read, and each inherited stream, and an env entry whose value is null inherits the host value and so needs that env grant. A literal value inherits nothing, except that setting PATH still needs the PATH env grant. A glob needs read on its literal directory prefix.

Handle calls such as close, pid and current-exe need nothing, while hostname needs the identity kind of sys. The test for the wire shape checks that every OsRequirement variant serialises to a tagged object with a need field and round-trips through serde, and that a missing field or an unknown tag fails to decode. This is serde's internally tagged enum representation.

allows_is_the_one_dispatch shows OsGrants::allows as a single entry point that delegates to the matcher of whichever family a requirement belongs to.

```mermaid
sequenceDiagram
participant T as Test
participant R as os_requirements
participant G as OsGrants
T->>R: op and literal args
R-->>T: list of needs
T->>G: allows need
G-->>T: true or false
```

## Orbital level grants, atoms and entry problems
Lines: 1234-1421
An orbital holds the app-level grants plus its own, while the program holds their union. This follows the schema: the test builds an OrbitalSchema from JSON and calls orbital_os_grants, program_os_grants and os_grants_of. An egress origin in the schema grants no raw socket, so an HTTP allowlist never becomes a network grant.

A table test checks that every kind name matches its serde spelling by serialising each enum value and comparing it to the name method, and that the ALL constants have the expected lengths. The atoms method splits a grant set into single-mode, single-kind pieces, so each atom allows only itself, which is how the static pass later reports an unused entry.

entry_problems names every shape that cannot match, each with a path like fs[0] or net[1]. Anchored grants begin at the next test: a glob that starts with a tilde or dot slash is rooted at the user's home or at the start directory, and matches only paths written under the same anchor. A path that climbs out of an anchored tree is refused.

## Anchors resolved by a host
Lines: 1422-1732
OsAnchors holds the facts a host knows: home, start, exe_dir, exe and a boot snapshot of environment variables called EnvSnapshot. The test for fs_allows_at shows a host asking about an absolute path through its anchors, and an anchor the host does not know grants nothing. expand turns an anchored string into a real path, returns None for an absolute or bare relative path, and returns Err for an anchor it cannot place.

Anchored grants live in their own struct, AnchoredGrants, with fs, exec and net lists. They match nothing until resolve_anchors runs. That method returns a new OsGrants and a list of problems, which is a tuple return. An env anchor takes its value from the boot snapshot, a trailing slash is normalised, an exec anchor with no path names the command itself, and anchors that are unset, relative or contain a glob character grant nothing and are reported with messages like unset or not an absolute path.

One test covers the optional override rule: an unset env anchor is silent when the program declares a home entry with at least the same modes. The assertions then flip one condition at a time, fewer modes, a non-home entry, no entry, to show that each case is reported again.

```mermaid
stateDiagram-v2
Anchored --> Resolved : host resolves
Anchored --> Reported : unset or unusable
Resolved --> Allowed : path matches
Reported --> Denied : grants nothing
```

## Boot snapshots, round trips and anchored needs
Lines: 1733-2053
A variable set after boot never moves an env anchor, because the snapshot was taken once. The test sets a process variable with std::env::set_var, resolves, then removes it. It also checks that the Debug output of the snapshot names variables only, so a secret value never appears in logs.

Anchored entries serialise under an anchored key, round-trip through JSON, split into atoms with labels such as fs exe-dir and exec env ORB_BUN_PATH, and are idempotent under union. The bad-shape test lists eight entry problems in order, including absolute globs, parent-dir globs, an empty mode list, and an env name containing an equals sign.

An anchored path argument produces FsAnchored for a literal path and FsAnchoredTree for a computed one. A concat with a literal directory prefix needs the tree under that directory, and a fully computed path needs the whole anchor tree. A grant on another anchor never covers it. The glob variants follow the same rule, with the tree rooted at the literal prefix before the first wildcard, and a glob that climbs above its anchor is never covered.

## Anchored spawn, net anchors and the operator table
Lines: 2054-2488
Narrow anchored globs such as star star slash star dot lolo cover a computed path, because the host enforces the glob on the resolved path. Spawn takes an anchored command and cwd, and a command is never computed. anchored_arg_positions and anchored_net_args tell the checker which argument positions may hold anchors.

every_os_operation_reads_its_needs_from_the_operator_table walks OsOp::ALL. For each operation it asks os_grant_needs for the list of OsGrantNeed values, matches on the variant to gather argument positions, and asserts each position is below the operation's max_args. The match is exhaustive over variants, so adding a new need kind forces an edit here. The test also lists exactly which operations need nothing, the handle and clock calls.

The net anchor tests cover listening on a host and port taken from environment variables. A NetPart is either a literal or an anchor, and a literal host does not satisfy an env host grant. A comment names the gap code G-ORBITAL-CORE-228 and explains that an unset env host is an optional override when a plain grant gives the same port and kinds.

## Net resolution, path resolution and tree coverage
Lines: 2489-2689
An anchored net grant resolves at boot. Both parts must be set and a port must parse as a number, otherwise it grants nothing and is reported. A shapes test lists four bad anchored net entries by path. resolve_path turns an AnchoredPath into a string under its anchor, treats a single dot as the anchor itself, and refuses a home form, a climb, an absolute path or an unset variable.

The concat tests use a helper that builds a str/concat expression as an SExpression::Array. A concat with a literal directory prefix needs an FsTree, and a concat that starts with a computed piece is Err. A tree is covered only by a double star grant that contains its root, and normalisation collapses dot-dot before comparison.

The decode tests show that an unknown family or field is refused, which is serde's deny_unknown_fields behavior, and that known ones still parse. The host pattern test shows a leading star label that matches exactly one label at its port, ignoring case, and refuses an extra label, a trailing dot, or a suffix attack such as the pattern host followed by another domain.

## The static check module
Lines: 2690-3000
A nested module named static_check holds tests of os_grant_findings. Helpers build orbital JSON with a single trait and transition, then program and one run the Written pass, while final_of runs the Final pass. Two passes exist: the written pass looks at an atom alone, and the final pass looks at the composed program with config knobs resolved.

WGSL tests are guarded by cfg(feature = wgsl). A valid literal shader gives no finding, an invalid one gives ShaderInvalid with the compiler's message, a config-fed shader is checked once in the final pass, a source that begins with an attribute is read as a binding and skipped, and a computed source is not checked. The bound helper then builds a trace through gpu/shader-create, gpu/pipeline-create and gpu/bind-group-create. A mismatch reports binding numbers the entry point uses but the entries omit, or entries it does not use, or a resource of the wrong kind. When a pipeline arrives by an emit or a computed set, the checker leaves it to the run-time check.

Then the core finding codes begin: a call outside the grants is Missing, with the grant text a user should add.

```mermaid
flowchart LR
A[Written pass] --> C[Findings]
B[Final pass] --> C
C --> D[Missing]
C --> E[Unused]
C --> F[TargetNotStatic]
```

## Missing, unused and pattern findings
Lines: 3001-3400
A statically false guard needs no grant, and its grant is unused only in the final pass. A dynamic host is covered only by a host pattern grant at its port, and the report text for a missing one is a suggested grant string. A literal pattern host in a connect call is covered only by the same pattern. A malformed pattern, such as star dot com, a star in the middle, or no port, is an EntryInvalid finding, and well-formed ones are not.

Knob-gated calls are decided by the finished program. A grant behind a gate that the defaults leave dead is reported unused only after composition. Grants are per orbital, and the app-level entries reach every orbital. A computed target is TargetNotStatic with the argument number, a handle is fine, a config-rooted target is deferred, and a concat with a literal directory is covered by a tree grant.

Entries no call uses are Unused, entries that match nothing are EntryInvalid, and an app entry is used if any orbital uses it. Anchored calls are covered by anchored grants, and a deferred anchored path uses a grant only through its literal prefix. Findings carry an optional via field of kind OsGrantVia, such as Config, to say the value came from a knob.

## Config fed targets in the final pass
Lines: 3401-3600
The final pass decides config-fed values by their value. A config dir that points inside the grant is covered, and one that points outside is Missing with via Config. A spawn cwd built from a config knob is decided the same way, and a knob with no value is reported with ConfigUnresolvable. Config prefixes of a concat follow the same rule.

A comment names G-CROSS-764: a kv store named by a knob whose value is the empty string names no store, so no kv grant is needed for it, while a named store is Missing. A knob-fed exec target is deferred to the composer in the written pass and checked against the composer's exec grants in the final pass, including defaults that were left unchanged.

The let-wrapped knob helper knob_let builds the let form that the lowering gives a knob value, so the checker has to read through it. The tests assert that host and port values behind a let are checked by value, that a dynamic host with a let-wrapped port is covered by a pattern grant at that port, and that every element of a let-wrapped list is checked, with a Missing finding naming the one entry that is not granted.

## Pruning composed grants
Lines: 3601-3811
A knob target that takes every value of its config is checked for each one. prune_composed_unused_grants removes a grant that composition copied onto an orbital when none of that orbital's calls uses it. The pruned helper builds a schema, passes a map of authored grants, and calls the function with a mutable reference to the schema, a borrow that the function alters in place. grants_of returns an Option borrowed from the schema, with an explicit lifetime parameter that ties the result to the schema reference.

The tests cover several rules. A composed gpu grant stays whole where the submitted commands are computed, but a literal command list keeps only the kinds it names. A composed grant lands only on the orbital whose call uses it, so the holder keeps its env grant and loses an unused vendor net grant, and the bystander ends with no grant at all. Two orbitals that both hold calls keep their own. A grant the program wrote itself on an orbital stays, so the Unused finding still reports it. A composed sys grant stays only where a call may use it.

The final cluster is about self-signal. os/kill of a pid held in data uses the self-signal grant, so the grant is not unused, and a kill of a literal pid does not.

## Decoding, tables and homes
Lines: 3812-4010
Outside the module, the tests return to the top level. An unknown fs mode is refused on decode. The report test builds an OsGrantFinding and wraps it in OsGrantsReport, serialises it, and asserts that codes and via print in kebab case, that absent optional fields are absent keys, and that it reads back equal. An unknown via value is refused.

OsGrantTable keeps a grant set per orbital. register takes a schema, allows takes an optional orbital name and a requirement, and an unnamed or unregistered orbital holds the app level alone. declared returns the union for reports.

usable_home takes an Option of OsString and returns a path only when it is absolute, non-empty and free of glob characters, so a weird home leaves the tilde anchor unavailable and expand reports no home directory. Exec entries must be a bare name or an absolute path, the exe anchor names the running binary and takes no path, a spawn that sets PATH needs the PATH env grant, and exe_path refuses a relative executable.

The Windows-aware tests at the end use host_rooted and rooted to render a drive-headed anchor both as the host names it and as a rooted glob.

## Platform paths, narrowing and how the crate uses this file
Lines: 4011-4133
Platform paths are tested with cfg(unix) and cfg(windows) attributes. On posix, normalized_segments collapses dot-dot and refuses a climb above the root or a relative path. On Windows, a drive letter becomes the first segment in upper case, a verbatim prefix is stripped, and UNC and device paths and drive-relative paths are refused. Only one of the two tests is compiled on a given platform.

The last tests cover guest grants. covers returns Ok when the asker holds everything a guest asks for, otherwise Err with a list of missing entries, in family order. A glob that the asker cannot be shown to contain is not covered, including any guest glob with dot-dot. narrow keeps only what the asker holds of each declared grant, and a comment records an owner ruling of 2026-11-24: a guest keeps the worklist grant its own program declares, since queue reordering only touches that guest. Other kernel grants that reach past the guest are dropped. union adds without duplicates. A computed gpu command list may use every command kind, which os_possible_uses reports.

None of this code is called by the rest of the crate. The file is only compiled in test builds, and it protects the behavior of the matchers, the requirement derivation, the anchor resolver and the static pass used by the validator, the kernel and the shells.
