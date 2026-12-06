## What this file is for
Lines: 1-31
This file is the one browser loader of the WebAssembly kernel. The header says the web template's client and the generated Chrome worker both load the kernel here, and they differ only in the two locations they pass: where the .wasm is served from and where the language data comes from.

BrowserKernelGlue is an interface with one method, installLanguage, which installs the language bundle JSON for a host with no node_modules, and the first install wins. BrowserKernelSource has two type parameters, Glue and Instance, each bound by extends BrowserKernelGlue. A bound says the type must have at least those members. Its readonly fields are init, which instantiates the WebAssembly from a compiled module, glue, the module namespace, createInstance, which makes one more kernel with its own memory, and the wasm and language locations.

IsolatingKernel is a type alias that intersects a module with an isolate method returning a Promise of another IsolatingKernel. The recursive alias lets each isolated kernel be isolated again. The comment ties it to a gap code about freeing memory once nothing references an instance.

```mermaid
classDiagram
BrowserKernelSource --> BrowserKernelGlue : glue
IsolatingKernel --> BrowserKernelGlue : module
IsolatingKernel --> IsolatingKernel : isolate
```

## Loading
Lines: 32-55
fetchOk fetches a location and throws an Error with the location, status and status text when the response is not ok. loadBrowserKernel is async and generic. It uses Promise.all to run two chains at once: fetch the wasm bytes and compile them with WebAssembly.compile, and fetch the language text. The comment says the language downloads while the wasm compiles. Promise.all waits for both and returns a tuple, which the code destructures.

It then calls source.init with the compiled module, installs the language through the glue, and defines a local generic arrow function, isolating, that spreads a loaded module and adds an isolate method. isolate calls createInstance with the same compiled module and language text and wraps the result with isolating again, so every instance gets its own memory but shares the compiled code. The function returns isolating applied to the glue.

```mermaid
sequenceDiagram
Loader->>Network: fetch wasm
Loader->>Network: fetch language
Network-->>Loader: bytes and text
Loader->>Kernel: init module
Loader->>Kernel: installLanguage
```

The browser host and the web client call loadBrowserKernel; the types of the glue come from the kernel package's client entry, defined elsewhere.
