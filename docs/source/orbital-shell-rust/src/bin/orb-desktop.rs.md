## The desktop binary entry point
Lines: 1-8
This file is a binary target of the Rust shell, the entry point of the orb-desktop program. It is eight lines long, because the real work lives in libraries: the file only sets up logging and hands control to a protocol runner.

main returns std::process::ExitCode, so the program's exit status is a value of the function and not a call to exit. ExitCode is the type the standard library provides for that, and a main that returns it lets destructors run before the process ends.

The first statement builds a tracing subscriber. tracing_subscriber::fmt starts a builder for text logs, with_env_filter reads the filter from the RUST_LOG environment variable through EnvFilter::from_default_env, with_writer sends the output to standard error, and init installs it as the global subscriber. The comment explains why standard error is used: the request reply must stay the only thing on standard output, because a caller such as desktop_shot.py reads standard output as the answer. With no RUST_LOG the filter is silent.

The last line calls orbital_core::desktop_protocol::run with a reference to orbital_shell_rust::desktop::Desktop, a unit style value that implements the desktop host trait, and returns the ExitCode it produces. The desktop module is compiled only when the desktop feature is on, as lib.rs shows, and it is defined elsewhere, in the hosts folder. The run function is also defined in orbital_core and is not shown here. It reads a request envelope from standard input, such as the screenshot request sent by the h4 parity scripts, and answers on standard output.

```mermaid
sequenceDiagram
participant C as Caller
participant M as orb desktop main
participant P as desktop protocol
C->>M: request on stdin
M->>M: install stderr logging
M->>P: run with Desktop
P-->>C: reply on stdout
```
