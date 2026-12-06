## What this file is for
Lines: 1-19
This file builds the host handler for program effects, on the server only. Its header says it backs the language trio of effects, behavior catalog, describe and source, and program read, print and eval, through the one host implementation that runs the installed orb binary from the project directory. Its workspaces are std-workspace run by the kernel, through kernelWorkspaceHost. The runtime wires it in lazily, under the user handlers.

The header claims the file is not exported from the main index because it spawns processes. The node package index shown in this batch does list it, so the comment and the export disagree. The imports come from the program index, the kernel workspace host file and the EffectHandlers type of shell-runtime.

## The types and the bucket helper
Lines: 20-33
ProgramHostConfig has a required cwd, the project root from which orb resolves behavior packages, and an optional orbBin. ProgramHandlers is Pick of EffectHandlers with only the programEffect key. Pick builds a new type from chosen keys of another, so this file promises exactly one handler.

bucketOf reads the workspace bucket from the process environment through workspaceBucketFromEnv and returns an empty object when there is none, else an object with a bucket key. Returning an object that is spread later is how the file includes an optional field only when it has a value.

## createProgramHandlers
Lines: 34-40
The function builds opts with or without orbBin. With exactOptionalPropertyTypes style code, a field is left out rather than set to undefined. It then compares the root of the installed workspace host with workspacesRoot of the cwd, and if they differ it installs a new kernelWorkspaceHost built from the project root, the bucket and the optional orb path. Conditional spreads again leave out absent fields. This avoids installing a second host for the same project.

It returns an object whose programEffect is an arrow that forwards the operation, arguments, options and context to runProgramEffect.

```mermaid
sequenceDiagram
Runtime->>Handlers: programEffect op
Handlers->>Workspace: install if root differs
Handlers->>Program: runProgramEffect
Program->>Runtime: result
```

## How the crate uses it
Lines: 40-40
OrbitalServerRuntime imports it lazily and merges the result beneath the user handlers, as the header says. The program functions come from the program index and workspace host file, explained in their own lessons.
