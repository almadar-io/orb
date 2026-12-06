## What this file is for
Lines: 1-6

This file provides a test double for the kernel module. It imports the types KernelModule and KernelServerClass from the shell-runtime kernel wire module. The doc comment says it builds a whole KernelModule around a scripted Server, for tests that drive the engine without the WebAssembly, and that every member a test does not name throws when called, so a double never falls behind the module's surface.

## The stubKernelModule function
Lines: 7-21

stubKernelModule takes a Server class and an overrides object typed as Partial of Omit of KernelModule without the key Server, with a default of an empty object. Partial makes every field optional and Omit removes one key, so a test can replace any member except the server, which is a separate required argument.

Inside, a helper unexpected takes a name and returns a function whose return type is never. That function throws an Error saying the stub kernel module did not expect that member. The never type tells the compiler it does not return normally. The returned object sets Server, then gives harmless answers to a group of query functions: a glob match and public address check return false, the deferring and stream operation lists return an empty JSON array string, and the contract query, completion events and tab URL match return null text or false.

## Members that must not be called
Lines: 22-48

The remaining members, such as parseEventRequest, installLanguage, evaluateMany, resolveValues, evaluateGuards, evaluateTraced, traceEffects, mapListenPayload, scopeRows, checkMutationAccess, resolveRowBinding, eventWires, validatePacks, the fx functions and the skin functions, are all set to unexpected with their own names. Because the object must satisfy the whole KernelModule type, adding a member to the real module breaks this file at compile time until the stub names it, which is the way the double keeps up with the surface. The object ends with a spread of overrides, which wins over earlier keys.

```mermaid
flowchart LR
A[Server class] --> C[stubKernelModule]
B[overrides] --> C
C --> D[KernelModule double]
D --> E[unexpected throws]
```

Engine tests that script a Server use stubKernelModule instead of loading the real kernel. The module and server types are defined in the shell-runtime package.
