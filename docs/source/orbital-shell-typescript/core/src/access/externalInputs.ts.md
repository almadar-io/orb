## What this file is for
Lines: 1-14

This tiny module belongs to the access folder of the TypeScript shell's core package. Its header comment explains that the real logic for declared inputs no longer lives here. Listing a program's declared inputs, addressing a listens event onto one of them, and checking payloads are all done by the kernel engine in the Rust crate orbital-core, in its payload check module.

What remains is one exported type alias, EventAddress, which is a plain string. The doc comment says it is an event written in listens addressing, which has three spellings: the bare event name, a trait name followed by the event, or an orbital name followed by the trait and the event. A service contract parameter of this type is checked by the validate command against the program's declared external inputs.

A type alias gives a new name to an existing type without creating a new one at runtime. Here the alias is erased when TypeScript compiles, so it costs nothing and only documents intent.

```mermaid
flowchart LR
A[EventAddress] -->|is a| B[string]
C[Kernel engine] -->|checks| A
```

## How the crate uses it
Lines: 14-14

EventAddress is only a name. Other parts of the core package, defined elsewhere, use it as the declared type of a service contract parameter so that tools can tell an event address from an ordinary string. The checking itself is delegated to the kernel, which keeps one copy of the rule instead of a second one in TypeScript.
