## What this file is for
Lines: 1-52
This file handles language packs. Every language except English is an installed npm package whose package.json has a top-level orbVocabulary block naming a language range and a vocabulary file, and that file is one I18nDefinition. Packs are discovered node-style, like behavior packages: each ancestor node_modules nearest first, the user store last, the nearest copy winning per package name. The module comment notes that it is the twin of two TypeScript functions in the core package.

The imports show how the crate supports builds without std. Several use lines carry cfg(feature = std), such as HashSet, fs, Path, PathBuf and serde_json Value, and a type alias gives PathBuf as String when std is absent. OnceLock comes from the crate's sync module. It also imports the coverage checker and the English tables from sibling modules, node_modules_dirs and user_store_dir from behavior_packages, and version helpers from language_data.

VOCABULARY_BLOCK is the public constant for the manifest key. VocabularyPack holds the package name, version, language range and the parsed definition. The helper invalid builds a LanguageDataError::Invalid from anything that converts into a PathBuf, using the impl Into bound, which accepts both a path and a string.

```mermaid
flowchart LR
A[node_modules rungs] --> B[package_dirs]
B --> C[read_pack]
C --> D[VocabularyPack]
D --> E[validate_packs]
E --> F[install or discover]
```

## Finding the packages
Lines: 54-183
package_dirs lists the package folders in one node_modules directory, flattening scoped folders that start with an at sign, and sorts them by name for determinism. A let else returns an empty list if the folder cannot be read.

discover_vocabulary_packs is the public entry and calls discover_for with a closure that asks for the installed language. discover_for takes an impl Fn that answers the language, so tests can pass a fake. It loops through the rungs from behavior_packages::node_modules_dirs and each package folder, reads package.json, maps IO and JSON errors into the pack error type, skips any manifest without the vocabulary block, requires a name, and skips a name already seen, so the nearest wins. The installed language is asked only once a pack is found, through Option::insert, which stores a value and returns a mutable reference to it. Packs are sorted by package name and validated before they are returned.

read_pack reads a block field through a closure that returns an error naming the missing key. It checks the language range with language_satisfies. A mismatch is a PackIncompatible error, and a malformed range is Invalid. It then reads the vocabulary file and deserialises it into an I18nDefinition with from_json_str.

## Validation
Lines: 185-248
validate_packs refuses packs that would make a program ambiguous. It builds a map of definitions with English first, tracks which package owns each language code with a BTreeMap of code to package name, rejects a pack that claims the code en, and rejects a code claimed by two packs, using the old value returned by BTreeMap::insert to name the other package. The map borrows names from the pack slice, so no strings are cloned for it.

It then calls check_translation_coverage and keeps only the fatal kinds: Empty, SelectorNotUnique, Collision and Inconsistent for non-English languages. A missing word is not fatal, since English spellings stay legal. Each problem is formatted with the owning package, language, kind, section and key, and the optional detail. If any are fatal, the function returns one error with all of them listed, one per line. The matches! macro with alternative patterns expresses the filter.

## Process wide installation
Lines: 250-277
INSTALLED is a static OnceLock holding the packs. install_vocabulary_packs validates the packs and sets the lock, ignoring the result of set, so the first install wins. It exists for hosts that cannot walk node_modules, such as wasm, which receive packs through a language bundle.

vocabulary_packs returns a static slice. If a value is installed it returns it. Without std, it returns a NotInstalled error. With std, it finds the working directory, discovers packs and stores them with get_or_init. The two cfg blocks are mutually exclusive, so exactly one is compiled as the function's tail expression. A failure is not cached, so a later call can try again.

```mermaid
stateDiagram-v2
Empty --> Installed : install_vocabulary_packs
Empty --> Discovered : vocabulary_packs walks
Empty --> Failed : error not cached
Failed --> Empty : retry
```

## Tests
Lines: 279-496
The tests build real packs in temporary folders. A helper makes a unique directory from the tag, process id and a nanosecond timestamp, write_pack writes a manifest and a small vocabulary, and discover calls discover_for with a fixed language of 1.2.0, so no core is needed.

The cases cover: every package declaring the block is a pack, sorted by name, including scoped ones; no packs is English only and not an error; the user store is last and a project copy shadows it; two packages claiming one code are refused, naming both; a pack for another language range is incompatible with the code ORB_LANGUAGE_DATA_INCOMPATIBLE; discovery never asks for the language when no pack exists; an old compiler field in place of language is invalid and the error names orbVocabulary.language; a selector that English already uses is refused as SelectorNotUnique; two English words on one spelling are a Collision; one word spelled two ways across sections is Inconsistent and names pack, section and word, while the same spelling in two sections or a word in only one section loads; English cannot be replaced; and a missing vocabulary file names the package.

## How the crate uses this file
Lines: 496-496
The coverage test in the sibling coverage module calls discover_vocabulary_packs to check installed packs. Elsewhere, hosts call install_vocabulary_packs or vocabulary_packs to get the languages the parser and the translators can use. Those callers live in other modules and crates.
