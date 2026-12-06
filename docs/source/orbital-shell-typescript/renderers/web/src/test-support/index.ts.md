## What this file is for
Lines: 1-4

This is the barrel of the web renderer's test-support folder. It holds four star re-exports and no logic, so a test imports every helper from one module. Each line ends in .js, the extension TypeScript's ES module resolution expects for compiled output.

## The four re-exports
Lines: 1-4

The first line forwards everything from stub-kernel-module, which builds a scripted kernel double. The second forwards kernel-engine, which loads the real WebAssembly kernel for tests. The third forwards stateless-kernel, a transport that runs each request on a fresh forked session. The fourth forwards lolo-program, which compiles a source program with the installed orb binary. A star export forwards all named exports and none of the default exports.

```mermaid
flowchart LR
A[test-support index] --> B[stub-kernel-module]
A --> C[kernel-engine]
A --> D[stateless-kernel]
A --> E[lolo-program]
```

## How the crate uses it
Lines: 4-4

Tests in the web renderer import kernel loaders, transports and program compilers from this barrel. The circuit and diagram-tones helpers in the same folder are not exported here, and tests import those files directly.
