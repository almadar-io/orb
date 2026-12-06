## What this file is for
Lines: 1-22
This module is the Android native GPU variant of the shell. Where the main Android shell emits a Jetpack Compose project, this one prepares a GameActivity project that runs a shared Dioxus native GPU renderer, shipping the program as data files beside a prebuilt native library. It is private to the crate, declared with mod in lib.rs.

The imports bring in the Backend, Shell and ShellError types from orbital-core-base, plus serde's Deserialize. NativeGpuContract is a private struct deriving Deserialize with rename_all camelCase and deny_unknown_fields. Those attributes tell serde to read camelCase JSON keys into snake_case fields and to reject any key the struct does not list. The fields are the contract version, abi, library file name, min_api and two feature set names, one for production and one for research.

native_gpu_contract parses a JSON file embedded at compile time by include_str!, the file renderers/native/contract.json. It calls expect, so a malformed bundled file panics with a clear message; that is acceptable because the file ships inside the crate.

```mermaid
flowchart LR
A[contract.json] --> B[NativeGpuContract]
B --> C[NativeGpuShell]
B --> D[verified_library]
```

## NativeGpuShell and its constructor
Lines: 24-67
NativeGpuShell holds a template path, a bundle path and a research flag. The new constructor returns Result with ShellError. It reads the environment variable ORBITAL_NATIVE_GPU_RESEARCH with a match on the std::env::VarError result: the value 1 turns research on, any other value is an error, and a missing variable means off. Matching on a Result with guards like Ok(value) if value == "1" is idiomatic for tri-state input.

If ORBITAL_NATIVE_GPU_LIB_DIR is set, the bundle comes from there and the template from the crate's own folder. Otherwise new finds the running executable with current_exe, takes its parent's parent as the package root, and uses ok_or_else to turn a missing path into a ShellError::NotFound. from_package_root then points at templates/android-native-gpu and native-gpu/android below that root.

## Verifying the native library
Lines: 69-90
verified_library chooses the research or production feature set from the contract and builds a NativeBundleExpectation, a struct of borrowed references defined in orbital-core-base. The borrows use lifetimes tied to the contract and the shell, so no strings are copied.

arm64_elf is a closure, an anonymous function that checks a byte slice for the ELF magic, 64-bit little-endian flags and machine type 183, which is AArch64. The closure is passed to verified_libraries, whose implementation is elsewhere. The error is converted with map_err into ShellError::Template, and the first library is taken with remove(0).

```mermaid
sequenceDiagram
participant Shell as NativeGpuShell
participant Bundle as native_bundle
Shell->>Bundle: expectation and arm64_elf
Bundle-->>Shell: verified libraries
Shell->>Shell: take first library
```

## The Shell trait implementation
Lines: 92-177
impl Shell for NativeGpuShell fills in the trait's methods. A trait is a set of required methods a type promises to provide. Here name, description, extensions, template_path, generated_dir and the build, dev and test commands return fixed strings such as ./gradlew assembleRelease. validate_structure checks that three Gradle and manifest files exist and returns ShellError::InvalidStructure otherwise.

copy_template copies the template folder recursively, then copies gradlew and the wrapper folder from a shared android-shell template. Under cfg(unix) it sets the executable bits with PermissionsExt, showing conditional compilation. The question mark operator propagates io errors, converted to ShellError through From.

init_project verifies the library first, copies the template, builds a HashMap of placeholder replacements for package name, title and min API, rewrites files in place, writes local properties and copies the library into app/src/main/jniLibs under the ABI folder.

## NativeGpuBackend
Lines: 179-256
NativeGpuBackend stores the program, language and host JSON as strings, a vector of lazy page pairs, the bundled files text and an optional Firebase config. new takes the schema and canonicalizes it with a local closure that calls canonical_json from orbital_core_eval and serializes it. The lazy pages are mapped and collected into Result with the turbofish form collect::<Result<Vec<_>, _>>, which stops at the first error.

The host is a json! value: server mode with a backend URL when one is given, otherwise embedded. with_firebase_config takes self by value and returns it, the builder pattern. impl Backend gives generate, which builds a vector of GeneratedFile values for program.orb, language.json, native-host.json and bundle-files.json, extends it with the lazy files, and adds google-services.json when a config exists. The module argument is ignored.

```mermaid
classDiagram
Backend <|-- NativeGpuBackend
Shell <|-- NativeGpuShell
NativeGpuBackend --> GeneratedOutput : generate
NativeGpuShell --> NativeGpuContract : reads
```

## The tests and how the crate uses them
Lines: 258-428
Three groups of tests follow in a cfg(test) module. The first builds a temporary package with a fake ARM64 library and a manifest, runs init_project, and asserts the Java activity, Gradle file and Android manifest carry the right package and library name. It also checks that a research manifest is refused in production and accepted in research mode.

The second test checks a lazy page ships beside program.orb. The third checks that a Firebase config becomes google-services.json, and the fourth that theme font files are listed in bundle-files.json. Each test includes a control case. The module calls crate::shell helpers such as copy_dir_recursive, defined in shell.rs. This module is not re-exported from lib.rs, so its entry points are reached only inside the crate.
