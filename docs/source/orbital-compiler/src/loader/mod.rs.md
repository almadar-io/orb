## What this file is for
Lines: 1-42
This is the external orbital loader of the compiler. When a program says it uses another behavior, the loader finds the file, reads it into an OrbitalSchema, caches it, and guards against circular imports and path escapes. Sources are the local filesystem through relative paths, the standard library under std, and scoped packages starting with an at sign. The loader module is declared in the crate root and its types are what the inline phase receives its imports from.

The file starts with its imports: from_json_str for parsing, the BehaviorPackage family from orbital_core_base, RefCell, the HashMap Entry type, Path and PathBuf, OnceLock, and the Error derive from thiserror.

canonical_key turns a path into its canonical form, used as a key for cycle detection and the cache. It matches on the Result of canonicalize. If that fails and the path exists, it logs a tracing warning, because a diverging key could silently break cycle detection, and it falls back to the original path. Matching on Result with an Err arm that does something useful, instead of calling unwrap, is the usual Rust way to degrade safely.

## The LoaderError enum
Lines: 44-128
LoaderError derives Debug and the thiserror Error trait, which writes the Display implementation from the error attribute on each variant. The attribute strings use placeholders such as 0 for a tuple field or a field name for a struct variant.

Variants cover the failures of resolution: FileNotFound, InvalidJson, SourceLowering, InvalidSchema, CircularImport, PathTraversal, StdLibNotConfigured, StdImportNotCanonical with a given and a canonical path, ScopedPackageNotConfigured, InvalidPrimitiveImport, IoError, PackageNotInstalled, BehaviorPackageNotInstalled, BehaviorNotFound with the list of searched packages, BehaviorAmbiguous and PrefixConflict. Two variants use the from attribute, which generates a From conversion so that the question mark operator can turn a DiscoverError or std::io::Error into a LoaderError. The transparent attribute forwards the message of the inner error unchanged.

```mermaid
classDiagram
LoaderError <|-- FileNotFound
LoaderError <|-- CircularImport
LoaderError <|-- PathTraversal
LoaderError <|-- BehaviorNotFound
LoaderError <|-- IoError
LoaderError <|-- OtherVariants
```

## Config, loaded schema and the import chain
Lines: 130-236
LoaderConfig holds the base path for relative imports, an optional standard library path, a map of scoped package roots, a flag that allows paths outside the base, and the list of installed behavior packages. Its Default implementation is written by hand to set the base to the current directory. LoadedSchema pairs a schema with its absolute source path and the original import path.

ImportChain stores a Vec of paths currently being loaded. push canonicalizes a path and calls push_canonical, which returns an Option of String: Some with a message such as Circular import joined by arrows if the path is already in the chain, else it pushes and returns None. The message is built with an iterator chain that uses skip_while to start at the repeated path, map to strings, and chain with std::iter::once. pop removes the last path, clone_chain copies, and Default delegates to new.

## The cache and registry helpers
Lines: 238-350
relative_dir computes a path of one directory relative to another by zipping the components of both, counting the common prefix, and repeating dot dot for each remaining step with std::iter::repeat_n.

LoaderCache wraps a HashMap from canonical path to LoadedSchema. get, insert, contains, clear, len, is_empty and a schemas method returning impl Iterator, which hides the concrete iterator type behind a trait. get_or_insert_with takes a closure bound FnOnce returning a Result and uses the Entry API: the Occupied arm returns the existing value and the Vacant arm runs the closure and inserts, so there is one hash lookup. The method is generic over the error type E.

index_registry and resolve_behavior_in_registry are thin wrappers over index_registry_source from core, which maps behavior names to file paths in a registry root.

```mermaid
flowchart LR
A[load path] --> B[canonical_key]
B --> C[LoaderCache]
C -->|miss| D[read file]
D --> C
```

## Browse specifiers and the source lowerer
Lines: 352-428
BrowseMapping is an enum with three cases: NotBrowseForm, Mapped with the canonical string, and Malformed. map_browse_specifier loops over an array of prefix and package pairs, uses let else with strip_prefix to skip non matching prefixes, takes the last path segment, strips a lolo suffix, and builds std/behaviors/name or almadar-behaviors/name. It is a pure string transformation with no fuzzy matching.

The loader cannot depend on the lolo parser crate because they are siblings. So SourceLowerer is a function pointer type, stored in a static OnceLock, a cell that can be set once. register_source_lowerer sets it and ignores a second call. lower_source builds a loader and loads the file. SourceTraitOrigin records where a trait came from, and SourceTraitOrigins is a map alias.

## The ExternalOrbitalLoader struct and its bookkeeping
Lines: 430-534
ExternalOrbitalLoader holds the trait origins in Rc of RefCell, type origins, the config, the cache, a per root registry index built by one walk, a canonical path memo, the set of files touched by the current schema, open recordings, and the files each cached load read. A test only field is guarded by cfg(test). The comments give the reason for the index: walking about 1,200 registry files on every import hop took most of a program's compile time.

The methods record_type_origin and type_origin use the borrow_mut and borrow methods of RefCell. begin_schema clears the touched set. begin_recording and end_recording push and pop a set. mark_loaded and note_loaded add a file to the touched set and to each open recording. canonical memoizes canonical_key in canonical_paths.

## Loading a file from disk
Lines: 536-583
registry_lookup builds the per root index on first use with the Entry API, taking the Occupied or Vacant arm, and returns a cloned path. It borrows the RefCell mutably for the shorter of the work.

load_from_path is the shared tail for every disk import. It maps the path through source_file, canonicalizes it, and pushes onto the chain, returning CircularImport if the push fails. It then runs the work inside an immediately called closure so that the chain is popped whether the work succeeds or fails, and checks the result afterward. Inside, a stale cache entry is evicted when its recorded reads are no longer current. On a miss it brackets load_file with read_set::begin and end to record which files the load read, and on a hit it replays the stored reads. It returns a reference into the cache, with expect documenting why the entry exists.

## Std and scoped behavior resolution
Lines: 585-900
locate_std_behavior resolves std/behaviors/name. It finds the installed package with prefix almadar-std, errors with BehaviorPackageNotInstalled if absent, and looks the name up in its registry. On a miss it collects hits from every other installed package. A match on the hit count then returns BehaviorNotFound for zero, the one path for one, and BehaviorAmbiguous naming two packages for more.

locate_scoped_behavior splits at the first slash with split_once, finds the package declaring that prefix, and returns PackageNotInstalled or BehaviorNotFound. The public load maps browse specifiers first, returning InvalidPrimitiveImport if malformed, then calls locate_mapped and load_from_path. locate does the same without reading. source_file picks the lolo file when the orb file is absent and a lowerer is registered, and notes both paths as read. locate_mapped chooses between the std, the scoped and the filesystem route by prefix checks. owning_prefix and resolve_owned report which package owns a path.

resolve_path dispatches by prefix: std paths, at scopes, relative paths, absolute paths checked against the base, and a default that treats the path as relative. resolve_std_path, whose error branch distinguishes an authoring mistake from a missing install, continues to line 900, where resolve_scoped_path begins its validation.

```mermaid
flowchart LR
A[load] --> B[map_browse_specifier]
B --> C[locate_mapped]
C --> D[locate_std_behavior]
C --> E[locate_scoped_behavior]
C --> F[resolve_path]
```

## Scoped paths, relative paths and path safety
Lines: 901-969
resolve_scoped_path takes the scope up to the first slash, looks it up in scoped_paths with ok_or_else to produce ScopedPackageNotConfigured, joins the rest, adds the orb extension and validates the result stays inside the scope root. resolve_relative_path uses the importing file's directory, or the base path, joins the import, and checks the result against the base unless outside paths are allowed.

validate_path_within normalizes both paths and uses starts_with, returning PathTraversal on failure. normalize_path resolves dot and dot dot components by hand with match on std::path::Component, without touching the disk, so it works for files that do not exist. add_orb_extension appends orb unless present, using Option::is_none_or.

## Reading and lowering files
Lines: 971-1045
source_lowerer returns the registered function pointer, preferring a test override under cfg(test). lower_source_file calls it and stamps the schema with ensure_stamped. load_file calls read_file and then anchor_relative_uses. read_file has three routes: a lolo path is lowered, a missing orb path falls back to a sibling lolo if a lowerer exists, and otherwise the file is read through read_set::read_to_string and parsed with from_json_str. Errors are wrapped with map_err into SourceLowering, InvalidJson or FileNotFound. clear_cache and cache_size follow.

## Queries over the loaded files
Lines: 1047-1122
composed_locales gathers the program's locales and appends the locales of every loaded behavior in first seen order, using a closure over mutable local variables and then_some to return None when nothing was declared. message_sources maps each loaded behavior name to the folder of its source, relative to the program, via relative_dir. each_touched_schema sorts the touched paths and calls a visitor passed as dyn FnMut, a trait object closure. source_ledger_union merges the identity ledgers of all touched schemas, with the first writer winning through or_insert_with.

## Utility functions
Lines: 1124-1161
parse_import_path splits a path at a hash sign into the path and an optional fragment, returning a tuple of two string slices that borrow from the input. anchor_relative_uses rewrites each relative uses path in a schema to an absolute normalized path based on the file's folder, so that anyone reading the program later loads the same file. It uses std::path::absolute and the same component loop as normalize_path.

## Tests of paths, caching and chains
Lines: 1163-1590
The test module covers parse_import_path, the circular detection and the revisit after pop, and the cache. One test installs a fake lowerer through the test only override and shows that a cycle between two lolo files reports both names in the error and leaves the cache empty. Other tests show that a changed file is reloaded and an unchanged load returns the same pointer, compared with std::ptr::from_ref cast to usize. More tests check relative, absolute and extension handling, rejection of path traversal and of absolute paths outside the base, the errors for std not installed and for std paths in topic form, and registry indexing.

The helpers write_core, tempdir_registry and fake_package build throwaway package folders with tempfile and a real package.json, and call discover from core to get a BehaviorPackage.

## Tests of package resolution
Lines: 1592-1800
These tests check that a prefix hit loads the file, that locate returns the path load reads without loading, that an unknown prefix gives PackageNotInstalled, that an unknown name gives BehaviorNotFound listing what was searched, and that std/behaviors paths fall through to other installed packages. They also check that an installed std package wins over any other source. The pattern match on the error with a panic arm for anything else is the common way to test one enum variant.

## Tests of ambiguity, std paths and lolo siblings
Lines: 1801-2132
More tests check a miss on installed std, the not-installed message mentioning orb update, and that the same name in two non std packages is ambiguous. Further tests check std and scoped path resolution with and without configuration, and loading the health and player fixtures, which shows an anchored relative use and an entity that stays a reference. Then a group uses the real lowerer from the test support crate: a lolo-only sibling lowers, an explicit lolo import lowers, an orb sibling wins over a lolo one, a missing sibling is FileNotFound, and a broken lolo file gives SourceLowering naming the file.

## Tests against the installed std
Lines: 2134-2339
The last module, embedded_loader_tests, uses the real installed std package found from the crate directory. It loads std-modal and std-browse, checks that an unknown behavior gives BehaviorNotFound, and that relative paths stay on the filesystem route. It then tests map_browse_specifier: browse forms for std and behaviors map to canonical names, canonical forms are left alone, malformed forms are flagged, and a malformed load error mentions both accepted forms. Last, a browse form loads the same std schema and a second load is answered from the cache. The compile phases call this loader to resolve each uses declaration, which is how inline gets its imported orbitals.
