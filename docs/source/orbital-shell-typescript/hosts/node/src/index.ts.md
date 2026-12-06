## The package entry
Lines: 1-11
This file is the public entry of the Node host package. It contains only eleven star re-exports, each of the form export star from a module path. A star re-export copies every public export of the module into this one, and anything a module keeps private stays private.

The first group covers credentials and ports: host-ports, credential-rows and dev-master-key. The next two give storage and token posting: kv-node and token-post. The kernel group is kernel-loader and kernel-program. The program group is the program index, createProgramHandlers and the kernel workspace host. The last is the OrbitalServerRuntime.

```mermaid
flowchart LR
A[index] --> B[host ports]
A --> C[kernel loader]
A --> D[program index]
A --> E[server runtime]
A --> F[7 more modules]
```

## Notes on the exports
Lines: 1-11
The modules are named with the .js suffix, as ECMAScript module resolution requires after compilation. A caveat is visible in the createProgramHandlers file, whose header says it is not exported from the main index because it spawns processes, yet line ten of this file does export it. The source shows both statements, and the code line is the one that takes effect.

## How the crate uses it
Lines: 11-11
Consumers of the Node host import from the package root. The tsup config of the package builds this file as the bundle entry. The contents of each module are explained in their own lessons.
