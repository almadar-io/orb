## What this file is for
Lines: 1-72
This file is the loader for language data in the base crate of orbital-core. The language data is the pattern vocabulary from the installed core package, the operator table from the installed std package, and some related tables. Nothing is baked into the binary: the module header says the data is read from the installed, version-pinned packages, with no embedded fallback and no environment override. One loader serves both the lolo front end and the compiler.

The top of the file shows conditional compilation. Attributes such as cfg with feature std choose between code for a normal host and code for a bare-metal host with no filesystem; on that host PathBuf is simply an alias for String. A cfg attribute removes the item from the build when the condition is false. The file also defines constants for the package names, the language range this kernel reads, and four error codes. Three small functions wrap the semver crate: language_satisfies, std_peer_satisfies and core_satisfies all end in the private semver_satisfies, which parses a range and a version and asks whether they match.

```mermaid
flowchart LR
A[core package] --> D[load_language_data]
B[std package] --> E[load_operator_data]
D --> F[LanguageData]
E --> G[OperatorData]
```

## Data structs and the error enum
Lines: 74-219
LanguageData holds the raw text of the data files: patterns, component mapping, event contracts, services, binding rules, program types, protocols, and a vector of theme texts, plus the language version and where it was read. OperatorData holds the operator table text and the std version. Both derive Clone and equality traits so they can be compared in tests.

LanguageDataError is an enum with one variant per failure: NotInstalled, LanguageUnread, Incompatible, Unimplemented, Unreadable, Invalid and PackIncompatible. It derives Error from the thiserror crate, a macro that writes Display from the error attributes. Each message can interpolate fields, and NotInstalled even calls a function. The code method matches on self and maps every variant to one of four stable string codes, using a match guard to give a missing std package its own code. needs_install uses the matches macro to say whether installing would help.

install_command and not_installed_message produce the shared advice text: orb update for core and std, orb add for any other package. The comment says the compiler, the lolo loader, the CLI and this file all use that one function, which keeps the wording from drifting.

## Host release and the two loaders
Lines: 221-308
HOST_RELEASE is a static OnceLock holding a static string slice. register_host_release lets a host name its release once at start-up; set returns an error if already filled, and the function then returns the version already registered. running_version falls back to the crate version from the CARGO_PKG_VERSION environment variable, read at compile time by the env macro.

load_language_data finds the core package, checks its language version with core_language, validates the program types and protocols by calling parsers defined elsewhere, then reads each declared file. Each step uses map_err to turn a lower error into an Invalid variant, and the question mark operator to return early. load_operator_data does the same for std, calling installed_language and require_language, reading the operators text and then checking every entry. Both are marked as pure: they take directories as arguments and touch no global state, which is why they can be tested with temporary folders.

## Checking the operator table
Lines: 310-441
check_operator_entries parses the operator JSON and tries to deserialize each category and operator as the registry types EmbeddedCategory and EmbeddedOperator, defined in the registry module. This refuses a table from a newer std that this binary cannot read, naming the entry instead of panicking later. The function builds small closures, invalid, section and unreadable, that capture data by reference. A closure is an anonymous function that can use variables from the scope around it.

check_option_since checks that each optionSince entry names a plain release version and a path the operator really declares. declares_path is a recursive function that walks a type description, looking through arrays and unions; it uses let else and match with a binding pattern, inner at Value Object. release_newer compares two semver versions. unimplemented_rust_operators lists operators whose category targets rust but that a probe function says the evaluator cannot resolve, filters with chained iterator adapters and sorts the result.

## The language block reader
Lines: 443-633
LanguageBlock holds the package record, the orbLanguage block as a JSON map, and the path of package.json. Its methods declared_path, read_json_dir and read turn a field name into a path under the package root and read the text. read_json_dir lists a directory, keeps files with a json extension, sorts them and reads each one; collecting an iterator of Result values into one Result stops at the first error.

read_language_block finds a package through find_npm_package, from another module, reads its package.json and takes the orbLanguage key. A comment explains why the block lives at its own top-level key: an orb block would be read as a behavior package by older binaries and break them.

core_language takes an optional language string, an error constructor passed as impl Fn, and returns the version if this kernel reads it. Passing a closure for error construction lets each caller decide what Invalid should say. require_language checks the range a package declares against the installed core language. installed_language and working_dir support them; working_dir maps an Unsupported error kind, which a browser reports, to NotInstalled.

LANGUAGE_DATA is a public static OnceLock. install_language_data sets it for hosts that cannot walk the disk, and the expect attribute for a clippy lint records why a large error type is accepted. language_data returns the installed data, or loads it lazily, and does not cache a failure.

## Preflight, the bundle and the operator cache
Lines: 635-900
language_data_after_preflight panics when the data is missing, for accessors that cannot return a Result; the comment says every Result-returning entry point calls language_data first, so a panic means one skipped that step. preflight runs the language, operator and vocabulary pack checks in order.

install_language_bundle and language_bundle_json are twins: one reads a JSON bundle assembled by a host, the other writes the same bundle from installed data using the serde_json json macro. parse_language_bundle validates a bundle with the same checks as the disk loaders and returns a tuple of three values. bundle_pack reads one vocabulary pack and checks its language range.

OPERATOR_DATA is a second OnceLock with the same pattern: install_operator_data, operator_data, operator_data_if_loaded and operator_data_after_preflight. The if_loaded variant never touches the filesystem.

## The operator probe
Lines: 901-904
OperatorProbe is a type alias for a plain function pointer taking a string slice and returning bool. A function pointer is a value that names a function, with no captured state, so it is cheap to pass and store.

## Certifying the operator table
Lines: 905-921
certify_operator_data uses unimplemented_rust_operators and the probe to refuse an operator table that names a rust-target operator the evaluator cannot resolve. It maps a parse failure to Invalid and a non-empty missing list to Unimplemented, which carries the names of the missing operators. Otherwise it calls certify_os_operator_coverage.

## Operating system coverage and use
Lines: 922-936
certify_os_operator_coverage checks that every operating system operation this binary carries, listed by OsOp ALL from the os module, is declared in the table, and reports the lacking names with advice to update. This catches a table that predates the binary.

The rest of the crate uses this file as the single source for language data. The registry module reads the services, patterns and operator text through language_data_after_preflight, the protocols module reads protocols through language_data, and the CLI and wasm hosts call preflight or install_language_bundle first. The evaluator crate, defined elsewhere, supplies the probe for certification.
