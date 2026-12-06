## What this file is for
Lines: 1-12
This file is the entry point of the web renderer package. It holds no logic of its own: every line is an export statement that gathers modules into one public surface. Most come from the shared runtime package, shell-runtime, through paths such as kernel/wire, kernel/decode and kernel/secret-ports. A few come from files next to it, named with the .js extension, which is how TypeScript module resolution in ESM mode writes local imports.

The export star form re-exports every public name of a module. The first lines cover the kernel wire types, the decoder, secret ports, the credential vault and scope, in-flight calls, the OS port and fetch port, the browser key-value module and the lane.

The web package supplies its own versions of kernel/engine and kernel/host, which wrap the shared ones to add browser defaults. Those two files are explained in their own lessons.

## Kernel and effect pieces
Lines: 13-22
Next come program effects, the web package's page-facts effects, the on-device model effects, the frame applier, the web tick driver, the schema loader, the lazy page loader, environment variables and the service provider with its default call service. Some are shared and some local, so a consumer gets one flat list of names whichever package defines them.

## Client names
Lines: 23-34
Named exports, not stars, bring in client-side pieces from shell-runtime: AwaitingRegistry, TraitMountError, dispatchDeclaredInput and dispatchInbound, render sigil helpers, trait types, the StateBook with its initial-state helpers, the circuit store and a memory version, the client kernel types, the local fold functions and the event transport functions, including the HTTP and in-process transports, and the channel transport. Using braces lists exact names, and the type keyword on some entries marks them as erased at compile time.

```mermaid
flowchart LR
A[shell-runtime] --> D[index]
B[local kernel files] --> D
C[local effects] --> D
D --> E[web package API]
```

## Runtime and events
Lines: 35-39
The last lines export the local runtime index, the shared EventBus and emit-stamp modules, and the web on-device handlers. Applications import from this package and see all of these as one API. The code behind each name lives in the modules listed, not here.
