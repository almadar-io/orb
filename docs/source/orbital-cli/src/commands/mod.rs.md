## The commands module index
Lines: 1-9
This file is the module root for the commands folder of the orbital-cli crate. Its doc comment says the subcommand implementations were split out of main.rs and that the public surface, written as pub(crate), was kept as it was.

The file holds five mod declarations: dev, program_command, program_compile, program_host and program_inspect. Each one is written pub(crate) mod. A mod declaration tells the compiler to load the file of that name from this folder as a child module. The visibility pub(crate) makes the module reachable from anywhere inside the orbital-cli crate but hides it from other crates, so these items are internal to the binary and never part of a library API.

Other files in the crate reach these modules by path, for example crate::commands::dev::scratch_dir, and nothing is re-exported here. The bodies of the modules are in their own files and are not defined in this one.

```mermaid
flowchart LR
A[commands] --> B[dev]
A --> C[program_command]
A --> D[program_compile]
A --> E[program_host]
A --> F[program_inspect]
```
