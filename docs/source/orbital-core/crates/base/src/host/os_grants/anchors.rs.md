## What this file is for
Lines: 1-74
This file belongs to the os_grants module of the host part of the base crate of orbital-core. A program declares grants for the os operations it may use, and some of those entries are anchored, which means written against a place the host decides, such as the home directory, the start directory, the executable's directory or an environment variable. This file holds the grant atoms, the problems an entry can have, the types that describe what a host anchors to, and the code that resolves anchored entries into plain absolute grants. The line use super::star pulls in everything defined in the parent module, so types such as OsGrants, GrantAnchor and FsGrant are defined elsewhere, in mod.rs.

GrantAtom is a struct that holds one declared entry as a grant set of its own, with a path such as fs[0], a label for messages and the grants. EntryProblem is a struct with a path and a message, for an entry whose shape can never match anything. valid_glob and valid_relative are small private checks, visible to the parent module through pub(super), which makes an item visible one level up only. EnvSnapshot wraps a BTreeMap of the process environment as it was when the host booted, so a variable set later never moves a grant. Its Debug implementation is written by hand and prints only the names, using debug_set, so values are never leaked into logs. Its methods build it from process variables with filter_map and the question mark operator on Options, read a variable, list pairs with impl Iterator in the return type, and overlaid, which makes a copy with changes applied for a guest.

```mermaid
flowchart LR
A[EnvSnapshot] --> B[OsAnchors]
C[ToolPaths] --> B
B --> D[resolve_anchors]
E[EntryProblem] --> D
```

## OsAnchors and tool paths
Lines: 76-246
Many items here carry the cfg attribute feature std, so they exist only when the std feature is on. OsAnchors is a struct with optional home, start, exe_dir and exe paths, an EnvSnapshot, and a ToolPaths cache. A host without one of them grants nothing under that anchor. ToolPaths wraps an Arc of a Mutex of a BTreeMap from a command name to a Result of a path or an error string, so it can be cloned cheaply and shared. A name resolves the first time it is asked and keeps its answer, found or not. Its Debug and PartialEq implementations are written by hand: equality is true when the two share the same Arc, or when their contents are equal. Locking uses unwrap_or_else with PoisonError::into_inner, which recovers the data when a thread panicked while holding the lock. An empty impl of Eq says the manual PartialEq is a full equivalence.

is_executable_file reads file metadata and, on unix, checks the execute bits, using a cfg block per platform. usable_home accepts only an absolute UTF-8 path with no glob character. OsAnchors::of_process reads HOME, or USERPROFILE on Windows, the current directory and the executable once. anchor_segments turns a GrantAnchor into the list of path segments it names, with a match that returns errors in text for an unknown directory, an unset variable, a non-absolute value or a glob character that would widen the grant. resolve_tool searches the boot PATH for an executable and stores the answer using the entry API with or_insert_with. declared_tool, exe_path, expand and forms answer related questions, with forms producing the home and start spellings of a path.

## Validating and rooting paths
Lines: 248-274
valid_absolute_command and valid_name are small string checks: an absolute command path has no glob character and no parent segment, and a name is non-empty with no whitespace or control character. rooted and host_rooted build a rooted path from segments. host_rooted notices a Windows drive segment, using a slice pattern on the bytes with a guard, and so produces a path with the drive or a leading slash, then appends an optional rest.

## Resolving anchored grants
Lines: 276-388
An impl block adds methods to OsGrants. home_entry_stands_in and plain_net_stands_in describe the case where an environment variable is unset but the program also declared a plain grant that serves as the default, so no problem is reported. resolve_anchors is the main function. It walks the anchored fs, exec and net entries by index, and for each it validates the shape, resolves the anchor through OsAnchors, and either adds a plain absolute grant to a collection called added or pushes an EntryProblem. It returns a tuple of the resolved OsGrants and the problems, so a host can report them. Match arms with guards express the special cases. The plain exec entries are then resolved through the PATH and the union of everything is formed. add_canonical_twins records a second copy of each fs grant on the canonical symlink-resolved path, so a host that checks the real path still finds the grant.

```mermaid
sequenceDiagram
participant Host
participant OsGrants
participant OsAnchors
Host->>OsGrants: resolve_anchors with anchors
OsGrants->>OsAnchors: anchor_segments, net_part, resolve_tool
OsAnchors->>OsGrants: segments or reason
OsGrants->>Host: plain grants and problems
```

## Anchored paths in call arguments
Lines: 390-508
canonical_glob finds the literal directory prefix of a glob, asks the file system for the canonical path of the deepest ancestor that exists with a loop, appends the rest and returns it only when it differs from the original. AnchoredPath is a struct holding an anchor and an optional relative path, written in a call as an object with anchor and path. relative_segments collapses dot and dot-dot segments and returns None for an absolute or home form or a path that climbs above its anchor, using the question mark on pop. anchor_from_value and anchor_from_sexpr turn a runtime value or a source expression into a GrantAnchor; the source form refuses a binding, since a name that starts with an at sign is not a literal. anchored_keys is generic over a key type bounded by AsRef of str with a lifetime. AnchoredPath::from_value and anchored_sexpr read the argument, the latter returning a Result of an Option so that not an anchored object, and an anchored object with a bad anchor, are distinct.

## Net parts and exec entries
Lines: 510-592
resolve_path resolves an AnchoredPath to an absolute path on this host. net_target formats a host and port, with brackets for an IPv6 host. anchored_net_problem checks an anchored net entry with a local closure called part, and refuses entries that anchor nothing, ports that are not numbers, anchors other than env, and entries with no kind. net_part reads the text of a net part from a literal or an env anchor. anchored_exec_label and anchored_exec_problem describe and check anchored exec entries.

The rest of the os_grants module, in files such as mod.rs, matching.rs and static_check.rs, uses these types and functions to resolve declared grants and to report problems; those files are defined elsewhere.
