## What this file is for
Lines: 1-34
This file does path, glob and target matching in the os_grants module of the host part of the base crate of orbital-core, and answers what a grant set allows. The line use super::star imports types such as OsGrants, FsMode, NetKind and the other grant types from the parent module, so they are defined elsewhere. Most functions are marked pub(super), which makes them visible to the parent module and its children but not to the whole crate.

normalized_segments takes a Path and returns the absolute path as a list of strings split at slashes. It drops current-directory parts and collapses parent-directory parts. It returns an Option, where None means the path is relative, has a segment that is not UTF-8, climbs above the root, or has a platform prefix other than a drive letter. It loops over path components, which is a Rust enum, and matches each variant: RootDir, CurDir, ParentDir, Normal and Prefix. The match arm for the prefix uses an or-pattern with a guard. The question mark operator on to_str returns None for a bad segment. The final rooted.then_some turns a boolean into an Option.

## Glob matching and anchors
Lines: 36-131
segment_matches matches one pattern segment against one text segment as slices of chars. It is recursive and uses split_first, which splits a slice into its first element and the rest, so the code is a match on a slice rather than on an index. A star tries every possible skip, a question mark consumes exactly one character, and any other character must be equal. segments_match applies the same idea across path segments, where a double star segment matches any number of segments.

Anchor is a small enum: Root, Home or Start. anchor_of reads a text prefix, tilde slash for home, dot slash for start, and a slash for root, with a chain of if let and else if. anchored_segments normalizes an anchored path, collapsing parent parts under the anchor and refusing one that climbs out. glob_matches checks that a glob has the same anchor as the path and then compares segments, refusing a glob with parent parts.

```mermaid
flowchart LR
A[anchor_of] --> B[anchored_segments]
B --> C[glob_matches]
C --> D[segments_match]
D --> E[segment_matches]
```

## Relative globs and hosts
Lines: 133-203
relative_glob_matches matches an anchor-relative glob against a relative path after validating it with valid_relative. relative_glob_reaches_under asks whether a glob could match some path strictly under a directory, used so a computed path under a root is accepted statically and the host checks the real path later. It keeps a slice of the pattern and walks down it, advancing the slice variable, which shows how a borrowed slice can be rebound to a shorter one.

host_pattern_suffix reads a host pattern such as a leading wildcard label, followed by at least two literal labels, and returns the literal suffix, or None. grant_host_covers applies the TLS wildcard rule: a pattern covers exactly one extra label, so a.x.y is covered by the pattern for x.y but a.b.x.y and x.y are not. It lowercases and uses strip_suffix. split_target splits a host and port at the last colon, trims square brackets from an IPv6 host and parses the port. extend_missing is a generic function over a type T bounded by Clone and PartialEq that appends items not already present.

## What a grant set allows
Lines: 205-463
The first impl block adds methods to OsGrants. is_empty compares with the default value. union merges another set into this one, and for every category it finds an existing entry with the same glob or target using iter_mut and find, extending its modes or kinds, or else pushes a clone. A mutable borrow from find is used inside the match arms, and the Some arm gets a mutable reference to the held entry.

The allow methods answer one question each. fs_allows normalizes a path and checks whether any grant lists the mode and matches the glob. fs_allows_at tries the home and start spellings of an absolute path. fs_tree_allows requires a glob ending in a double star. read_matcher builds a one-grant set. exec_allows, net_allows, net_names_host, net_pattern_allows, env_allows, stdio_allows, sys_allows, desktop_allows and credentials_allow check membership. dev_allows checks that a register access lies wholly inside a granted window, using checked_add to avoid overflow. mem_allows and mem_shared_allows check byte capacities by target kind. kernel_allows, kv_allows complete the set.

```mermaid
flowchart LR
A[OsGrants] --> B[fs_allows]
A --> C[net_allows]
A --> D[dev_allows]
A --> E[mem_allows]
A --> F[8 more allows]
```

## Containment between grants
Lines: 465-540
These private functions decide whether one grant is contained in another. glob_segments splits a glob and rejects parent parts. segment_within, segments_within and glob_within say whether every path an inner glob matches is also matched by an outer glob. The comment says the check is sound, not complete: a pair it cannot prove is refused. missing_kinds is generic over a type K that is Copy and PartialEq, with a closure parameter bounded by Fn that names each kind. The functions net_target_within, dev_target_within, mem_target_within, gpu_target_within and kernel_target_within compare targets by their meaning, for example that a smaller byte limit is inside a larger one, and fall back to string equality for forms they cannot parse.

## Covers and narrow
Lines: 542-719
covers takes the grants of an asker and the grants a guest names and returns Ok, or an Err listing every guest grant the asker does not hold, in the form the program would declare it. This is what a kernel checks before it hands grants to a guest kernel it starts. It works category by category: gather the asker's modes or kinds over a contained target, and report each missing one.

narrow does the matching work in the opposite direction. It returns the guest's grants cut down to what the asker holds, so that covers of the asker and the narrowed set always holds. held_kinds is a generic helper that keeps the asked kinds that are held. A grant left with no kind is dropped. The worklist kernel grant, for the queue target, is kept whatever the asker holds, as the comment records.

```mermaid
flowchart LR
A[asker grants] --> B[covers]
C[guest grants] --> B
A --> D[narrow]
C --> D
D --> E[narrowed grants]
```

## Union and program grants
Lines: 721-755
The free function union combines two sets into a new one, cloning the first and extending it with the entries of the second, adding only those not already present for the categories where duplicates would be a problem. For the key-value stores it uses the entry API with or_default. narrow_program_grants takes a mutable reference to an OrbitalSchema, narrows the app-level grants and each orbital's grants to what is held, and adds the passed grants at the app level. It uses Option map and unwrap_or_default.

The rest of the os_grants module and the hosts use these functions: the mod.rs file defines the types, anchors.rs resolves anchors, and the kernel and shells, defined elsewhere, call the allow methods whenever an os operation is asked and covers and narrow when a guest program is opened.
