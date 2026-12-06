## What this file is for
Lines: 1-128
This is the test module for behavior package discovery, declared at the bottom of the module file with a mod tests line. It uses use super::* to see everything the parent defines, such as discover, discover_with_cache, DiscoverError, BehaviorPackage, RegistrySource and find_npm_package, and it uses the crate's from_json_str.

The tests do not mock the file system. They build real directory trees under the system temp directory. A static AtomicU64 named COUNTER gives each test a unique number, which is combined with the process id and a tag to make a unique path, so tests that Rust runs in parallel threads cannot collide. An atomic is a value that several threads can update safely without a lock, and fetch_add with SeqCst ordering gives the strongest guarantee of a single global order.

TestTempDir is a tuple struct around a PathBuf with a constructor, a path accessor, and a Drop implementation that deletes the tree. Drop is how Rust runs cleanup at scope end, so the directory goes away even when an assertion panics.

The fixture helpers write small manifests with serde_json::json. fake_core creates an @almadar/core package that provides only a language version. fake_package creates a package with a materialized registry directory, a vectors file and an orb block naming prefix, registry, vectors and language range, plus a peer dependency on the std package. fake_package_with_core edits that manifest through a mutable Value to add dependency and peer ranges. write_lock and lock_entry write a sidecars.lock.json with a known 64-character digest and a URL containing a fake token.

```mermaid
flowchart LR
A[TestTempDir] --> B[fake_core]
A --> C[fake_package]
C --> D[discover]
B --> D
D --> E[Assertions]
```

## Sidecar locks and vectors
Lines: 130-313
The first group checks how a lock file changes what discovery returns. When the vectors file is absent from the package but a lock names it, discovery passes and the package's vectors path points into the cache directory, and the sidecars list carries the relative path, digest, byte count and cache path. The test also asserts that the cache directory was not created, because discovery never downloads. A lock entry wins even when the file exists in the package.

Failure cases follow. A missing vectors file without a lock entry gives a MissingDeclaredPath error with field vectors, and a lock that covers some other path does not help. The tests use the matches! macro on the error value with a struct pattern and two dots to ignore the other fields.

An old manifest that uses an embeddings key instead of vectors loads with no snapshot, a manifest with neither key loads, and a vectors value that is an array is an InvalidPackageJson error. malformed_locks_fail_discovery builds a vector of label and body pairs, including invalid JSON, a wrong version, a short or upper-case digest, a negative byte count, a missing URL and a relative URL, and loops over them asserting InvalidSidecarLock. Raw strings and doubled braces inside format! show how to embed JSON in Rust format strings. A package without a lock has an empty sidecar list.

## Discovery order and conflicts
Lines: 315-601
single_package_all_fields_populated checks every field of the found package, including the canonical root, the vectors path under that root and an empty lolo_source for a materialized registry. A manifest in the temp root stops the walk from falling through to a user store. nested_package_at_grandparent shows that discovery climbs ancestors, and nearest_wins_over_farther_duplicate shows that a nearer copy of the same package replaces a farther one.

live_package creates a package whose manifest uses source instead of registry and writes empty lolo files at given relative paths. discover_in writes the manifest and calls discover. Three tests use it. Unique behavior names pass. The same name twice in one package gives DuplicateBehaviorName naming both files. The same name in two different packages is not an error. The duplicate test matches the error with a match expression and panics with a formatted message for any other variant, which is a common idiom when an enum does not implement the needed comparison.

prefix_conflict tests build two packages with the same prefix and expect PrefixConflict, sorting the two names because the walk order is not the point. missing_declared_path_names_the_field checks that removing the registry directory gives MissingDeclaredPath with field registry. The user store tests show that it is consulted when no manifest is above, still consulted when a project has its own manifest, shadowed by a project copy, and included in the prefix-conflict check.

## Core ranges, symlinks and semver
Lines: 603-718
The core range tests check that a core dependency alone is read from dependencies and that a peer dependency wins when both are present. A unix-only test, guarded by cfg(unix), creates a symlink with std::os::unix::fs::symlink and checks that is_link is true and that the root is the real path. The language_and_peer_semver_checks test calls language_satisfies, std_peer_satisfies and core_satisfies directly, which come from the language_data module through the parent's re-exports.

A package whose package.json has no orb block is ignored, and a scoped package named with an at sign and a slash is found. not_installed_message and install_command are checked for exact output, including that the core package's install command is orb update.

## Plain npm packages
Lines: 720-877
fake_npm_package writes a plain manifest with an optional bin field given as a serde_json Value. The find_npm_package tests mirror the discovery ones: the nearest copy wins, the user store is the last rung and is shadowed by a project copy, a string bin is keyed by the unscoped name, an object bin keeps all entries, a symlinked entry reports is_link and the real path, and a missing or unparseable package returns None.

The string bin test goes beyond equality. It asserts that the resolved path does not contain a CurDir component, by calling components and any with a comparison to std::path::Component::CurDir. The failure message prints the path with display. This is the behavior of normalize_bin_path in the parent file.

```mermaid
stateDiagram-v2
Start --> NearestRung : walk up
NearestRung --> Found : package.json exists
NearestRung --> NextRung : no manifest
NextRung --> UserStore : last rung
UserStore --> Found : exists
UserStore --> None : nothing
```

## Language ranges and the installed core
Lines: 879-971
set_language_range rewrites the language field of a package manifest. A package whose range excludes the installed core language is refused with IncompatibleLanguage, whose fields name the package, range and language, whose code equals the shared CODE_INCOMPATIBLE constant, and whose message text contains all three. A control test shows that a range that holds loads. An edge test removes the language field and adds an old compiler field, and expects an error that mentions language.

When no core is installed at all, discovery returns the code for not installed. When there is no behavior package, discovery never asks for core and returns an empty list, which shows the laziness of InstalledLanguage in the parent. A host registers its release once, so a second registration returns Err with the running version and the first wins. A range that is not semver is an InvalidPackageJson error. Matching on the error with a reference and printing it with the Debug format specifier is used for failure messages.

## Package scope and self resolution
Lines: 973-1073
package_at lays out a live package at a directory itself, with a lolo source folder and a manifest. Four tests cover Node's self-reference rule. A package resolves itself before the user store copy when discovery starts from inside it. A non-behavior package scope still lets the user store supply the package. Only the nearest package scope counts, so a plain package nested inside a behavior package shadows the outer one and the user store copy is found. And the package itself wins over an installed copy in its own node_modules.

These tests use iter and find with a closure on the name to pick a package from the list, then compare version and canonical root.

## Registry memoization
Lines: 1075-1121
walks_of reads the thread-local REGISTRY_WALKS counter that exists only under cfg(test). The thread-local lives per test thread, so parallel tests do not disturb each other's counts.

The first test creates a lolo folder with one behavior, calls index_registry_source twice and asserts that the maps are equal and that only one walk happened. The second test adds a behavior, removes one, and creates a new nested folder, and asserts that each next index reflects the change, because the cache is keyed on folder listings. The last test checks that a memoized index still reports its folders as read, by bracketing a call with read_set::begin and end and checking that the paths include the ui folder. That is the property that lets a higher-level cache depend on these reads.

The rest of the crate does not use this file. It is compiled only for tests and protects the discovery rules in the parent module that behavior_index, the CLI and the shells rely on.
