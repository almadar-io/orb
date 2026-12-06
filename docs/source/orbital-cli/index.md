# orbital-cli

orbital-cli builds `orb`, the command people run. `orb validate`, `orb lower`, `orb compile`, `orb serve`, `orb update` and the rest all start here. The crate itself is thin: it parses the command line and hands the work to the crates that own it.

## Where it sits

The CLI is the most downstream Rust crate. It pulls the toolchain together.

```mermaid
flowchart TD
  core[orbital-core]
  lolo[orbital-lolo]
  compiler[orbital-compiler]
  rust[orbital-shell-rust]
  cli[orbital-cli]
  orb[orb npm package and releases]
  core --> cli
  lolo --> cli
  compiler --> cli
  rust --> cli
  cli --> orb
```

Arrows point from a crate to the crates that use it. The CLI links four crates: orbital-core (kernel, evaluator, package and language-data readers), orbital-lolo (`.lolo` to `.orb`), orbital-compiler (validate and generate) and orbital-shell-rust (the native host that runs command programs). The other shells are not linked. `orb` finds each one as a separate `orb-shell-<name>` program next to the executable, in the working directory or in the user store, and refuses a shell whose IR version range does not accept this `orb`. The `orb` package then ships the binary through npm and releases.

## What it does, in plain terms

When you type a command, `orb` does one of three things:

1. **Runs an installed program as the command.** Many commands are not Rust at all. A behavior in an installed package can declare that it is a CLI command, and `orb` runs it on the kernel. These are checked first, so Rust code can never shadow a program.
2. **Runs a built-in Rust command,** such as validate, lower, compile or inspect, by calling lolo and the compiler.
3. **Runs a shell program** to generate a project for a target (`--shell typescript`, `rust`, `android`, `ios`, `chrome-extension`, `os`, `python`).

Because most of Orbital's own tooling is written in `.lolo`, the CLI also hosts the language's server effects: reading and validating programs, and describing the behavior catalog.

## Key concepts

- **Program command.** An installed behavior that declares the `cli-command` inbound hook. It is the command.
- **Program host.** The native host that answers the language's server effects (program read, print, validate; behavior catalog, describe, source, resolve).
- **Shell program.** A shell run as a separate process over core's shell protocol. `orb` checks its IR version before using it.
- **Reflection.** Raw reads of installed behavior packages: which file a specifier names, its source and program, its description, the catalog rows.
- **Bootstrap.** If no installed program can answer `orb update`, the CLI installs the two packages the update program needs and hands over to it.
- **orb-desktop.** The native window, render probe and screenshots run as a separate program, so `orb` links no GUI.

## How the code is organised

About 14,500 lines.

```mermaid
flowchart LR
  bin[bin<br/>orb · orbital]
  lib[lib.rs<br/>args · dispatch]
  cmd[commands]
  refl[reflect]
  util[utils]
  bin --> lib
  lib --> cmd
  lib --> refl
  lib --> util
```

| Path | What it holds |
|---|---|
| [`src/bin/orb.rs`](src/bin/orb.rs.md), [`src/bin/orbital.rs`](src/bin/orbital.rs.md) | The two binaries; both pick an allocator and call `orbital_cli::run()`. |
| [`src/lib.rs`](src/lib.rs.md) | Argument parsing with `clap`, command resolution, the `--shell` targets. |
| [`src/commands/`](src/commands/mod.rs.md) | [program_command](src/commands/program_command.rs.md) (installed programs as commands), [program_compile](src/commands/program_compile.rs.md) (`orb compile`), [program_host](src/commands/program_host.rs.md) (server effects), [program_inspect](src/commands/program_inspect.rs.md) (lowered program plus source map), [dev](src/commands/dev.rs.md) (resolving a program path for a host). |
| [`src/reflect/`](src/reflect/mod.rs.md) | [describe](src/reflect/describe.rs.md) and [index](src/reflect/index.rs.md): behavior descriptions and catalog rows. |
| [`src/utils/`](src/utils/mod.rs.md) | [bootstrap](src/utils/bootstrap.rs.md), [shell_programs](src/utils/shell_programs.rs.md), [terminal](src/utils/terminal.rs.md) (logging, spinners, timings), [validation](src/utils/validation.rs.md), [desktop](src/utils/desktop.rs.md), [detect](src/utils/detect.rs.md), [patterns](src/utils/patterns.rs.md), i18n. |

## Reading order

1. [`src/bin/orb.rs`](src/bin/orb.rs.md), then [`src/lib.rs`](src/lib.rs.md), to follow a command from `main` to its handler.
2. [`src/commands/program_command.rs`](src/commands/program_command.rs.md), to see how an installed program becomes a command.
3. [`src/commands/program_host.rs`](src/commands/program_host.rs.md), to see which server effects the CLI answers.
4. [`src/commands/program_compile.rs`](src/commands/program_compile.rs.md) and [`src/utils/shell_programs.rs`](src/utils/shell_programs.rs.md), to follow `orb compile` to a shell.
5. [`src/reflect/describe.rs`](src/reflect/describe.rs.md), for `orb behaviors describe`.

## For contributors

**Keep it thin.** Heavy work belongs in the crate that owns it. A new command is usually a `.lolo` program in an installed package, not Rust here. Rust commands are for the substrate: lowering, validation, compiling, hosting.

**Programs win.** Program commands resolve before built-in subcommands. Do not add a Rust subcommand to override a program.

**Shells stay separate.** Do not link a new shell. Shells are found and run over the shell protocol, which keeps their dependencies out of `orb`.

**stdout is data.** Logs, spinners and timings go through the terminal layer; standard output carries only command results.

**`orb` and `orb-dev`.** `orb` is the installed release. A local build is installed as `orb-dev` with `make install-dev`; never install a dev build as `orb`.

**Tests.** `tests/` covers emit, validate diagnostics, source maps and catalogs. Run `cargo test -p orbital-cli` with a name filter.
