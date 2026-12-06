## What this file is for
Lines: 1-47
This is the root of the reflect module in orbital-cli. Its header says it holds raw reads of the installed behavior packages: which file a specifier names, its program and source text, derived expectations, a behavior description and catalog rows. Ranking, topics, embeddings and cache policy belong to std; these functions return structured data and decide nothing about display.

Two child modules are declared with mod: describe and index, both private. The pub(crate) use lines re-export selected items so other code in the crate sees them as reflect items, while the child modules stay hidden. This is how Rust controls visibility: an item is as visible as its narrowest declaration.

TRAITS_SEGMENT is a string constant for the dot traits dot separator. Resolved is a cloneable struct holding the file path, the optional owning BehaviorPackage and the OrbitalSchema. behavior_part strips a trailing traits suffix from a specifier using rfind and a match guard that requires a positive index. loader_for discovers packages via crate::commands::program_host and builds a loader. owner_of finds the package whose registry root is a prefix of a path.

```mermaid
flowchart LR
A[reflect] --> B[describe]
A --> C[index]
A --> D[Resolved]
A --> E[resolve_from]
```

## The kept loads cache
Lines: 48-101
KEPT_PROGRAMS limits the cache to eight entries. LoadKey is a tuple type alias of working directory, packages, specifier and an optional from path. KeptLoad pairs a key, the Resolved value and a ReadSet recording every file the load read.

KEPT_LOADS is a static Mutex around a vector, initialized with a const constructor. A static needs a value computable at compile time, and the Mutex provides safe shared mutation across threads. resolve_from builds the key and delegates to resolve_kept, which takes the lock with unwrap_or_else and PoisonError::into_inner so a panic in another thread does not break the cache.

resolve_kept first looks for a matching key whose reads are still current. On a hit it removes the entry, replays the reads and pushes it back at the end, so the vector is ordered oldest first. On a miss it begins recording reads, loads through the ExternalOrbitalLoader, ends recording, replays the reads, replaces any stale entry and drops the oldest once the length passes the limit. The result type is anyhow::Result, so a loader error is mapped into an anyhow error with context.

```mermaid
stateDiagram-v2
[*] --> Lookup
Lookup --> Hit : key and reads current
Lookup --> Load : miss or changed
Load --> Stored : push and trim
Hit --> Stored : move to end
```

## Source and program values
Lines: 102-182
behavior_source_path locates the file a specifier names with the loader's locate method. source_value_of resolves the behavior and turns it into a program value with program_value, and source converts that to a serde_json Value. program_value branches on the file extension: a .orb file is read as written and parsed with program_from_json, while anything else serializes the lowered schema.

ImportedBehavior bundles the package, pattern, path and program of a behavior a uses names. resolve_import takes a mutable loader borrow and loads one specifier. It matches the error: a LoaderError::FileNotFound turns into Ok(None), any other error bails. It then finds the owning package, builds an indexed file, reads the .lolo header tags to get the pattern, tolerating a missing file, and returns the program as JSON.

## Expectations and catalog rows
Lines: 183-298
expectations takes either a path to a .orb file or a behavior name, and returns a JSON object with each orbital's derived expectations. It builds a load closure that memoizes resolves in a RefCell HashMap, passing it to derive_expectations from orbital_core as an optional callback reference. This shows closures capturing state by reference.

CatalogRow pairs a BehaviorRow with its package name, prefix, a rank and an order. catalog_rows validates its input with bail, finds each scope's package by prefix, with std naming the std package, and derives the rows of each package once, using a BTreeMap as a per package cache and reporting skipped behaviors through a callback of type mutable dyn FnMut. It records first mention order as rank, filters each row by directory prefix by comparing slices and by exposure, and stores them into a BTreeMap keyed by prefix and name, so output is sorted and a behavior in two scopes appears once.

## Tests and how the crate uses this file
Lines: 299-351
Three tests use temporary directories of tiny program files. One checks that only the most recent loads are kept and the oldest is evicted, one that a changed file is loaded again, and one that an unchanged load answers from the cache, with a control that removes the file and sees an error.

The rest of orbital-cli calls these functions to serve behavior commands: describe for describes, resolve_from and the kept cache for resolves, catalog_rows for listings. Anything about ranking and caching of listings lives in std, as the header says.
