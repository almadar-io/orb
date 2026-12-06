# orbital-shell-os

orbital-shell-os runs an Orbital program with no operating system underneath it. It targets seL4, a small formally verified microkernel. The shell writes a project in which the Orbital kernel is the root task: the first and only program seL4 starts. It is the smallest shell and the clearest example of what "the kernel runs everywhere" means.

## Where it sits

```mermaid
flowchart TD
  base[orbital-core-base]
  eval[orbital-core-eval]
  runtime[orbital-core-runtime]
  os[orbital-shell-os]
  cli[orb]
  base --> os
  eval --> os
  runtime --> os
  os -. shell program .-> cli
```

Arrows point from a crate to the crates that use it. The shell uses the three core layers built without the standard library, which is what lets the kernel run on bare metal. `orb` runs `orb-shell-os` as a separate program over the shell protocol and does not link it (dotted arrow).

## What it does, in plain terms

The generated project has three parts:

1. **The program,** as canonical `program.orb` JSON.
2. **The language** it runs against, as `language.json`, since there are no installed packages to read on bare metal.
3. **The seL4 root task,** copied from a template, which embeds both files, boots the kernel and answers its asks with the devices seL4 gives it.

That is the whole shell. Everything the program does is still decided by the kernel.

## Key concepts

- **seL4.** A microkernel that only provides threads, memory and messaging. Everything else is up to the root task.
- **Root task.** The first user program seL4 starts. Here it hosts the Orbital kernel.
- **`no_std`.** The core layers build without the standard library; `orbital-core-std` maps `std::` paths to `core` and `alloc`.
- **Bundled language.** The operator and pattern data are written into the project, because the root task has no package store.

## How the code is organised

Three source files and a template.

```mermaid
flowchart LR
  bin[orb-shell-os]
  prog[shell_program.rs]
  tmpl[sel4-root-task template]
  bin --> prog --> tmpl
```

| Path | What it holds |
|---|---|
| [`src/lib.rs`](src/lib.rs.md) | Crate root and the shell's three-part design. |
| [`src/shell_program.rs`](src/shell_program.rs.md) | The shell-protocol program: writes `program.orb`, `language.json` and the template. |
| [`src/bin/orb-shell-os.rs`](src/bin/orb-shell-os.rs.md) | The binary. |
| [`templates/sel4-root-task/src/main.rs`](templates/sel4-root-task/src/main.rs.md) | The root task: boots the kernel on seL4. |
| [`templates/sel4-root-task/src/devices.rs`](templates/sel4-root-task/src/devices.rs.md) | The devices the root task answers asks with. |

## Reading order

1. [`src/lib.rs`](src/lib.rs.md)
2. [`src/shell_program.rs`](src/shell_program.rs.md)
3. [`templates/sel4-root-task/src/main.rs`](templates/sel4-root-task/src/main.rs.md)
4. [`templates/sel4-root-task/src/devices.rs`](templates/sel4-root-task/src/devices.rs.md)

## For contributors

**Keep core `no_std`.** This shell is the reason every core layer must build with the `std` feature off. A change in core that needs the standard library breaks this shell first.

**Platform needs go through the seam.** A clock, entropy or locks come through core-base's seam and are answered by the root task, never called directly from the kernel.

**The template is a separate project.** It is copied, not compiled as part of this crate.
