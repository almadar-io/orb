## What this file is for
Lines: 1-14
This is the root file of the os_grants module in the host part of the base crate of orbital-core. It holds a program's os grants: closed by default, so a program may do only what it declares, and matched by pure total functions, meaning functions with no side effects that give an answer for every input. The native answerer re-checks them after resolving real paths, and the validator reads the same data. Besides declaring the grant types, the file lists the child modules and chooses what the module re-exports.

The imports are conditional. The OsError types are used only with the std feature, as are the path types Component, Path and PathBuf. OsOp, SExpression, Value, the serde traits and BTreeMap are always imported. The children use super::star to reach these names, which is why they do not repeat imports.

## Kind enums and the named_kinds macro
Lines: 16-170
FsMode, KvMode, NetKind, StdioKind, SysKind and DesktopKind are plain enums of the kinds of access a grant can give. Each derives Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize and Deserialize, with the serde attribute rename_all kebab-case so the wire form is lower case with hyphens. A cfg_attr line adds TypeScript export when that feature is enabled. Some variants carry doc comments recording owner rulings, such as the self-signal and process-signal kinds of sys.

named_kinds is a declarative macro. Its pattern takes a type name and a braced list of variant to name pairs, and its body expands to an impl block with a constant slice ALL and a method name that matches each variant to its spelling. It is invoked for MemKind, KernelKind, FsMode, KvMode, NetKind, CredentialKind, DevKind, StdioKind, SysKind and DesktopKind, so the spelling lives in one place. CredentialKind has a single variant, Admin, for the raw credential store operators. DevKind, MemKind and KernelKind describe device, memory and kernel calls, and KernelKind notes which variants apply to the guest target only.

```mermaid
flowchart LR
A[named_kinds macro] --> B[MemKind]
A --> C[KernelKind]
A --> D[FsMode]
A --> E[7 more kinds]
```

## What an operation needs from the grants
Lines: 172-233
OsGrantNeed is an enum that the operator table declares for each os or kv operation: which access it needs and which positional arguments hold the path, host, store or line. Its serde attribute tag kind makes it an internally tagged enum, so the JSON carries a field named kind that selects the variant. Variants have named fields of position numbers and some optional fields with default. Reading the literal arguments, anchors and glob matching are the kernel's job, as the comment says.

os_grant_needs reads the needs from the installed operator table and panics with a message if the table declares none. try_os_grant_needs does the same for a running kernel and returns a typed LanguageDataError instead, using ok_or_else.

## The grant structs and their targets
Lines: 235-397
FsGrant, NetGrant, DevGrant, MemGrant and KernelGrant are structs that pair a glob or target string with a list of kinds. Each has deny_unknown_fields, so a mistyped field is an error. DevResource is a tagged enum for the resource a call touches. DevTarget, MemTarget and KernelTarget are enums for what a target string names, and a function parses each: dev_target reads mmio base plus length or an irq line, with decimal or hex numbers via from_str_radix, and uses checked_add to reject overflow; mem_target reads arena or shared with a positive decimal byte count; kernel_target reads queue, introspect, guest or apply with a pattern. Each returns an Option, where None means a malformed target.

KernelTarget has methods: grants_kind says which kinds a target may carry, kind gives its own kind, and covers says whether an apply pattern covers an operator name, with a namespace wildcard form.

```mermaid
classDiagram
KernelTarget <|-- Apply
KernelTarget <|-- Queue
KernelTarget <|-- Introspect
KernelTarget <|-- Guest
```

## Anchored grants and OsGrants
Lines: 399-548
GrantAnchor is an enum: Exe, ExeDir, Cwd or Env carrying a name. Its label gives the .lolo spelling. AnchoredFsGrant, AnchoredExec and NetPart, which is either a literal or an anchor, and AnchoredNetGrant describe entries whose root is resolved when the host boots. AnchoredGrants gathers the three and matches nothing until a host resolves them into plain entries. Its serde attributes default and skip_serializing_if with Vec::is_empty keep the wire form small.

OsGrants is the central struct. It holds a list for each category: fs, exec, net, env, stdio, sys, desktop, dev, mem, kernel, ffi, gpu, credentials, a map for kv, and the anchored grants. It derives Default, and the struct-level serde attribute default makes every missing field its default, so the default value grants nothing. The ts attributes with the as keyword make the TypeScript fields optional.

## Child modules and re-exports
Lines: 550-577
The file declares its child modules: matching, anchors, entries, ffi, gpu, requirements, static_check, table, and gpu_bindings only when the wgsl feature is on, and a tests module for the test build. A private use of matching::star and anchors::star lets sibling files reach their helpers through the parent. The pub use lines choose the module's public face: OsGrantTable, the gpu and ffi types, the findings of the static check, the functions covers, narrow, narrow_program_grants and union, the anchor types, and the requirements functions.

Elsewhere in the crate, the kernel, the validator and the host shells use OsGrants and these functions; the child files named here contain the matching, resolving, checking and requirement code.
