## What this file is for
Lines: 1-46
This is the root of the orbital-cli crate, the library behind the orb binary. The crate is meant to be thin: the header comment says the heavy work is delegated to other crates. The file declares three private modules (commands, reflect, utils) and re-exports parse_schema_auto_typed and TypedParseError from utils so other code can use them.

The version_line function builds the text printed by orb --version. It keeps the result in a static OnceLock<String>, a cell that can be filled once and then read from any thread. get_or_init runs the closure the first time only, and returns a reference that lives for the whole program, which is why the function can return &'static str.

The Cli struct derives clap's Parser. Attributes set the program name, the about text and the version. It holds an optional subcommand, and flatten merges the shared LogArgs flags into the same command line. Exit is a small tuple struct that carries an exit code. It implements Display and the standard Error trait so it can travel inside anyhow::Error and be recovered later with downcast_ref.

```mermaid
flowchart LR
A[Cli] --> B[Commands]
A --> C[LogArgs]
D[Exit] --> E[Error trait]
F[version_line] --> A
```

## Shell and mode enums
Lines: 47-105
ShellRenderer, ShellType, HostArg and ShellMode are enums that derive ValueEnum, so clap can parse them from a command-line word. Each variant has a doc comment, and clap shows it as help text. ShellType lists the targets: Typescript, Python, Rust, Android, Ios, ChromeExtension and Os.

ShellType has an impl block with a program method. It uses match on self, and the compiler forces every variant to be handled. The method returns the name used to find the orb-shell program for that target, such as chrome for ChromeExtension. Because the enum is Copy, the method takes self by value.

HostArg and ShellMode derive Default, with the default variant marked by the default attribute on the variant. Kernel is the only HostArg, and Full is the default ShellMode, next to Client and Server.

```mermaid
classDiagram
ShellType --> ShellRenderer : renders with
ShellType --> ShellMode : build mode
ShellType --> HostArg : host
```

## Commands and the loader hooks
Lines: 107-169
The Commands enum derives Subcommand and has only three variants: Run, which takes a program path, and two hidden internal ones, GenerateChild and ResolveChild. The command attribute renames them to __generate and __resolve and hides them from help. They are children spawned by a parent orb process. Other commands are not here; they come from installed programs, as run_command shows later.

lower_lolo_file turns a .lolo file into an OrbitalSchema by calling orbital_lolo::lower_file. It opens a tracing debug span, and the guard from entered stays alive until the function ends. map_err converts the parse error into a String with a hint, which shows error handling by mapping one error type to another.

handoff_target checks an environment variable and returns None if this run was already handed off. Otherwise it looks in the user store for a newer orb and returns its path as an Option. hand_off runs that newer binary with the same arguments. On unix it calls exec, which replaces the current process, and only returns on failure. Other platforms use cfg(not(unix)) to wait and exit with the child's code. These cfg blocks are compile-time conditions.

describe_trait_value delegates to the reflect module. A test-only function, marked cfg(test), registers the lowerer and describer so tests can run without the full startup.

## run and run_command
Lines: 171-269
The public run function is the entry point. It collects the arguments, hands off to a newer orb if there is one, registers the host release, splits log flags from the rest and starts the terminal. It registers the source lowerer and trait describer in the compiler crate, which are closures passed as callbacks. It then wraps the command in a tracing span with an empty outcome field that record_outcome fills in later. The result is matched: success returns Ok, a nonzero code exits the process, and an error is checked with downcast_ref for the Exit type so its code is used without printing it again.

run_command resolves the command first. It looks for an installed program that answers the arguments, using a local closure named resolve that can be called twice. If the first word is update and loading failed, it repairs the install through utils::bootstrap::repair and resolves again. Pattern matching with a guard on found handles this. Normal commands run the language data preflight, run the program and write its stdout and stderr. If the answer has an orb-run header, it hands off the long-running run instead. A successful command may print an update notice.

If no program matched, the code reports not-installed errors, or parses the arguments with clap into Cli and calls dispatch. The question mark operator returns early on any error. The functions here come from commands::program_command, defined elsewhere.

```mermaid
sequenceDiagram
run->>run_command: args
run_command->>program_command: resolve
program_command-->>run_command: command or none
run_command->>dispatch: Cli when none
dispatch-->>run: exit code
```

## dispatch and the rest
Lines: 271-319
dispatch matches on the optional subcommand. Run calls run_program. GenerateChild reads all of stdin into a String and prints what program_host::generate_child answers, which is the file this batch also covers. ResolveChild prints dev::resolve_child. With no command, CommandFactory prints the help text.

The file then re-exports validation report types from orbital_core with pub(crate) use, so they are visible inside the crate only. source_position converts a lolo Span into a SourcePosition. It adds the column to the length, with max(1) so the end is never before the start, and marks the position approximate when exact is false.

The test module at the end includes the workspace Cargo.toml with include_str, which embeds a file's text at compile time. It splits out the workspace version and asserts it equals CARGO_PKG_VERSION, because the hand-off logic compares versions. The rest of the crate uses this file as its root: the commands module gets Exit, the lowerer and the report types from here, and the orb binary calls run.
