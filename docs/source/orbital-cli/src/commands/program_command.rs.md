## What this file is for
Lines: 1-37
This file lets an installed program act as an orb command. The doc comment says a behavior in the cli topic that declares the inbound hook cli-command is the command. It is resolved before orb's own subcommands, so a Rust variant cannot shadow a program. orb boots the program, delivers a JSON body with argv and cwd to the hook, prints the answer's body, and exits with a code taken from the answer's status.

hook_name builds the hook string with format. exit_code is a match with range patterns: 200 to 299 gives 0, 400 to 499 gives 2, and everything else gives 1. A range pattern in a match tests membership in an inclusive interval. answer_exit_code prefers the answer's own exit and falls back to exit_code through Option::unwrap_or_else, which only runs the fallback closure when the value is None.

ProgramCommand is a struct holding the program path, the command word and the argv. The reserved words come from orbital_core, imported with use as aliases, so the list of reserved words lives once in the kernel and is not defined here.

## Turning a command line into a program
Lines: 38-148
PACKAGE_WORDS lists update, add, remove and list, and all four go to one hook, cli-packages, with the word left in argv. BARE_COMMAND is launchpad, what bare orb runs.

command_candidates takes a slice of strings and returns a vector of pairs, each a command name and the rest of the arguments as a slice borrowed from the input. A slice pattern with an at-binding, rest at dots, splits the first two words from the tail. Two words give the candidates first-second and then first, a single word gives itself, an empty list gives launchpad, and a leading flag gives none.

resolve_program_command returns Ok(None) at once for a reserved word, so no package is read. Otherwise it builds the candidates, loads the installed cli programs, and tries each candidate in order with declaring. If none matches, it raises a group refusal for a word that prefixes declared hooks, or reports unusable programs through unanswered. not_installed uses clap's CommandFactory to check whether a word is one of the bootloader's own subcommands, and if not it returns an ORB_COMMAND_NOT_INSTALLED message. find_command_program is compiled only in tests, through cfg(test).

```mermaid
flowchart LR
A[args] --> B[command_candidates]
B --> C[resolve_program_command]
C --> D[CliPrograms]
D --> E[ProgramCommand]
C --> F[not_installed]
```

## Indexing the installed cli programs
Lines: 150-262
CliPrograms holds two vectors: declared, a list of program paths with their hook names, and unusable, a list of messages. Its method declaring filters the declared list for a hook and matches on the count: zero is Ok(None), one is the path, and more than one bails with every path named. group_refusal builds a prefix cli-word-dash, collects the subcommand suffixes with filter_map and strip_prefix, sorts and dedups them, and uses bool then to produce a message only when there are some. unanswered fails naming every unusable program.

cli_programs does the discovery. It asks orbital_core behavior_packages for packages, and for each indexed file with topic cli it reads the lolo source and calls orbital_lolo parse_app_header, which parses only the header and does not lower the program. A parse error is rendered and stored in unusable instead of failing everything. A hook that is a reserved word also marks the program unusable. A let-else binds the path or skips the file with continue.

## Running a command program
Lines: 264-388
CommandAnswer is a struct with the exit code, the body, an optional stderr string and a map of headers. It derives Debug, PartialEq and Eq so tests can compare whole answers. write_to takes two trait objects, dyn Write, one for stdout and one for stderr, writes the body as a line when not empty, and writes stderr only when present and not empty.

run_command_program calls run_command_program_anchored with no anchors. That function boots the program with boot_command_program and calls answer_command. boot_command_program resolves the program into a temp directory through crate::commands::dev::resolve_command_to_temp, wraps ProgramHost in an Arc inside a SubstratePort, builds a HostConfig with struct update syntax using Default for the rest, and boots through orbital_shell_rust. answer_command builds a JSON body from argv and cwd and calls deliver_inbound_awaiting on the hook, then copies the fields into a CommandAnswer.

notice_argv returns record after update, add or remove and nothing otherwise. update_notice runs the program declaring cli-notice after a command, prints its stderr, and only logs a warning with tracing on failure, so the notice never fails the command it follows.

```mermaid
sequenceDiagram
participant O as orb
participant R as run_command_program
participant H as Host
O->>R: program, command, argv
R->>H: boot and deliver cli hook
H->>R: InboundAnswer
R->>O: CommandAnswer
```

## Run, hand-off and server endpoints
Lines: 390-482
boot_run resolves a program, boots it on the substrate host, and mounts INIT on every trait with ProtocolSide::Process. run_program installs stop_on_signal, boots, and calls hold, which keeps the process alive while there are open calls.

declares_server_endpoint walks the schema with flat_map over orbitals and their optional pages, using flatten on the Option, and returns true if any inline page has a protocol whose spec side is Server. The helper protocol_after_preflight is defined in orbital_core.

run_handoff takes the CommandAnswer by value, so its large body can be dropped after parsing. It requires the orb-run header to be server and the orb-app header, parses the body with program_from_json, boots the app with boot_app, mounts INIT on the server side and holds. session_expiry parses the minutes header and rejects zero or non-numbers with an error, using a chain of parse, ok, filter and map.

## Tests: fixtures and routing
Lines: 484-900
The tests build a fake npm package in a temp folder with a lolo program, ECHO, that declares inbound cli-echo and answers with a status and body. The project function writes the package, core package.json and store folders and registers a source lowerer. Tests check session expiry, that exit codes follow the status class, that the notice program runs or stays silent, that a command's host is freed after answering because only a weak reference can be upgraded when it is gone, and that exit 3 is honored. They check that stderr text reaches stderr, that a program that fails to lower fails only its own command, and that an unparseable program is reported only where no healthy program answers. program_first checks that the two-word hook is tried first. Two tests marked ignore wait on a gap ledger entry.

```mermaid
flowchart LR
A[project fixture] --> B[ECHO program]
B --> C[find_command_program]
C --> D[run_command_program]
D --> E[CommandAnswer]
```

## Tests: reserved words, run and stalled answers
Lines: 901-1303
These tests check that simulate and language resolve to programs and that clap no longer has them, that bare orb runs launchpad, that a word with no program reaches clap, that the agent words are not clap subcommands, and that a missing word gives a named not installed error. They check group_refusal lists subcommands, that every reserved word is a real clap subcommand, that a reserved word reaches clap even when a cli program is broken, and that a program declaring a reserved word is refused. The package words test shows each of the four words reaching the packages program.

LISTENER is a program that listens on a local TCP port. The bounded helper runs a test body on its own thread and fails after thirty seconds using an mpsc channel with recv_timeout, so a hung listener fails the test instead of the binary. One test connects to the port and waits for the state to become serving. A control test shows a program with no stream ends after INIT.

## Tests: unanswered commands and ticks
Lines: 1305-1546
split_program builds a program where one trait handles the cli call but a sibling trait emits the answer. Without a relay the command answers with exit 1 and a body whose code is inbound-unanswered, naming the trait and event, instead of hanging. Another test shows a failing effect in the sibling trait is named in a failures list. A control test relays the engine's answer and gets exit 0.

tick_program builds a program with a background tick. If the call moves the trait to a state where the tick answers, the command is answered. If no tick is pending, or the tick is cancelled in the same dispatch, the command ends at once with inbound-unanswered in under five seconds. The last tests check that the same hook outside the cli topic is not a command and that notice_argv asks for record only after a package change.

```mermaid
stateDiagram-v2
[*] --> ready
ready --> waiting : TICK_CALLED waits
waiting --> ready : BEAT answers
ready --> [*] : unanswered
```

## How the crate uses it
Lines: 1546-1546
The doc comment says orb resolves a command line before its own subcommands, so the bootloader is the caller of resolve_program_command, run_command_program and write_to, though that code is defined elsewhere. The run command is served by run_program and boot_run, and the server hand-off by run_handoff and declares_server_endpoint. The ProgramHost used here comes from program_host in the same folder, and resolution comes from dev.
