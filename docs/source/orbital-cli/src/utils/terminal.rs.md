## What this file is for
Lines: 1-57
This file is orb's terminal layer: the logging flags, live phase spinners and lines, and the timing outputs, a timing tree and a Chrome trace file. Everything is built on the one logger in orbital_core::logging, and standard output stays the data channel. The imports show it uses clap for flags and tracing, tracing_subscriber and tracing_indicatif for the layered logging.

LogArgs derives clap's Args and has fields verbose, quiet, log_format, timings and trace_file. The attributes on each field define the flags: ArgAction::Count makes repeated v flags add up, global makes the flag valid on any subcommand, and conflicts_with makes quiet and verbose exclusive. Doc comments on the fields become the help text. LogFormatArg is a ValueEnum with Console and Json.

log_command builds a clap Command with no binary name and no help or version flags, only to hold the logging arguments.

```mermaid
flowchart LR
A[LogArgs] --> B[split_log_args]
B --> C[init]
C --> D[Terminal]
D --> E[finish]
```

## Splitting out logging flags
Lines: 58-104
split_log_args takes the argv after the binary and separates orb's logging flags from everything else, in order, so they can appear anywhere before a double dash. It inspects the command to list long flags with whether they take a value, and short flags. It then walks the tokens with an iterator: a double dash copies the rest unchanged and stops; a long flag is matched by name, with an inline equals value detected, and a flag that takes a value consumes the next token; a cluster of short flags is accepted only if every character is a known short flag. Everything else goes to rest.

The taken tokens are parsed with try_get_matches_from and converted with from_arg_matches, so clap does the real validation. The question mark operator converts clap errors to anyhow. by_ref on the iterator lets the inner code consume from the same iterator that the loop is using.

## From flags to configuration
Lines: 105-143
Inside impl LogArgs, format picks the log format from the flag or the environment. config starts from the environment's LogConfig and sets a floor level: quiet gives ERROR, no verbose keeps the environment, and one, two or more v flags give INFO, DEBUG and TRACE. The match is on a tuple of two values, which lets patterns cover both flags together. phase_lines gives the most verbose span level that gets a finished line, or None.

Terminal is a struct holding optional timings, a flag for the tree and an optional trace path.

## Installing the subscriber
Lines: 144-216
init builds the tracing subscriber. It computes whether progress spinners are allowed: console format, not quiet, standard error is a terminal and TERM is not dumb. It creates Timings when the timings or trace flag is given, using then on a bool to produce an Option. It sets environment variables so nested programs log the same way.

There are two branches. With progress, it makes an IndicatifLayer with a template string, takes its stderr writer, and composes a registry with an event layer, the file layer, an optional timings layer, an optional PhaseLines layer and the spinners filtered to spans at INFO or lower. Without progress it composes the same layers over plain stderr. The with method adds layers, and a layer wrapped in Option works because Option of a layer is itself a layer. try_init returns an error if a subscriber already exists, and report_skipped runs only when installation succeeded.

```mermaid
flowchart LR
A[LogArgs] --> B[event_layer]
A --> C[Timings layer]
A --> D[PhaseLines]
A --> E[Spinners]
B --> F[Registry]
```

## Finishing and timing outputs
Lines: 217-244
Terminal::finish is called once every span is closed. With no timings it returns Ok. If the tree flag is set and the tree is not empty it locks standard error and writes it. If a trace path is set it serializes the Chrome trace with serde_json::to_vec, writes it to the file with a clear error message and prints where to open it.

## Phase lines
Lines: 245-371
PhaseStart records the start time, fields and failed flag of a span. PhaseFields implements tracing's Visit trait: record_str treats the outcome field specially to mark failure and otherwise appends name equals value, and record_debug appends a debug formatted value. Visitors let a span's fields be read without knowing their types.

PhaseLines is generic over a writer W. Its impl has a where clause with a higher ranked bound, for any lifetime w, W implements MakeWriter, plus Send, Sync and static. Its layer function returns impl Layer and wraps the layer in a filter on span level. The Layer implementation has three hooks. on_new_span stores a PhaseStart in the span's extensions. on_record merges later fields and the outcome. on_close removes the start, computes depth from the span scope, formats a line and writes it, ignoring a write failure because nowhere else could receive it. phase_line formats a checkmark or cross, with color codes when ansi is enabled and indentation by depth.

```mermaid
sequenceDiagram
participant S as Span
participant L as PhaseLines
participant W as Writer
S->>L: on_new_span
S->>L: on_record
S->>L: on_close
L->>W: phase_line
```

## Tests and how the crate uses this file
Lines: 372-454
The tests check that logging flags are taken anywhere before a double dash, that clusters and valued flags work, that words after the double dash stay, that quiet with verbose is refused, that no flags leave everything in place, that verbosity sets the floor and phase lines, and that a phase line marks failure and indents.

The main entry of orbital-cli calls split_log_args, init and Terminal::finish around every command, and LogArgs is also used by the command line definitions.
