## The terminal client generators
Lines: 1-28
This file generates the terminal entry points of the Rust shell. Its doc comment says it emits the src/bin/terminal.rs entry point that launches the native ratatui terminal client the shell ships in its renderers folder. generate_tui_bin returns a String made from a raw string literal.

The generated program is short. It imports Path, and its main returns anyhow::Result. It reads SERVER_URL with std::env::var, converts the Result to an Option with ok, and then uses or_else with a closure to fill in the default of 127.0.0.1 on port 3030 when the variable is missing. The closure is only run if the Option is None. It then calls orbital_client_tui::run with the path of resolved.orb and the server URL as an optional string slice, using as_deref to turn Option<String> into Option<&str>. The terminal client talks to the server with the closed circuit event protocol, as the generated doc comment says.

```mermaid
flowchart LR
A[SERVER URL] --> C[tui run]
B[resolved orb] --> C
```

## The standalone terminal entry
Lines: 29-42
generate_tui_standalone_main is the second generator. Its doc comment explains the difference: the resolved program is compiled in and the client kernel runs in the same process, so the binary needs no server and reads no file from the current directory.

The generated text defines a const PROGRAM of type &str with the include_str macro and the path ../program.orb. include_str reads a file at compile time and embeds its bytes in the binary as a string, relative to the source file. The main function returns anyhow::Result, parses the text with orbital_core::schema::parse_schema, and runs the client with orbital_client_tui::run_program, passing the parsed schema by value.

The two generators therefore give two products. The first is a client that follows a running server and reads its program file at run time. The second is a self contained terminal program, used by the tui renderer option in backend.rs, where generate_terminal writes this main and the program file next to it. The backend test for the terminal project checks that the generated main contains the include_str call and does not mention resolved.orb, a server URL or the port.

```mermaid
flowchart LR
A[program orb] --> B[include str]
B --> C[parse schema]
C --> D[run program]
```
