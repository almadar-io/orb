## What this script is for
Lines: 1-31
This Node script post-processes the wasm-bindgen output of the orbital-wasm package. The header explains the problem: the generated glue file keeps one WebAssembly instance per loaded module, so every kernel a host opens shares one memory, and that memory only grows. The script writes a factory that runs the same glue code inside a fresh function scope on each call. Each call is then an instance with its own memory, which is freed once nothing refers to it. The comment cites a gap code for this.

It takes the package folder from the command line and prints a usage message with exit code 2 if it is missing. It reads the glue file and splits it into lines. A map over the lines rewrites each one. A line that starts with export class or export function is recorded by name with a regular expression and written back without its export prefix, so the code becomes a local declaration. The final export list line is dropped. Any other module-level export or import line throws an error naming the line, so a change in the generator is noticed and not silently mishandled. A loop then checks that the glue still defines the three names the factory needs: the init function, installLanguage and the Kernel class.

## Writing the factory
Lines: 32-53
The script writes a JavaScript file that exports an async function createKernelInstance taking a compiled module and a language bundle. The function body is the whole glue text, so every declaration lives in that call's scope. It then awaits the init function with the module, installs the language bundle, and returns an object with the memory and every exported name collected earlier. The comment says instantiation is asynchronous because browsers refuse a synchronous instance for a module over 8 MB on the main thread.

A second file, the type declarations, imports the glue types and defines KernelInstance as the glue module type with default and initSync removed using Omit, plus a readonly memory. The declare function signature returns a Promise of that type. Both files are built from template strings with escaped backticks. The last line prints the output path and the number of exports.

```mermaid
flowchart LR
A[orbital_wasm.js glue] --> B[instance-factory.mjs]
B --> C[orbital_wasm_instance.js]
B --> D[orbital_wasm_instance.d.ts]
```

The package build runs this script after wasm-bindgen, and hosts, defined elsewhere, call createKernelInstance whenever they need a kernel with its own memory.
