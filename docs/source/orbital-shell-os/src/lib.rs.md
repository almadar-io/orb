## What this crate root is for
Lines: 1-5
This is the library root of orbital-shell-os. The doc comment describes the shell as three things written as one project: the program, the language it runs against, and the seL4 root task that hosts the kernel. It says the root task, found under templates/sel4-root-task, embeds both files and answers the kernel's asks on seL4. The seL4 template is not Rust code in this crate, it is a separate project that gets copied.

The only code is pub mod shell_program, which declares a public module. Modules are private by default, and pub lets other crates, such as the binary in this package, reach it by path.

```mermaid
flowchart LR
A[lib.rs] --> B[shell_program]
```

## How the rest of the crate uses it
Lines: 5-5
The binary orb-shell-os imports shell_program::OsProgram through this root. The library has no other modules.
