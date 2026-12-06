## What this file is for
Lines: 1-28
This module is the behavior-contract registry slice for the lolo resolver. Every behavior package publishes its contracts from its own lolo files, lowered on demand and cached by content hash, and there is no separate contracts file. The header explains that orbital-lolo runs before orbital-compiler and cannot import compiler data without a circular dependency. So each behavior's slim slice is derived here: for each trait, what entity fields it requires and which config keys can be overridden with which types, plus the page names. The std package is an ordinary installed behavior package, and LoloContracts::load errors when none is found.

The resolver uses this for parse-time checks of uses imports: unknown trait or page references, rebind constraints where the target entity must contain what the trait requires, and typed config overrides. The compiler re-verifies afterward as a backstop. The imports include serde Deserialize, sha2, the Arc, Mutex and OnceLock types, thiserror, and package types from the base crate. STD_PREFIX is the constant almadar-std.

## Contract types
Lines: 30-95
Behavior is a struct with maps of trait contracts and orbital contracts, a list of page names, and the app-level config knobs with their lolo types. It derives Deserialize and Clone. The serde attribute default on a field fills a missing field with its default value, so a behavior baked before a field existed still loads, and rename maps app_config to the JSON key appConfig. TraitContract holds the entity fields the trait reads, the overridable config keys with types, and the shape of knobs that hold catalog keys. OrbitalContract holds only config.

The impl block on Behavior adds small queries: has_trait, has_page, has_orbital, trait_contract and orbital_contract. They use contains_key, any and get, and return borrowed Options so no clone happens.

## Errors and slices
Lines: 97-180
Ambiguity names a behavior found twice, with the two package labels, and is never settled by precedence. LoadError is a thiserror enum with NoLoloSource and StdNotInstalled, whose message is computed by a function call inside the error attribute. Slice is a private enum with two cases: Declared holds an in-memory map and Live points at a package's lolo tree. LiveSlice holds the root path. ContractError says why a live lookup failed: Ambiguous with the Ambiguity, or Unreadable with a reason. A From implementation converts Ambiguity into ContractError, so the question mark operator converts it.

LiveSlice::index calls indexed_registry from the base crate, a process-wide index that is walked on first use and again only when a folder it listed changes, and translates the base error: a duplicate behavior name becomes Ambiguous with both file paths, and anything else becomes Unreadable. file and keys read from that index. A name two files claim is refused, never resolved to whichever was found last.

```mermaid
classDiagram
LoloContracts --> Slice : std and others
Slice --> LiveSlice : Live
Slice --> Behavior : Declared
Behavior --> TraitContract : traits
Behavior --> OrbitalContract : orbitals
```

## The live lowering cache
Lines: 182-299
LoloContracts holds the std slice, a vector of other packages with a label, prefix and slice, and the packages. LiveLowering is an enum: Lowered carries an optional program and the contract, and Cycle means an import cycle reached the file while it was being lowered. LOWERED_PROGRAMS_KEPT is 64. LiveKey is a type alias for a path and the package set. LiveEntry stores a content hash, an optional program, the contract and a read set. LiveCache holds a HashMap of entries and a VecDeque of recent keys. Its touch method moves a key to the back and, while more than 64 are recent, clears the schema of the oldest, so every contract is kept but only the latest programs are.

live_cache returns a static Mutex around the cache, created lazily by OnceLock. live_lowering reads the file through read_set, hashes it with Sha256, and builds the key. It looks in the cache for an entry whose hash and read set are still current, and returns it when it has what was asked, replaying the reads so outer callers see them. If not, it checks a thread-local set to detect a cycle: inserting the path returns false when it is already being lowered. It then starts a read set, parses and lowers inside a tracing span, ends the read set, builds the Behavior from the program with from_program, stores the entry and returns.

## Lowering entry points and the slice lookup
Lines: 301-357
live_contract returns the contract or None on a cycle or a failure, logging a warning for the failure, since the compiler checks the call site again. lower_live_file is public and returns the program, cloning it from the Arc, or lowering again by itself when the program was pushed out or a cycle is in the way. The lib.rs lower_file function calls it.

Slice::load picks the root path from a live registry or the lolo source, or returns NoLoloSource. Slice::get looks up a key in a declared map or through the live index, and Slice::keys lists the names. A match on both fields at once uses a tuple pattern.

## LoloContracts
Lines: 359-483
load_shared caches one LoloContracts per package set in a static map. It builds a key from each package's path, prefix, name, version, registry root and lolo source, returns a hit if there is one, and otherwise loads and stores it, first dropping entries whose path list is different so old sets do not pile up. load goes through the packages, puts the std prefix package in one slot and the rest in a list, and returns StdNotInstalled if std is missing.

get_behavior applies the ruling that std comes first and is authoritative. On a std miss it searches the other packages. One hit resolves the name, two give an Ambiguity, and none give Ok of None. from_parts builds contracts from in-memory maps for tests. import_paths lists every behavior as an import path and key, with std as std/behaviors/key and others as prefix and key, sorted.

## Deriving a contract from a program
Lines: 485-656
js_to_lolo converts a JS type name to a lolo type name. config_types follows the core package's inferConfigType: the declared type, or the type of the default value, run through js_to_lolo. wired_config_types handles a composed trait's config that only wires a knob to the orbital's or app's own knob, tagged unknown. It reads the binding text, strips the prefix @config., and takes the type of that outer knob, so the override is still checked. Let-else statements skip every case that does not match.

Behavior::from_program builds the contract from a lowered OrbitalSchema. It walks each orbital's traits, using a match on TraitReference: an inline trait yields its entity contract requires and config types, and a reference trait takes the name from its name or the last segment of its reference and gets wired config types. entry with or_insert keeps the first contract for a name. It collects page names, skipping empty or duplicate names, and sorts them. behavior_key_from_path strips an .orb or .lolo suffix and returns the last path segment.

## Tests and how the crate uses the file
Lines: 658-807
The tests build temporary folders. Two files in one package claiming the same name are refused naming both, with a control that distinct names are both found, and an unreadable tree is an error and not an empty package. Two tests set directory times back to show that an index still sees a new file when a folder's size moved, and that a recently stamped directory is read again on a miss. The cache tests build a minimal std package, lower more than 64 tiny programs and check the kept count never passes the bound, and that a program pushed out lowers again to the same program while its contract stays known. The last test checks behavior_key_from_path for canonical and browse paths.

The resolver and lib.rs call get_behavior, import_paths and lower_live_file. The base crate defines the package, registry and read set types used here.

```mermaid
stateDiagram-v2
[*] --> Miss
Miss --> Lowering : read file and hash
Lowering --> Cached : contract and program kept
Cached --> Cached : hash and reads current
Cached --> ContractOnly : pushed out of 64 recent
ContractOnly --> Lowering : program asked again
```
