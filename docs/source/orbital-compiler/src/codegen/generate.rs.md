## What this file is for
Lines: 1-49
This module is the high level generation API of orbital-compiler: the full pipeline from schema to intermediate representation to shell to generated code. It imports the compile phases, the IR and schema types, the Shell trait and ShellError from orbital_core_base, and the thiserror derive. It also re-exports Backend, GeneratedFile, GeneratedOutput, ShellMode and locale_alternates from the core with pub use, so older consumers of orbital_compiler::generate keep compiling.

GenerateError is an enum deriving Debug and Error from thiserror. Each variant has an error attribute holding a display template. The from attribute on a field makes thiserror generate a From implementation, so the question mark operator converts a CompilerError, a ShellError, an io error or a ShellFailure into a GenerateError automatically. Backend carries a plain String. A manual From implementation maps core's WriteError variants onto the matching GenerateError variants, a match that renames cases.

```mermaid
classDiagram
GenerateError <|-- Compile
GenerateError <|-- Shell
GenerateError <|-- Io
GenerateError <|-- Backend
GenerateError <|-- ShellProgram
```

## Options and the first entry points
Lines: 50-138
generate_from_oir is generic over S, which must implement Shell, and B, which must implement Backend, declared in a where clause. It forwards to write_project in the core with the options converted by write_options. GenerateOptions has a compiler field, copy_template, clean and mode, and derives Debug and Default. A comment explains that Clone was dropped. The impl block gives write_options, which copies the fields a shell needs.

GenerateResult is a type alias of Result with GenerateError. generate_from_file takes impl AsRef of Path for the paths, which lets callers pass strings, paths or path buffers; it forwards to generate_from_file_with_source with the schema path used as the source path. That variant exists for schemas written somewhere other than their source, such as a lowered .lolo, so imports resolve against the source path. It passes a closure to the using variant that calls generate_from_oir.

## The resolved pipeline
Lines: 139-217
generate_from_file_with_source_using takes a write parameter of type impl FnOnce, a closure that may be called once and may consume what it captured. It forwards to the resolved variant with a closure that ignores the split program. SplitProgram is a type alias for a tuple of an OrbitalSchema and a list of ResolvedLazy values: the program with its lazy behaviors resolved apart.

generate_from_file_with_source_resolved is the real pipeline. It opens a tracing span with a target and the file, and the entered guard keeps it open until the end of the scope. It resolves the split program from the parsed file. If there are no lazy behaviors the IR is compiled from the split program directly, avoiding a second resolve; otherwise it uses compile_file_with_source. It builds the message catalogs and the page heads, stamps the heads into the split program, then calls write with the IR, the split and the output directory. After that it writes routes.json from route_manifest, copies the source schema to schema.orb, writes lazy behaviors, and writes resolved.orb. Errors from other types are lifted with map_err and std::io::Error::other.

```mermaid
sequenceDiagram
participant G as generate resolved
participant P as phases
participant W as write closure
participant D as Output directory
G->>P: resolve split program
P-->>G: SplitProgram
G->>P: compile to OIR
G->>W: oir and split
G->>D: routes.json and schema.orb
G->>D: resolved.orb
```

## Backend registry
Lines: 218-250
BackendRegistry holds a HashMap from a name to a boxed trait object, Box of dyn Backend. A trait object lets different backend types live in one collection and be called through the trait. register inserts a backend under the name it reports. get returns an Option of a reference to the trait object, converting the box with as_ref. list returns the names as string slices borrowed from the map keys. Default is implemented by calling new.

## Route manifest and page heads
Lines: 251-409
route_manifest builds routes.json. It first returns an error string if any page claims the host's own sign in route, and if a translation group has two pages in one locale. It computes the heads, then for each page builds a JSON object with the json macro, and inserts optional keys only when present: direction, not found, access and indexing, using a match to turn enums into strings, and then title, description, image and alternates. Absent modifiers stay absent. Finally it requires an origin when any page asks to be indexed, and adds the default locale and the site block.

page_heads returns a BTreeMap from path to PageHead. For each page it picks the image from the page or the site, accepts an absolute URL, joins a relative path with the origin, and errors when there is none. A closure named resolve turns a PageMeta into a string: a literal as written, or a message looked up in the locale's catalog with a chain of and_then, with ok_or_else making a missing key an error. Option map followed by transpose turns an Option of Result into a Result of Option.

## Stamping heads onto pages
Lines: 410-436
stamp_page_heads takes a mutable SplitProgram and the heads. It defines two nested helper functions. stamp walks each orbital's pages with iter_mut and flatten and, for an inline page, clones the matching head into the page. stamp_lazy recurses into each lazy behavior. Functions nested inside a function are private to it. A client then applies the head routes.json carries instead of recomputing it.

## Tests and how the crate uses this file
Lines: 437-677
The tests use two fixture backends that implement Backend, one with a changeable file set and one that declares browser storage support, and a BaseShell from the crate. They check that a backend without browser storage refuses a browser stored entity with a coded error and writes nothing, that browser only services are refused in a full build without a browser leg while node services, split builds and unregistered services are not judged, that recompiling prunes stale files and leaves a sibling env file alone, and that a first compile with no manifest prunes nothing.

The command line crate calls generate_from_file_with_source_resolved, and other code uses route_manifest, page_heads and the options and error types.
