## What this file is for
Lines: 1-17
This file turns the iOS shell into a program that speaks the shell protocol defined in orbital_core_base::shell_protocol. The doc comment names the binary orb-shell-ios. IosProgram is a unit struct, a type with no fields, so it carries no state. The helper resolved takes a borrowed GenerateRequest and returns a clone of the optional resolved schema, or a ShellFailure with CODE_BAD_REQUEST when it is missing. The ok_or_else call turns an Option into a Result and builds the error lazily, only when needed.

## Describing the shell
Lines: 19-46
IosProgram implements the ShellProgram trait. A trait is a set of methods a type promises to provide. The describe method returns a ShellDescription built by the description function with the name ios, the crate version taken at compile time from CARGO_PKG_VERSION, a true flag, and three ShellOption entries. The renderer option accepts swiftui or native-gpu and defaults to swiftui. The backendUrl option is the server URL for the native GPU renderer. The firebaseConfig option is a path to a GoogleService-Info.plist that compiles Google sign-in into the native app. What the true flag means is defined in the protocol module, not here.

## Generating the SwiftUI project
Lines: 48-77
The generate method checks the renderer option with a match on the optional JSON value. A missing option means swiftui, a string of swiftui or native-gpu is accepted through a match guard, and anything else fails with a bad request. For native-gpu it returns early through generate_native_gpu.

For the SwiftUI path it requires the renderer pack, builds an IosShell, loads the language bundle JSON, and builds an IosBackend with the resolved schema and language using a builder style chain. It then calls write_project and turns the result into a list of written files. When the request asks to copy the template, it validates the project structure and the generated layout. The closure failed converts a ShellError into a ShellFailure, and the question mark operator returns early on each error. The response carries the files, the warnings and two next steps.

```mermaid
sequenceDiagram
participant C as Caller
participant P as IosProgram
participant W as write_project
C->>P: generate
P->>P: pick renderer
P->>W: shell and backend
W-->>P: generated files
P-->>C: GenerateResponse
```

## The native GPU path
Lines: 79-113
generate_native_gpu reads the resolved schema and the language bundle, then validates two options. backendUrl must pass is_http_url. firebaseConfig must be a path whose file is read, and the plist must name a REVERSED_CLIENT_ID, which comes from native_gpu::reversed_client_id. Each failure maps to a ShellFailure with a specific message.

It builds a NativeGpuBackend and a NativeGpuShell. When a Firebase config is present, a match on the optional tuple rebuilds both with the plist and the sign-in scheme. Passing a tuple through a match arm moves ownership of the strings into the builder methods. The generated project is written with write_project, the same function as the SwiftUI path.

```mermaid
flowchart LR
A[generate_native_gpu] --> B[NativeGpuBackend]
A --> C[NativeGpuShell]
A --> D[firebaseConfig]
B --> E[write_project]
C --> E
```

## URL check and use
Lines: 115-117
is_http_url parses the text with url::Url::parse, then is_ok_and checks that the scheme is http or https with the matches! macro and that a host exists. Only the orb command line, running orb-shell-ios, calls this program. The type definitions for requests, responses and failures live in core, not in this file.
