## What this file is for
Lines: 1-27
This module is the iOS shell for the native GPU renderer, the Dioxus based renderer shared across native hosts. It holds a shell that copies a project template and a backend that writes the program files. The imports show the pieces: Backend, Shell and their error and output types come from orbital_core_base.

NativeGpuContract is a private struct that derives Deserialize. The serde attribute rename_all camelCase maps JSON keys such as contractVersion to the snake case field names, and deny_unknown_fields makes parsing fail if the JSON has an extra key. The function native_gpu_contract embeds renderers/native/contract.json into the binary with include_str! and parses it with expect, so a broken bundled file is a build time mistake that panics early. is_static_archive checks that a library starts with the bytes of an ar archive header.

## The shell and its constructor
Lines: 29-96
NativeGpuShell holds a template path, a bundle path, a research flag and an optional sign_in value, the reversed Google client id. The constructor new reads ORBITAL_NATIVE_GPU_RESEARCH with a match on the Result from std::env::var: the value 1 turns research on, any other value is an error, and a missing variable means off. If ORBITAL_NATIVE_GPU_LIB_DIR is set, it uses that bundle with the template inside the crate. Otherwise it finds the installed package two directories above the running executable, using current_exe and ok_or_else to convert a missing parent into ShellError::NotFound.

verified_libraries picks the research or production feature set from the contract, builds a NativeBundleExpectation that borrows strings from the contract, and calls orbital_core_base::native_bundle::verified_libraries with is_static_archive passed as a function argument. The errors are mapped into ShellError::Template with map_err.

```mermaid
flowchart LR
A[new] --> B[from_package_root]
A --> C[contract json]
D[verified_libraries] --> C
D --> E[native_bundle]
```

## Implementing the Shell trait
Lines: 98-170
NativeGpuShell implements the Shell trait. Its methods return fixed answers: the name ios-native-gpu, a description, the extensions c and m, the generated folder dot, and the commands ./orb-build.sh, with --run for development. validate_structure loops over project.yml, main.c and orb-build.sh and returns ShellError::InvalidStructure when one is missing.

copy_template checks that the template folder exists, copies it with crate::shell::copy_dir_recursive, then on unix sets the execute bits on orb-build.sh. The cfg(unix) attribute removes that block when compiling for other systems. init_project verifies the libraries first, copies the template, fills placeholders such as the minimum iOS version and the library name plus the sign-in values, and copies each target library into lib/<target>.

## Sign-in and the plist
Lines: 172-208
sign_in_replacements returns a fixed array of five placeholder and value pairs. With a client id, it fills the Firebase and GoogleSignIn package entries, the OrbitalSignIn.m source, the plist resource, dependencies and the URL scheme. With none, it uses the stub source OrbitalSignInOff.m and empty values. An array return type has its length in the type, here five.

reversed_client_id searches a plist text for the key REVERSED_CLIENT_ID and slices out the next string value with the question mark operator on each Option, returning None for an empty value. with_sign_in is a consuming builder method: it takes self by value, sets the field and returns it.

```mermaid
flowchart LR
A[plist text] --> B[reversed_client_id]
B --> C[with_sign_in]
C --> D[sign_in_replacements]
D --> E[project.yml]
```

## The backend
Lines: 210-277
NativeGpuBackend stores strings: the canonical program, the language, a host description, the lazy page programs, the bundled files list and an optional Firebase plist. Its constructor serializes the schema to canonical JSON with a closure, maps each lazy page into a pair of its orb_ref and program with collect into a Result, which stops on the first error, lists theme fonts through BundledFiles::theme_fonts, and sets the host mode to server with a backend URL or embedded.

The Backend trait's generate method returns program.orb, language.json, native-host.json and the bundled files list, adds the lazy pages, and adds GoogleService-Info.plist when present. It ignores the module argument, shown by the underscore prefix.

```mermaid
classDiagram
Shell <|-- NativeGpuShell
Backend <|-- NativeGpuBackend
NativeGpuShell --> NativeGpuContract
```

## Tests and use
Lines: 279-444
Four tests cover a full project initialised from a faked bundle, the Firebase sign-in switch, lazy pages and carried fonts, and the plist parse. They check that every placeholder is filled, that device build lines appear in orb-build.sh, that research bundles are refused by a production compile, and that a non archive library is rejected. Each test pairs a positive check with a control. The shell_program module in this crate builds NativeGpuShell and NativeGpuBackend for the native-gpu renderer option, and copy_dir_recursive and build_replacements are defined in the shell module.
