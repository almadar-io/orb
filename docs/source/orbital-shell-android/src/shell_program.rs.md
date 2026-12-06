## What this file is for
Lines: 1-21
This module turns the Android shell into a program that speaks the shell protocol, defined in orbital_core_base::shell_protocol. The binary in the bin folder passes AndroidProgram to the protocol runner, and the runner calls the methods defined here. The module is the only public one in the crate besides the re-exports.

The imports bring in write_project, which writes generated files to disk, and the protocol types GenerateRequest, GenerateResponse, ShellDescription, ShellFailure, ShellOption and the trait ShellProgram, plus two error code constants. AndroidProgram is a unit struct with no fields. resolved is a private helper that takes the request's optional resolved schema and clones it, using ok_or_else to turn None into a ShellFailure with the bad request code. Option into Result is how this code reports a missing input.

## Describing the shell
Lines: 23-50
impl ShellProgram for AndroidProgram requires two methods. describe returns a ShellDescription built by the description function with the name android, the crate version from env!("CARGO_PKG_VERSION"), a flag set to true, and a vector of ShellOption values. The three options are renderer, with allowed values compose and native-gpu and a default of compose; backendUrl, for the server address used by the native GPU renderer; and firebaseConfig, the path of a google-services.json. Each option is a plain struct literal with Option fields, where None means no fixed list of values or no default.

## Generate: choosing and validating the renderer
Lines: 52-101
generate takes a request and an output path and returns Result with GenerateResponse or ShellFailure. It first reads the renderer option from request.options, a map of JSON values. A match with a guard accepts a missing value as compose, accepts a string only if it equals compose or native-gpu, and rejects everything else with a bad request failure. A guard is an if after a pattern that must also hold.

When the renderer is native-gpu, the code resolves the schema, loads the language bundle with language_bundle_json and maps the error into a ShellFailure. The backendUrl option is parsed with the url crate; the check uses is_ok_and with a closure that demands an http or https scheme and a host. The firebaseConfig option must be a path; the file is read, parsed as JSON, and must contain a project_info key, or generation fails with a message naming the path. Every failure uses map_err to convert a library error into the protocol's error type.

```mermaid
flowchart LR
A[generate] --> B{renderer}
B -->|native-gpu| C[NativeGpuBackend]
B -->|compose| D[AndroidBackend]
C --> E[write_project]
D --> E
```

## Generate: writing the project
Lines: 102-152
For native-gpu, a NativeGpuBackend is created from the schema, language, backend URL and the request's lazy programs, and the Firebase config is attached with the builder method when present. A NativeGpuShell is created, write_project writes the files, and the response lists written files with written_files, the warnings, and next steps: change into the folder and run ./gradlew assembleDebug. The early return keeps the compose path separate.

For compose, the code first calls crate::require_renderer_pack, so a pack with the wrong interface is refused with its error code before anything is generated; this is the check the pack module says every entry point must make. It loads the language bundle and builds an AndroidBackend with the resolved schema and language. After write_project, next steps get an extra warning when neither ANDROID_HOME nor ANDROID_SDK_ROOT is set, because local.properties was then not written.

```mermaid
sequenceDiagram
participant Runner as shell_protocol run
participant P as AndroidProgram
participant W as write_project
Runner->>P: describe
Runner->>P: generate request and path
P->>W: module, shell, backend
W-->>P: written files
P-->>Runner: GenerateResponse
```

## How the crate uses it
Lines: 153-153
This module is the bridge between the protocol and the rest of the crate. It uses AndroidBackend and AndroidShell from the root, NativeGpuBackend and NativeGpuShell from native_gpu.rs, and require_renderer_pack from pack.rs. The binary orb-shell-android calls it through the protocol runner.
