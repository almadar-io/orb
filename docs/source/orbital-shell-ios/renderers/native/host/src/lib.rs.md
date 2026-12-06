## What this file is for
Lines: 1-25
This is the Rust entry point of the iOS native GPU host. The Swift app calls two C functions defined here, and the rest runs in Rust through the Dioxus native client crate orbital_client_dioxus, defined elsewhere. Every item carries cfg(target_os = "ios"), a conditional compilation attribute, so on other targets the file compiles to nothing.

bundle_file returns a path to a named file inside the app bundle. It finds the running executable with current_exe and takes the parent folder, using expect to stop with a message if either step fails. That is a deliberate choice: a missing bundle means the app is broken and there is nothing to recover to.

orbital_native_ios_set_reduced_motion is declared pub extern "C" with the no_mangle attribute. extern "C" gives the function the C calling convention, and no_mangle keeps its symbol name unchanged, so Swift can link to it. It forwards the flag to set_reduced_motion in the client crate.

NativeHost is an enum deriving serde::Deserialize. The attribute tag equals mode with rename_all kebab-case makes serde read a JSON object whose mode field picks the variant, named embedded or server, and deny_unknown_fields rejects extra keys. The Server variant carries backend_url, renamed to backendUrl. This is the contract with the native-host.json file the shell generator writes.

```mermaid
stateDiagram-v2
[*] --> Embedded : mode embedded
[*] --> Server : mode server
Server --> Server : backendUrl
```

## Starting the app
Lines: 27-57
orbital_native_ios_main is the other exported C function. It reads language.json from the bundle and installs it with install_language_bundle, since a device has no node_modules to find the operator table. It reads program.orb and native-host.json, parses the host with serde_json and the program with parse_schema from orbital_core. It reads the bundled files list and registers a reader closure that loads each path from the bundle and turns an io error into a string.

It then builds a lazy source: an Arc, a reference counted pointer safe to share across threads, holding a trait object of type dyn LazySource, here a FileLazySource placed beside program.orb so lazy pages load from files. The stylesheets come from program_stylesheets. A match on the host picks start for the embedded kernel or start_server with the backend URL, passing the program, the lazy source and the CSS. The final expect aborts if mounting fails.

```mermaid
sequenceDiagram
participant S as Swift app
participant M as orbital_native_ios_main
participant C as orbital_client_dioxus
S->>M: call
M->>M: read bundle files
M->>C: start or start_server
```

## How the project uses it
Lines: 57-57
The generated iOS project links this crate as a library and calls its exported functions from Swift. This file reads files named program.orb, language.json, native-host.json and the bundled files list, which the iOS shell writes into the app, so those names are a shared contract with the generator.
