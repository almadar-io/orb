## What this file is for
Lines: 1-53
This file derives the catalog rows: one BehaviorRow per behavior an installed package ships. As the header comment says, rows are derived on read from the package tree, the .lolo header and, when asked, the lowered program. No cache policy lives here; whether a listing is cached is std's decision. It is a private child module of reflect.

Constants set the work plan: eight worker threads, an eight megabyte worker stack, a maximum import depth of sixteen, and a reload of the loader every forty eight files. RowDepth is a Copy enum with two variants, Header and Program, choosing whether a row is read from the header text alone or from the lowered program. BehaviorRow is the public record, with fields for name, dirs, level, topic, exposure, description, capabilities, pattern, traits, default entity name and connectable events. ProgramFacts is the private intermediate.

Lookup is a type alias for a borrowed trait object, a reference to a dyn Fn that maps a name to an optional Rc of JSON. It shows how a closure can be passed without generics.

```mermaid
flowchart LR
A[RowDepth] --> B[row_at]
B --> C[header_row_of]
B --> D[row_of]
D --> E[program_facts]
E --> F[BehaviorRow]
```

## Reading JSON programs
Lines: 54-182
The row logic works on untyped serde_json Values rather than schema structs. Tiny helpers array, str_of, local_machine and basename keep the lookups short; array returns an empty slice for a missing key, which shows how unwrap_or on an Option of a reference avoids allocation.

dotted_ref splits a reference like Alias.kind.Name into parts, finds the alias in the orbital's uses, and returns the file it imports plus the name. trait_machine returns a trait's own machine or follows its ref to another behavior, using a HashSet named seen to stop cycles, and recursing through the first orbital of each target. raw_trait_machine handles a trait written as a plain string, looking up the sibling trait of that name. orbital_machine picks the first trait that has its own machine, else the first that resolves to one.

import_target follows reference.ref of an imported orbital to its program and position. signature_traits lists an orbital's own traits and then those of the imported orbital that survive only or omit filters, prefixed with the importing orbital's name; the depth parameter cuts off at the maximum depth. signature_entities does the same for entity names. Both are recursive functions with explicit depth limits.

## Program facts and the loader wrapper
Lines: 183-282
program_facts returns an Option, None when the program has no orbital. It collects machines, sorts the state names, gathers connectable events while skipping INIT and repeats by letting HashSet insert act as the filter, resolves the default entity name (an imported one, else the inline name, else Item) and de-duplicates trait names. The question mark operator on Option exits early with None.

Programs holds borrowed packages and owners with the lifetime a, an ExternalOrbitalLoader from the compiler crate and a HashMap cache of Rc Values. Rc is single thread reference counting, which is fine because each worker builds its own Programs. new builds the loader from the current directory. orb_of looks the owner package up by name, and orb_in loads a spec of prefix and name, caching the serialized schema; a cache hit clones the Rc. owners_of maps each behavior name to the first package that registers it, using the entry API with or_insert.

## Building rows
Lines: 283-380
header_row_of parses the .lolo app header and its tags and builds a row without traits, entity or events. It works from text alone, so the program is never lowered. row_at chooses: at Header depth it tries to read the .lolo file and falls back to the program route only on NotFound, matching on the error kind and bailing on any other I/O error. row_of loads the program, builds a lookup closure that records the first failure in a RefCell, because the closure cannot return an error, runs program_facts, and then reports the stored failure. It then reads the .lolo text if present, computes tags, exposure and level, and calls build_description from orbital_core.

The RefCell use shows interior mutability: a value changed through a shared reference, with the borrow rules checked at runtime instead of compile time.

## Parallel package scan
Lines: 381-439
PackageRows holds rows and a list of skipped behaviors with a reason. package_rows takes the package index and depth, lists indexed files, reads hand authored behaviors, and then fans work out to threads. It uses std::thread::scope so spawned threads may borrow local data, and Builder with a stack size. An atomic counter, fetch_add with SeqCst ordering, hands each worker the next file index, so work is dynamic. Each worker keeps its own Programs and rebuilds it after RELOAD_EVERY files, which limits memory growth.

Results go into a vector of Mutex slots, one per file, so each worker writes only its slot and order is preserved. After the scope ends, the slots are unwrapped with into_inner, a missing slot is an error, and errors from a single file become skipped entries formatted with the alternate display that shows the whole error chain.

```mermaid
sequenceDiagram
participant P as package_rows
participant W as Worker threads
participant S as Slots
P->>W: spawn eight workers
W->>S: write row by index
P->>S: read in file order
S-->>P: rows and skipped
```

## Tests and how the crate uses this file
Lines: 440-506
The tests build JSON programs by hand with the json macro and a facts helper that supplies other programs through a closure. They cover sorted states and trait names, a composed trait that follows its target and adds nothing when the target is missing, imported orbital traits under only and omit, empty programs and de-duplication, and the INIT filter with the entity fallbacks.

The parent module imports package_rows and BehaviorRow and re-exports RowDepth. Its catalog_rows function calls package_rows for each scope package and filters the rows by directory and exposure.
