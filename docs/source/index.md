# The Orbital source

Orbital turns a program written in `.lolo` into a running app on the web, a phone, a desktop, a terminal or bare metal. This page maps the thirteen public crates that do it. Every crate has its own index with a plain overview, its key concepts, how its code is laid out, a reading order, and notes for contributors. Every source file has a lesson that explains it section by section.

## The one idea

One kernel, many hosts. The meaning of the language lives once, in orbital-core. Every other crate either prepares a program for the kernel (lolo, compiler), carries the kernel to a platform (wasm, ffi, the shells), or draws what the kernel says to draw (canvas, the renderers). A host never decides what the program does; it only answers the kernel's questions with real input and output.

## How the crates fit together

Arrows point from a crate to the crates that use it, so a change flows downward.

```mermaid
flowchart TD
  core[orbital-core]
  canvas[orbital-canvas]
  lolo[orbital-lolo]
  compiler[orbital-compiler]
  carriers[wasm · ffi · router]
  shells[shells]
  cli[orbital-cli · orb]
  core --> canvas
  core --> lolo
  core --> compiler
  core --> carriers
  canvas --> carriers
  canvas --> shells
  carriers --> shells
  lolo --> cli
  compiler --> cli
  shells --> cli
```

Two rules shape this picture. orbital-lolo and orbital-compiler are siblings that never depend on each other, so a check they both need lives in core. And the shells never depend on the compiler: `orb` runs each shell as a separate program over core's shell protocol, linking only the Rust shell, whose native host runs `orb`'s own `.lolo` programs.

## The path of a program

```mermaid
flowchart LR
  src[.lolo text]
  orb[.orb program]
  oir[OIR]
  app[generated project]
  run[kernel on a host]
  src -- orbital-lolo --> orb
  orb -- orbital-compiler --> oir
  oir -- a shell --> app
  app --> run
```

`.lolo` is lowered to `.orb` by [orbital-lolo](orbital-lolo/index.md). [orbital-compiler](orbital-compiler/index.md) validates it and resolves it to the Orbital Intermediate Representation. A shell writes a project from that, and the project runs the program on the kernel from [orbital-core](orbital-core/index.md). `orb` can also skip generation and run a program directly on the native host.

## The crates

### Language and kernel

| Crate | In one line |
|---|---|
| [orbital-core](orbital-core/index.md) | The kernel: IR, evaluator, state machines, dispatch, effects, host ports. Everything starts here. |
| [orbital-canvas](orbital-canvas/index.md) | One `wgpu` renderer for canvases, 2D and 3D, on every platform. |

### Toolchain

| Crate | In one line |
|---|---|
| [orbital-lolo](orbital-lolo/index.md) | Layer 1: parses `.lolo` and lowers it to `.orb`, and back. |
| [orbital-compiler](orbital-compiler/index.md) | Layer 2: inlines, composes, validates and resolves a program, then hands it to a shell. |
| [orbital-cli](orbital-cli/index.md) | The `orb` binary: a thin command line over the rest. |

### Carrying the kernel

| Crate | In one line |
|---|---|
| [orbital-wasm](orbital-wasm/index.md) | The kernel in a browser or Node, as `@almadar/kernel`. |
| [orbital-ffi](orbital-ffi/index.md) | The kernel and canvas behind a C ABI and JNI, for phones. |
| [orbital-router](orbital-router/index.md) | Delivers messages between running program instances. |

### Shells

| Crate | In one line |
|---|---|
| [orbital-shell-typescript](orbital-shell-typescript/index.md) | The web: the generator plus the React renderer, the hosts and `@almadar/core`. |
| [orbital-shell-rust](orbital-shell-rust/index.md) | Native: the program host behind `orb`, a Dioxus desktop window and a terminal UI. |
| [orbital-shell-android](orbital-shell-android/index.md) | Android: a Jetpack Compose project over orbital-ffi. |
| [orbital-shell-ios](orbital-shell-ios/index.md) | iOS: a SwiftUI project over orbital-ffi. |
| [orbital-shell-os](orbital-shell-os/index.md) | Bare metal: the kernel as the seL4 root task. |

## Where to start

- **To learn how a program runs,** read [orbital-core](orbital-core/index.md) and follow its reading order from the IR to the first transition.
- **To learn how `.lolo` becomes a program,** read [orbital-lolo](orbital-lolo/index.md), then [orbital-compiler](orbital-compiler/index.md).
- **To learn how a platform carries the kernel,** pick a shell. [orbital-shell-os](orbital-shell-os/index.md) is the smallest and shows the idea most plainly; [orbital-shell-typescript](orbital-shell-typescript/index.md) is the one most users see.
- **To learn how something is drawn,** read [orbital-canvas](orbital-canvas/index.md) for canvases and the web or Dioxus renderer for pages.

## For contributors

Start at the highest crate a change touches, because changes ripple downward. Anything about the language's meaning starts in orbital-core. Anything a `.lolo` program could express belongs in a std `.lolo` atom, not in Rust or TypeScript. A host that behaves differently from the execution semantics has a defect: write a twin test on both hosts and fix the one that drifted. Each crate's index lists its own rules.
