## What this file is for
Lines: 1-58
This file finds and reads native renderer packs. A pack holds the generated renderer sources and pattern fixtures for one shell target such as ios or android. The header says these live in the shell repositories and ship beside the templates, and are read from disk at emit time, never baked into the binary, so a renderer change is a submodule bump rather than a Rust rebuild. A pack package.json carries an orbRenderer block with the target, renderer interface version, pattern registry version, coverage list and the sources and fixtures directories.

Three error codes are constants. pack_dir_name builds the directory name. The private shipped_dir looks first at the ORBITAL_SHELLS_DIR environment variable, then walks up from the running executable through templates and shells folders at several depths. The question mark operator on Option values ends the function early with None. shell_template falls back to the shell crate own templates folder with unwrap_or_else, which only builds the fallback path when needed.

## The pack and its errors
Lines: 60-123
RendererPack is a struct that owns everything it read: package name, version, root, target, interface number, registry version, coverage, and sources and fixtures as vectors of pairs of strings. The impl adds source, which finds a file by relative path and returns a borrowed str, and covers, which asks whether a pattern is in the coverage list with any.

RendererPackError is an enum with NotInstalled, Incompatible and Invalid. It derives Error from thiserror, with messages that tell the user what to do, such as reinstall orb or set ORBITAL_SHELLS_DIR. code and needs_install work like the matching methods in the language data loader: a match maps each variant to a code, and matches tests for NotInstalled.

```mermaid
classDiagram
RendererPackError <|-- NotInstalled
RendererPackError <|-- Incompatible
RendererPackError <|-- Invalid
RendererPack --> RendererPackError : load may fail
```

## Locating and caching a pack
Lines: 125-171
files_under is a recursive function that fills a Vec of paths passed as a mutable reference. A mutable borrow lets the callee push into the caller vector without returning a new one. Errors propagate with the question mark.

find_renderer_pack picks the shipped directory, else the local directory when it exists. It uses or_else with the bool then method, which gives Some only when the condition is true. If neither exists it returns NotInstalled.

installed caches results per target. It declares a type alias Cache for a map from target name to a leaked static reference. A static OnceLock holds a Mutex of that map; a Mutex lets only one thread use the value at a time. A poisoned lock, one whose holder panicked, is recovered with into_inner. Each new result is moved to the heap with Box new and then Box leak, which gives a static reference that lives for the whole process. Returning a reference to a Result then converts the Ok side to a reference and clones the error with map_err.

## Loading the pack from disk
Lines: 173-292
load_renderer_pack reads package.json and checks the manifest exists. It builds an invalid closure that takes a path and a reason. A closure that returns the error type keeps the many error sites short. It then parses the JSON, takes the orbRenderer block, and uses str_field to read required string fields with a clear missing message.

It checks that the declared target matches, reads the version, and reads rendererInterface as a u64. If the number differs from the expected one the pack is refused as Incompatible with both numbers. It collects coverage names with filter_map, reads every file under the sources directory, sorts them, and turns each path into a path relative to the sources directory with backslashes replaced so that results are the same on every operating system. Reading all of them collects into one Result. Fixtures are the json files of the fixtures directory, named by file stem. At the end the struct is built.

```mermaid
flowchart LR
A[package.json] --> B[orbRenderer block]
B --> C[interface check]
C --> D[sources]
C --> E[fixtures]
D --> F[RendererPack]
E --> F
```

## Tests and how the crate uses it
Lines: 294-419
The tests build fake packs in temporary directories with a helper, pack, and tmp makes a clean directory per test. They show a local pack is found when no shipped one exists, a missing pack gives the not installed code and a message naming ORBITAL_SHELLS_DIR, an interface mismatch names both numbers, and a wrong target or missing block is invalid. One test checks the template fallback path, and the last scans sibling shell repositories to assert that each carries its scaffold under templates and has no old layout folders.

Shell crates call find_renderer_pack or installed with their own interface number when they emit an app, and shell_template to locate scaffolds. The callers are defined in the shell crates.
