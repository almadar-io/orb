## What this file is for
Lines: 1-67

This module reads the orb block that a behavior package declares in its package.json, and it is the one place that resolves the files that block names. Readers go through the declared paths and never through a hardcoded layout. The walk over installed packages is delegated to the orb binary's list command. The header says the module is Node-only and is exported from a subpath so browser bundles never pull in the node file system module.

The imports are namespace imports of node crypto, child_process, fs, os and path, then destructured into constants. The comment explains why: a browser bundler can link a namespace import to its empty stubs, while named imports would fail to bind.

BehaviorPackageOrbBlockSchema is a zod object with a required prefix and language and optional registry, source and vectors. Its refine call adds a rule that at least one of registry and source is present. BehaviorPackageOrbBlock is the static type inferred from that schema. PackageManifestSchema wraps it with name and version defaults. SidecarLockSchema describes a lock file: a literal version of 1 and a record of paths to a sha256 string of 64 hex characters, a byte count and a url.

A zod schema is a runtime validator that also yields a TypeScript type through z.infer, so the two cannot drift apart.

## Reading a package and its lock
Lines: 68-136

SidecarLock and SidecarLockEntry are inferred types. DeclaredFileKey is the literal vectors. The BehaviorPackage interface holds name, version, root, the orb block and a lock or null. SidecarFetch is a function type that takes a url and returns a promise of bytes, injected in tests. SidecarOptions holds an optional cache directory and fetch.

BehaviorPackageError extends the built-in Error and sets its name, so callers can recognize it. readBehaviorPackage reads package.json, parses it with safeParse, which returns a success flag instead of throwing, and raises a BehaviorPackageError on a malformed or missing orb block. It also reads the sidecar lock.

Two constants name the lock files: SIDECAR_LOCK_FILE for runtime sidecars that are shipped, and BUILD_INPUTS_LOCK_FILE for build inputs that are committed but not shipped. readLockFile returns null when the file is absent. sidecarCacheDir uses an environment variable or a folder under the home directory. defaultFetch is an async arrow function that calls fetch and throws on a non-ok status.

```mermaid
flowchart LR
A[readBehaviorPackage] --> B[PackageManifestSchema]
A --> C[readLockFile]
C --> D[SidecarLockSchema]
A --> E[BehaviorPackage]
```

## Resolving and downloading sidecars
Lines: 137-258

urlHost, hashMismatch and packageFile are private helpers. hashMismatch builds an error carrying the code ORB_SIDECAR_HASH_MISMATCH. packageFile resolves a relative path against the package root and refuses a path that escapes it, using the relative path and checking for a leading two dots or an absolute result, then checks the file exists.

resolveDeclaredPath is synchronous. If the path is in the lock, it looks in the cache by sha256 name and fails with ORB_SIDECAR_NOT_CACHED when absent, or on a size mismatch; otherwise it reads from the package. ensureLockEntry is async: on a cache miss it fetches the url, wraps failures as ORB_SIDECAR_FETCH_FAILED, hashes the bytes and compares sha256 and length, then writes to a temporary file named with the process id and renames it into place, so a reader never sees a half-written file. ensureDeclaredPath chooses between the two paths.

Async functions return promises, and await pauses the function until the promise settles, with errors surfacing as exceptions.

userStoreDir returns the folder named dot orb under home. packageDirs lists scoped and unscoped package folders and sorts them by name. installedPackageDirs walks up from a start directory collecting node_modules, nearest first, then the user store, and keeps only real paths of folders that hold a package.json.

```mermaid
sequenceDiagram
Caller->>ensureLockEntry: lock entry
ensureLockEntry->>Cache: look up by sha256
ensureLockEntry->>Network: fetch url on a miss
ensureLockEntry->>Cache: write temp then rename
ensureLockEntry->>Caller: cache file path
```

## Discovering packages and the orb binary
Lines: 259-361

DiscoveredRowSchema describes one row of the output of the orb list command with the json and ancestors flags. DiscoverOptions lets the caller choose the binary and home. discoverBehaviorPackages runs the binary with spawnSync, a blocking child process call with a large buffer, and turns a spawn error or a non-zero exit into a BehaviorPackageError. It parses stdout as JSON, validates it with the array of the row schema and maps each row into a BehaviorPackage. The conditional spreads add optional fields only when defined. findInstalledBehaviorPackage finds one by name or throws.

resolveDeclaredFile reads a declared key from the orb block and resolves it. resolveOrbBinary applies a two-source rule: the ORB_BIN environment variable, which must exist, or the binary declared by the installed @almadar/orb package. Nothing on PATH is consulted. installedOrbBin walks up the directories reading the package manifest, whose bin may be a string or a record, and returns the first entry.

## The derived registry mirror
Lines: 362-551

derivedCacheDir names the cache for derived data. RegistryDirOptions has an optional binary and cache directory. fileHash memoizes a file's sha256 in a module-level Map keyed by path, size and modification time. lowererKey hashes what a lowering depends on besides source: the orb binary and the language data files named by the core package's orbLanguage field, in sorted order. mirrorDir turns the package root and that key into a shortened hash directory under the cache.

pruneRegistryMirrors deletes every mirror not belonging to the packages to keep. REGISTRY_MIRROR_LIMIT is six, explained by the comment as bounding the cache near two gigabytes. evictOldMirrors sorts mirrors by modification time, newest first with ties broken by name, and removes the older ones except protected directories. A module-level Set called mirrorsInUse remembers the mirrors this process touched.

behaviorSourceTree returns the registry of orb programs or the lolo source tree. MaterializeAnswerSchema validates the answer from the materialize command. behaviorRegistry returns the declared registry directly, or for a live package makes a mirror, touches its time, evicts old mirrors, runs the orb materialize command with the json flag and returns the directory and any failures. behaviorRegistryDir returns only the directory, and assertImportable throws when a given source is one of the failures.

```mermaid
flowchart LR
A[behaviorRegistry] --> B[mirrorDir]
B --> C[lowererKey]
C --> D[fileHash]
A --> E[evictOldMirrors]
A --> F[orb materialize]
```

## Program files and materialization
Lines: 552-633

behaviorProgramFiles builds a Map from behavior name to file path. It walks the registry with a recursive arrow function, names each orb file by its basename, and refuses two programs with the same name. MaterializeOptions extends RegistryDirOptions with a target folder. treeFiles lists files recursively, skipping names that start with a dot, sorted.

materializeRegistry is the publish-time step for a live package. It refuses a package that already has a registry, copies each lowered file from the mirror into the target folder, and for each program that declares locales runs the orb emit command so merged locale catalogs ship beside it. It returns the orb block with registry set and source kept.

Other parts of the crate, defined elsewhere, use these functions to find installed behavior packages and read their programs. The header names the callers loosely: the runtime's external loader, class scanners and file watchers, plus publishing.
