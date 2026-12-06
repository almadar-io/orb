## What this file is for
Lines: 1-64
This module implements `uses lazy` for the compiler's phases. A behavior imported lazily is not folded into its importer. Each orbital that references a lazy alias is cut out into its own schema, resolved through the same pipeline as any other schema, and later written as its own `.orb` file. The importer keeps only a list of `lazyPages`, so a host can load the split file when one of those pages is opened.

The first types are plain data. LazyArtifact is the split schema before resolution, with its orbital name, its `orb_ref` path and the eager orbital that came before it. ResolvedLazy is the same thing after resolution, and it holds a nested Vec of ResolvedLazy because lazy imports can nest. It derives Serialize and Deserialize, and the `cache_key` field carries a serde skip attribute so it is never written out. CachedLazy pairs a resolved value with the ReadSet of files that were read to produce it.

LazyResolveCache is a trait with the bounds Send and Sync, which lets one cache be shared across threads. A trait is a set of method signatures a type promises to provide. The trait only stores and fetches entries; the resolver decides whether an entry is still current. LazyCache wraps an optional Arc of a trait object, and a hand-written Debug impl prints only whether it is set, since the dyn cache cannot derive Debug.

```mermaid
classDiagram
LazyArtifact --> ResolvedLazy : resolved into
ResolvedLazy --> CachedLazy : stored as
CachedLazy --> LazyResolveCache : put and get
LazyCache --> LazyResolveCache : holds Arc
```

## Cache keys and the lazy test
Lines: 65-114
lazy_cache_slot hashes the importer path and the orb_ref with sha256 and keeps the first twelve bytes as hex. It names the lazy behavior so that older entries for it can be replaced. lazy_cache_key builds a longer key from a version tag, the serialized split schema, the paths, the nominalize flag, every loader package with its version and registry root, and the sorted scoped paths. It returns Option and uses the question mark on serde_json::to_string(...).ok(), so a serialization failure just means no key and no caching.

lazy_orb_ref builds the path lazy/NAME.orb. reference_alias reads the first dotted segment of an orbital's reference with the question mark on an Option, and is_lazy_reference checks whether any of the orbital's `uses` entries has that alias with lazy set to true. The flatten call turns the Option of a Vec into an iterator that is empty when there are no uses.

## Splitting lazy orbitals out
Lines: 115-213
split_lazy takes a mutable schema and moves its orbitals out with std::mem::take, which swaps in an empty Vec and gives back the old one without cloning. Each orbital goes to either the lazy list or the eager list. For a lazy one it remembers the name of the last eager orbital as `after`. The eager orbitals are put back into the schema.

Each lazy orbital becomes a full OrbitalSchema literal. It copies the importer's store, themes, site, config, locales, egress, inbound and grants, and leaves resolved fields, messages and lazy pages empty. Its `uses` are filtered to the eager ones plus its own alias, and the lazy flag is cleared on each.

take_ledger_rows moves the orbital's own identity ledger rows, and rows whose parent is that orbital, into the split schema. It collects the matching ids first and then removes them with remove_entry, so the borrow of the map ends before the removal begins. qualify_kept_name_import renames traits when the lazy import keeps its upstream orbital's name, by calling a function in the inline phase defined elsewhere.

```mermaid
flowchart LR
A[Importer schema] --> B[split_lazy]
B --> C[Eager orbitals]
B --> D[LazyArtifact]
D --> E[Own schema]
```

## Recording pages and resolving
Lines: 214-359
record_lazy_pages builds a LazyTrait for each inline trait and a LazyPage for each inline page of the resolved schema, and pushes them onto the importer's `lazy_pages`. The filter_map with a match keeps only the Inline variants of the TraitReference and PageRef enums. When a lazy behavior has no pages, it returns the InlineError::LazyNoPages error. Reachability links come from the validation module, defined elsewhere.

split_lazy_and_resolve is the public entry. It makes one inline session with program_inline, so lazy behaviors and the importer reuse loaded files, then calls split_lazy_and_resolve_in. That function returns early if already_resolved says so. Otherwise it computes cache keys, takes any cache entries whose reads are still current and replays their reads, and sends the misses to resolve_lazy_misses. Fresh results are stored with put. Finally it records pages for each child. The expect call states the invariant that every slot was filled.

resolve_lazy_artifact wraps one resolution between read_set::begin and read_set::end, so the files read are recorded. It uses an immediately called closure so the question mark operator can early-return while still ending the read set. It resolves nested lazy imports first, then the child schema, then folds the program.

## Parallel workers
Lines: 360-465
Cache misses are resolved in parallel. LAZY_WORKERS caps the thread count at four and LAZY_WORKER_STACK gives each thread eight megabytes, since inlining recurses deeply. resolve_lazy_misses picks the limit from the options or from available_parallelism, and if there is only one worker or WorkerOptions cannot be built, it runs the misses one after another on the current thread.

Otherwise it uses std::thread::scope, which lets spawned threads borrow local data because the scope guarantees they finish before it returns. Each worker handles a contiguous chunk, builds its own CompilerOptions and its own inline session, and returns results. A panic in a worker is re-thrown with resume_unwind. Results are sorted by index so the output order is stable.

WorkerOptions holds the cloneable settings of CompilerOptions, because the inline session must stay on its thread. Its `of` constructor returns None if package discovery failed, and `options` rebuilds a CompilerOptions with a single lazy worker.

```mermaid
sequenceDiagram
Resolver->>Cache: get by key
Cache-->>Resolver: hit or miss
Resolver->>Workers: resolve misses
Workers-->>Resolver: results in index order
Resolver->>Cache: put fresh entries
```

## Program entry points and output
Lines: 466-551
resolve_program_with_path is the top-level function for a schema that may use lazy imports. It anchors relative uses, resolves the lazy children, resolves the importer and then folds the program with reflect::fold_program, which lives in a sibling module. It returns the schema plus the Vec of ResolvedLazy.

compile_lazy_as_routes clears every lazy flag, because the compiled path already makes each page its own dynamically imported chunk. write_lazy takes a serializer as a dyn Fn reference and writes each child at its orb_ref, recursing for nested ones with the parent directory as the new base. The io Result type carries file errors.

resolved_tree, resolved_value, resolved_json and program_json produce the output text. They serialize to a canonical key-sorted value, attach the awaiting-server skeleton predictions from the await_render module, and print repeated shapes once as `$def` entries. write_resolved_lazy joins write_lazy with resolved_json.

Other parts of the compiler call these functions from the resolve entry points and the CLI. The shell and loader code reads `lazyPages` from the written schemas.
