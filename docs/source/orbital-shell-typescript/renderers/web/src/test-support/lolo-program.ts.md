## What this file is for
Lines: 1-10

This file lets a test turn a .lolo source string into the program a browser kernel receives, by running the installed orb binary. It imports Node's child process, file system, os, path and URL helpers, parseOrbitalSchema and the OrbitalSchema type from the core package, and readDefsJson from the shell-runtime blobs module. A module-level Map named lowered caches compiled programs, and lockDir names a lock directory under the system temp folder.

## A cross-process compile lock
Lines: 12-40

holderAlive reads a pid file from the lock directory and calls process.kill with signal zero, which sends nothing but throws if the process does not exist. It returns true or false from try and catch.

compileExclusively is generic over the result T and takes a function that compiles. The comment says concurrent orb compile runs return each other's programs, a reported defect, so each test process compiles one at a time. It makes a SharedArrayBuffer-backed Int32Array so Atomics.wait can sleep synchronously for 25 milliseconds. In an endless for loop it tries mkdirSync on the lock directory, which fails if the directory exists, and then writes its pid and breaks. On an error it rethrows unless the error has the code EEXIST, and if the holder process is dead it removes the stale lock. A try and finally runs the compile and always removes the lock. Creating a directory is an atomic way to claim a lock.

```mermaid
stateDiagram-v2
[*] --> Waiting
Waiting --> Holding : mkdir succeeds
Waiting --> Waiting : EEXIST and sleep
Holding --> [*] : compile then remove lock
```

## Compiling a program
Lines: 42-73

clientProgram takes a source string and a readonly record of extra files with a default of an empty object, and returns an OrbitalSchema. It picks the binary from the ORB_BIN environment variable or the dev build named orb-dev in the home bin folder. It builds a cache key by JSON.stringify of the source and files, and returns structuredClone of a cached schema, so tests cannot change each other's copy.

On a miss it makes a scratch folder inside the package's ignored node_modules cache, so the orb it runs resolves this workspace's core package, then a unique temporary directory with mkdtempSync. It writes program.lolo, and writes each extra file both beside the program and under the served client folder, because orb compile validates the emitted program again where it is served. Inside compileExclusively it runs execFileSync with the compile subcommand, an output directory and the mode client, then reads program.client.orb through readDefsJson and parseOrbitalSchema. It caches and returns a clone. A finally block removes the temporary directory.

The tests that need a compiled client program call clientProgram. The orb binary itself and the schema parser are defined elsewhere.

```mermaid
sequenceDiagram
participant Test
participant clientProgram
participant Orb
Test->>clientProgram: source and files
clientProgram->>Orb: compile mode client
Orb->>clientProgram: program.client.orb
clientProgram->>Test: OrbitalSchema
```
