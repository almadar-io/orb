## The native host entry generator
Lines: 1-31
This file generates the main file of the generated Rust project. Its doc comment says: the native host entry, where the served program runs on the kernel through the shell's native host. It defines a public constant PROGRAM_FILE, the text program.orb, which names the file the project carries at its root. The comment says the shell writes that file from the request's served program.

generate_server_main returns a String built from a raw string literal. The generated program has a doc comment that says it is the native host entry point and that it runs program.orb on the kernel. It declares a private module called generated under an allow attribute for dead code, since the models in that module may be unused. It imports boot_embedded from orbital_shell_rust::host::boot, and hold, mount_init, stop_on_signal and ProtocolSide from orbital_shell_rust::host::run. Those are the host library of this crate, compiled from the hosts folder by lib.rs.

The generated main returns anyhow::Result. It reads program.orb into a string with read_to_string and turns an I/O error into an anyhow message with map_err and the anyhow macro. It boots the program with boot_embedded, passing the text and a map of the process environment collected from std::env::vars, then mounts INIT on the server side with mount_init, installs a stop signal with stop_on_signal and calls hold until it fires. The question mark operator passes errors up.

```mermaid
sequenceDiagram
participant M as generated main
participant B as boot embedded
participant R as runtime
M->>B: program text and env
B-->>M: runtime
M->>R: mount init
M->>R: hold until stop
```

## The tests
Lines: 32-56
The test module has three tests on the generated text, using contains checks. The first asserts that the entry mentions boot_embedded, mount_init and hold, that it contains PROGRAM_FILE, and that it carries neither compile_error nor axum. The title says it boots the served program and carries no retired adapter: an older design used an axum web server and a generated stub that fails to compile, and the test guards against their return.

The second test checks that the entry declares the generated models module, comparing against the exact text of the allow attribute, a newline and the module line. Because the generated project's models live in src/generated, the module line is needed for them to compile.

The third test fixes the file name: PROGRAM_FILE must equal program.orb, the generated text must read that exact file, and it must not mention program.json. The last check records that the served program is an orb file, since the format moved from JSON files to the orb file the compiler writes.

In the crate, backend.rs imports generate_server_main through the codegen module and adds the result as src/main.rs whenever the mode is not client. The host library functions used by the generated text are defined elsewhere in the crate.

```mermaid
flowchart LR
A[generate server main] --> B[main text]
B --> C[boot embedded]
B --> D[mount init]
B --> E[hold]
```
