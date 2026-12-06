## What this file is for
Lines: 1-66
This module discovers installed behavior packages: npm packages whose package.json carries an orb block naming a prefix and a registry or source tree. It sits in the lang part of the base crate and is the first step before any behavior can be resolved. The walk is Node-style: from a working directory it climbs through ancestors looking at each node_modules, the nearest copy of a package wins, and the user store under the home directory is always the last and lowest-precedence rung.

The imports show serde for deserialising the sidecar lock file, serde_json Map and Value for reading manifests loosely, and thiserror for the error enum. The crate's own from_json_str is used instead of calling serde_json directly.

BehaviorPackage is the central struct: name, version, prefix, root, a RegistrySource, the package's files allowlist, an optional lolo_source, optional vectors, locked sidecars, the language range, optional peer and core ranges, and an is_link flag. It derives Debug, Clone, PartialEq and Eq, so it can be copied into a cache and compared in tests. The method ships decides whether a behavior file counts as part of the package. It builds absolute paths from the files entries, keeps those on the registry tree in either direction, and answers true when none apply or when the path is under one of them. registry_is_locked checks whether any sidecar's cache path is the registry root.

```mermaid
flowchart LR
A[package.json] --> B[BehaviorPackage]
B --> C[RegistrySource]
B --> D[LockedSidecar]
B --> E[ships]
C --> F[index_registry_source]
```

## Registry sources, sidecars and errors
Lines: 68-227
RegistrySource is a two-variant enum: Materialized holds the path of lowered orb programs from a published package, and Live holds a lolo source tree that is lowered on read, so an edit in a workspace package is live. The choice is made by the manifest, never by which files happen to exist. The or pattern in root binds the same path from both variants, and extension returns a static string, orb or lolo.

LockedSidecar records a declared file that sidecars.lock.json resolves into a content-addressed cache. SidecarLockFile and SidecarLockEntry are private structs deriving Deserialize, which is how serde builds typed values from JSON. sidecar_cache_dir reads an environment variable, falls back to a path under the home directory, and uses a match guard to ignore an empty value. url_host extracts only the host from a URL with split_once and the question mark operator on Option, because the path and query may carry a capability token.

read_sidecar_lock returns an empty map when no lock exists. It defines a closure named invalid that builds an error from a reason string, reads and parses the file, rejects any version but one, requires a 64-character lowercase hex digest and an absolute URL, and computes the cache path from the digest.

DiscoverError uses the Error derive from thiserror. Each variant has an error attribute with a message that interpolates fields, such as DuplicateBehaviorName, PrefixConflict, MissingDeclaredPath and IncompatibleLanguage. The Language variant uses from and transparent so a LanguageDataError converts automatically with the question mark. Io keeps the std error as source.

## Indexing registry folders
Lines: 229-357
IndexedRegistry stores an Arc around a HashMap from behavior name to path, plus a ReadSet recorded while walking. REGISTRY_INDEXES is a static LazyLock holding a Mutex around a map keyed by root and extension, which is a way to build a process-wide cache without a runtime initializer. A thread_local REGISTRY_WALKS counter exists only under cfg(test), so tests can assert how many walks happened.

index_registry_source returns an owned clone of the map, while indexed_registry returns the shared Arc. indexed_registry checks the cache, and if the held entry is still current by its read set, it replays those reads and returns a clone of the Arc. Otherwise it brackets the walk with read_set::begin and end, wraps the result in an Arc and stores it. Arc is a reference-counted pointer, so many callers share one index without copying.

walk_registry_source is an iterative depth-first walk using a Vec as stack and a HashSet of canonical paths to avoid loops through symlinks. It sorts entries by file name for determinism, follows symlinks to see if they are directories, and for each file with the right extension inserts its stem. insert_registry_path uses the Entry API on HashMap: an occupied entry is a DuplicateBehaviorName error, a vacant one is inserted. index_registry_sources merges several sources in a sorted order so the result is deterministic, and the same duplicate rule applies across them.

```mermaid
sequenceDiagram
participant C as Caller
participant I as indexed_registry
participant W as walk_registry_source
C->>I: source
I->>I: check cache and read set
I->>W: walk if stale
W-->>I: name to path map
I-->>C: shared Arc
```

## Discovery and its memo
Lines: 359-469
discover is the public entry. It passes the default sidecar cache directory to discover_with_cache. That function keeps a function-local static MEMO in a OnceLock, a cell that initialises once and is safe across threads, holding a Mutex over a map keyed by three paths with a type alias named Key. A repeat call returns the remembered packages when a DiscoveryStamp says nothing changed.

DiscoveryStamp is a tuple struct over a vector of paths and optional modification times. of records each node_modules rung, each scope directory starting with an at sign, the manifest of the package scope containing start_dir, and each kept package's package.json and sidecars.lock.json. is_current re-reads every time and compares, with None meaning absent. Because the key includes mtimes, a long-lived host still sees a package added, removed or re-declared.

DiscoverError gets a code method returning a static string, such as ORB_BEHAVIOR_NAME_DUPLICATE or ORB_BEHAVIOR_PACKAGE_INVALID. It uses a match with grouped patterns joined by a vertical bar and a nested call to the inner error's code for the Language variant.

## The uncached walk and npm packages
Lines: 471-621
InstalledLanguage holds a borrowed dyn Fn callback and an optional cached string, with an anonymous lifetime. Its get method asks the callback once and remembers the answer, so the installed core language is asked for only when the first behavior package needs it. A trait object reference to a closure lets discover_uncached accept any callback without a generic parameter.

discover_uncached first reads the package scope of start_dir, since Node resolves a package's own behaviors from inside it, then scans each node_modules rung. A names_seen set makes the nearest package win. After the walk it checks prefix conflicts and warms the registry index for every package whose registry is not locked, so a missing or duplicate behavior surfaces early.

node_modules_dirs returns impl Iterator of PathBuf: each ancestor's node_modules, then the user store last. NpmPackage and find_npm_package resolve ordinary npm packages, such as verify engines that ship a bin, through the same rungs, and the first rung that has a package.json wins even if it fails to parse. normalize_bin_path strips dot components by collecting the components of a joined path back into a PathBuf. build_npm_package reads name, version and bin, where bin may be a string or an object, and uses the question mark on Option throughout. user_store_dir uses cfg attributes to choose the Windows or other home variable. Several re-exports from language_data follow with pub use.

## Scanning node_modules and building a package
Lines: 623-900
scan_node_modules lists a directory, tolerating NotFound. It handles scoped entries that start with an at sign by listing their children and prefixing the scope name, sorts candidates by name, skips non-directories and calls read_package_dir for each. Error handling is a repeated match on the io error kind.

read_package_dir returns Ok for a directory without package.json, an unparseable JSON error, an object without an orb block, or one that has orb fields but not the behavior ones. A let else handles the non-object case. is_behavior_block checks whether orb contains any of prefix, registry or source in BEHAVIOR_BLOCK_FIELDS, so a malformed block, such as a registry without a prefix, still fails loudly. package_scope finds the nearest ancestor with a package.json by calling ancestors and find.

build_package is the long assembler. It requires version, prefix and the language range, asks the installed language and checks it with language_satisfies, and reads optional registry, source and vectors paths. It resolves symlink status and the canonical root, reads the sidecar lock, and uses a mutable closure named declared that either records a locked sidecar and returns its cache path, or returns a path under the root. The registry becomes Materialized when a registry field is present, otherwise Live from source, otherwise an error. Declared paths that do not exist, and are not locked, are MissingDeclaredPath errors. The closing struct literal assembles the BehaviorPackage.

## Manifest field helpers
Lines: 901-930
optional_str returns Ok of None when a field is absent and otherwise defers to require_str, wrapping a good value in Some with Result::map. require_str matches on the JSON value to return a cloned String, a not a string error or a missing field error. Both take the field name as a static str, which lets error values store it without allocating.

package_files reads the files array of the manifest, using and_then with as_array, then into_iter and flatten to treat an absent array as empty, and trims a trailing slash from each entry.

## Dependency ranges and prefix conflicts
Lines: 931-966
peer_dependency and dependency use the question mark on Option to look up a dotted path in the manifest, so a missing section returns None. build_package prefers a peer range for the core package and falls back to the plain dependency with or_else.

check_prefix_conflicts takes a slice of packages and builds a map from prefix to package reference. If a second package with a different name has the same prefix, it returns PrefixConflict naming both. The same package seen twice is allowed. The map holds borrowed references with lifetimes tied to the input slice, so nothing is cloned until an error is built.

## How the crate uses this file
Lines: 967-969
The last lines declare the tests submodule, which lives in the next file of this batch. Elsewhere in the crate, behavior_index calls indexed registry functions and reads fields of BehaviorPackage, the language_data module provides the version checks, and the CLI and shells call discover to find the packages that supply behaviors, patterns and language data.
