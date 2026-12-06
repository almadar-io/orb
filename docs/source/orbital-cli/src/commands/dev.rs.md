## What this file is for and the scratch directories
Lines: 1-55
This file holds the native resolution helpers shared by CLI programs and execution, as its doc comment says. It sits in the commands folder of orbital-cli and is the place where a program path becomes a resolved program that a host can boot. Most of its length is a set of caches that avoid resolving the same program twice.

ResolvedProgram wraps a tempfile TempDir. A TempDir is a guard that deletes its directory when dropped, so the directory goes away on every exit path, including errors. This is ownership used for cleanup, often called RAII. Its path method returns program.orb inside that directory. scratch_dir_in builds a directory with a random suffix under a parent, so no two runs share a path, and scratch_dir uses the system temp folder.

resolve_to_temp parses a file with orbital_compiler parse_file and passes the schema on. resolve_schema_into reads CompilerOptions from the environment, calls resolve_program_with_path, writes the resolved JSON into the run's directory and then writes the lazy pages beside it. The functions called from the compiler crate are defined elsewhere.

```mermaid
flowchart LR
A[resolve_to_temp] --> B[resolve_schema_to_temp]
B --> C[resolve_schema_into]
C --> D[ResolvedProgram]
C --> E[scratch_dir_in]
```

## Lazy pages and resolved entries
Lines: 57-200
LazyPage is a struct that derives serde Serialize and Deserialize. It records the orbital name, the orb_ref file, an optional cache key, an optional held schema, and nested lazy pages. LazyPage::of takes a ResolvedLazy by value, which moves it, and keeps the program in memory only when the page has no cache key or storage is off. Recursion through the nested pages uses map and collect. lazy_page_of searches pages and their children for a file, joining each importer folder, and returns a borrowed reference whose lifetime a ties it to the input slice.

LazyPageGone is a tuple struct that implements Display and the std Error trait with an empty impl, so it can be returned as a typed error and downcast later.

ResolvedEntry holds the schema, the lazy pages, an optional Arc of a dyn LazyResolveCache trait object, a ReadSet of every file the resolution read, and a read_as_it_is flag. Its methods give read access, and program_of returns a held program or reads it back from the cache, failing with LazyPageGone. current_lazy_program answers one page if the importer file and the page's own reads are unchanged, without checking every file in the whole program. lazy_resolved rebuilds the full list with a nested function.

```mermaid
classDiagram
ResolvedEntry --> LazyPage : lazy
ResolvedEntry --> ReadSet : reads
ResolvedEntry --> LazyResolveCache : cache
LazyPage --> LazyPage : nested lazy
LazyPageGone <.. ResolvedEntry : error
```

## The resolve cache and the disk cache
Lines: 202-414
ResolvedKey is a type alias for a path and a settings string. ResolvedCache keeps a HashMap of Weak pointers, so an entry lives only while some caller holds an Arc, plus a VecDeque of strong Arcs for the most recent eight, set by RESOLVED_RECENT. Its get, insert, touch and remove methods maintain both. A Weak reference does not keep a value alive and upgrade returns None once it is dropped.

RESOLVED is a static Mutex around the cache, built with LazyLock, so it is created on first use. RESOLVING is a map of per-key gates, and the thread_local RESOLVING_HERE records which keys this thread is resolving so a resolution that reaches itself again does not wait on itself. settings_key hashes the package list, scopes and the nominalize flag with Sha256.

DerivedLazyCache stores resolved lazy behaviors on disk under a folder per toolchain. LAZY_TOOLCHAIN_TTL is seven days, and open removes folders written by the same binary under another toolchain hash and folders unused beyond the TTL. write stages bytes in a NamedTempFile and persists it, so a file appears whole or not at all. The impl of LazyResolveCache for this struct provides get and put, and put writes to defs-aware JSON through def_refs and replaces the older key in a slot. StoringProgram and StoredProgram are the stored shapes of a whole program, and stored_program returns it only while every read file is current.

```mermaid
flowchart LR
A[RESOLVED] --> B[ResolvedCache]
C[LAZY_CACHE] --> D[DerivedLazyCache]
B --> E[ResolvedEntry]
D --> E
```

## Resolving a file once
Lines: 416-612
store takes a schema, resolves it through the lazy resolver, ends the read recording, and builds an Arc ResolvedEntry. A file that was already a resolved program is returned as it is and never held, as the comment on EXEC-LOAD-1 explains. Otherwise the entry is written to the disk cache, either now or on a spawned thread, and inserted in the memory cache with a debug event from tracing.

resolved_file is the main entry point. It first tries resolved_hit. It then takes a per-key gate, locks it, and tries again, and then the disk through disk_hit. On a miss it marks the key as in progress for this thread and resolves either in a child process through resolved_by_child or in this process with resolve_uncached. The gate is released and removed when its Arc count is two. A mutex poisoned by a panic is recovered with unwrap_or_else and PoisonError::into_inner.

resolved_by_child, only inside a server, runs the same executable with the argument __resolve and reads a JSON reply, so the resolve's memory ends with the child process. resolve_child is the internal entry that does it. resolve_options attaches the lazy cache. resolved_with_lazy and resolved_lazy_page re-resolve once if a lazy page left the cache.

```mermaid
sequenceDiagram
participant C as caller
participant R as resolved_file
participant M as memory cache
participant D as disk cache
C->>R: path
R->>M: resolved_hit
R->>D: disk_hit
R->>C: Arc ResolvedEntry
```

## The command cache
Lines: 614-842
resolve_command_to_temp resolves a command program. If std_command_key says the program is one that std ships, it calls cached_resolve with a directory under the derived folder, otherwise it just calls resolve_to_temp. derived_dir reads ALMADAR_DERIVED_CACHE or falls back to the home folder. path_bytes returns raw bytes with a cfg for Unix versus other platforms, which is conditional compilation. feed hashes a label and value with length prefixes so fields cannot run together.

feed_toolchain hashes the executable size and modified time and the installed language data. entry_stem and std_command_key produce the entry name and key.

cached_resolve takes a closure, impl FnOnce, that builds a program on a miss. On a hit under a shared file lock it copies the entry to a fresh run directory through cached_entry, which checks the reads are current. On a miss it builds, stages the copy in a temp directory, takes an exclusive lock, swaps the old entry out by rename, and deletes stale siblings. entry_lock uses the standard file lock and lock_shared methods. copy_tree copies directories recursively and skips the reads file.

## Where the tests begin
Lines: 844-900
The test module imports the lazy types and uses a helper that builds a CachedLazy with a small schema. The first tests check that a lazy behavior stored on disk is read by a later process, that storing again replaces the older entry but keeps other behaviors, that another toolchain's entry or a corrupt file is a miss, and that a new toolchain folder replaces the same binary's older folders.

## Lazy cache and stored program tests
Lines: 901-1062
These tests keep going with the toolchain folder rules: another binary's folder and an unmarked folder stay, and reopening keeps entries. They check that a page the cache holds is read from it and is not kept in the entry, that a stored program reads back as it was resolved with its lazy pages and reads, and that it is not read back once an imported file changes or the stored file is corrupt. Several tests are named control or edge, marking the baseline case and the boundary case.

Further tests record file reads with the read_set module and build a site that imports one lazy page. They show a page is answered when only an unrelated file changed, but is resolved again when its own file or the importer's file changed. A page missing from the cache is reported as an error, never answered as empty.

```mermaid
flowchart LR
A[put] --> B[get]
A --> C[put_program]
C --> D[stored_program]
D --> E[reads is_current]
```

## Memory cache and command cache tests
Lines: 1063-1306
One test checks a cache entry written with shared subtrees stores a repeated string once. The memory cache tests insert ten programs and check the oldest two are released while a program a caller still holds stays past the bound of eight.

The cached_resolve tests use a counting closure with a Cell. A hit answers without building again and gives each run its own directory. Another key builds again and replaces the stem's older entry. A partial staging folder is never read and a failed build stores nothing. An entry is reused until a file its build read changes, then rebuilt in place. A missing reads file counts as a miss. Eight threads rebuilding one stale entry each get the right program, and entries under two std trees do not evict each other.

```mermaid
stateDiagram-v2
[*] --> Miss
Miss --> Stored : build and persist
Stored --> Hit : reads current
Stored --> Stale : file changed
Stale --> Stored : rebuild
```

## Resolve tests and cleanup tests
Lines: 1307-1550
The fixtures POST and SITE are small JSON programs, where SITE imports post.orb. Tests check that a second resolve of an unchanged program returns the same Arc, found with ptr_eq, and that a changed import, a changed program file, or a change two levels down resolves again. Requests for one wide program arriving together through a Barrier share one resolution, while different programs resolve separately. One test checks a build-time describe that resolves another program finishes instead of waiting on its own lock, using a channel with a timeout.

A resolved source is read as it is and not held in the cache, while an unresolved source is held, and a program edited many times keeps one entry. The last tests check that a resolved program leaves nothing in the temp folder after drop, that hits and misses both clean up, that a failed resolve leaves nothing, and that sixteen parallel resolves each use their own directory.

## How the crate uses it
Lines: 1550-1550
The functions here are pub(crate) so the rest of the crate can use them. The sibling program_command file calls resolve_command_to_temp and resolve_to_temp to boot a program from a path, and program_compile calls scratch_dir. The doc comments name resolved_file, resolved_with_lazy and resolved_lazy_page as the readers of the shared cache, and resolve_child as the internal entry the bootloader runs for __resolve. Who calls those readers is defined elsewhere in the crate.
