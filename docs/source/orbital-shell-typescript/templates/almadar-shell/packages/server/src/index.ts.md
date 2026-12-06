## What this file is for
Lines: 1-12

This is the entry point of the generated server package. The header says the server is the served program, the app composed with std-http-server by orb compile, running on the Node host. The program listens, routes, serves the client and streams live events itself. This module only loads it and closes it on a stop signal. What mounts at boot is the kernel's business, run by register.

The imports include dotenv/config, imported only for its side effect of loading the environment file, Node file and path helpers, the OrbitalSchema type, and loadNativeKernelModule and OrbitalServerRuntime from the shell-node package.

## Loading and registering
Lines: 14-24

A constant names the environment variable ORBITAL_KERNEL_DIR. The server directory is computed from import.meta.url with fileURLToPath and dirname, since ES modules have no dirname variable, and the project root is two levels above it.

The program is read from generated/program.orb and parsed with JSON.parse, annotated as OrbitalSchema. The native kernel module is loaded with top-level await from the directory in the environment variable, or the kernel folder of the project, with a language source set to the server directory. An OrbitalServerRuntime is created with the kernel and an empty secret ports object, and awaited register mounts the program.

```mermaid
flowchart LR
A[program orb] --> D[register]
B[kernel node] --> C[OrbitalServerRuntime]
C --> D
```

## Shutdown
Lines: 26-31

A loop over the array of SIGINT and SIGTERM, marked as const so each is a literal type, registers a one-time handler with process.once. The handler calls unregisterAll on the runtime and exits with status zero, so the program closes cleanly.

## How the template uses it
Lines: 31-31

The compiler writes the generated program.orb beside this file, and the build tool tsup bundles it. The runtime and kernel loader are defined in the shell-node package.
