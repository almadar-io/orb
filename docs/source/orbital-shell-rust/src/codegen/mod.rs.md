## The codegen module root
Lines: 1-11
This file is the root of the codegen module in the Rust shell. Its doc comment says it holds the Rust code generation for the shell's client entry points and the native host entry. The file has no logic: it declares four child modules and re-exports their public functions.

The four declarations, pub mod desktop, game, server and tui, tell the compiler to load the files with those names from the codegen folder, and make the modules public so other crates could name them as codegen::desktop. Below them, four pub use lines re-export the functions: generate_desktop_bin from desktop, generate_game_bin from game, generate_server_main from server, and two functions from tui, generate_tui_bin and generate_tui_standalone_main, written with braces to import two names in one line.

The re-exports make a flat surface. backend.rs imports all five from crate::codegen in one use statement and never needs to know which file holds which, so a file can be split or renamed without touching the callers. This is the usual Rust way to build a facade: keep one file per concern and expose a short list from the parent.

Each generator returns a String of Rust source, and the three client ones are written into src/bin of the generated project while the server one becomes src/main.rs. The generator files each hold a raw string that is the program text; they are described in their own lessons.

```mermaid
flowchart LR
A[codegen] --> B[desktop]
A --> C[game]
A --> D[server]
A --> E[tui]
```
