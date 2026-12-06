## What this file is for
Lines: 1-8
This file adapts the shared kernel engine for the browser. It re-exports everything from the shell-runtime kernel/engine module, then imports the shared KernelEngine under the alias SharedKernelEngine, so the file can define its own class with the same name. It also imports types for the host ports, the kernel module and server handle, and the schema, plus readPageFacts from the shell-browser package and webHostActions from the web lib folder.

One detail of the export star rule matters: a local declaration of the same name takes priority over a name brought in by export star, so the web KernelEngine below replaces the shared one for consumers of this package.

## The browser subclass
Lines: 9-17
KernelEngine extends SharedKernelEngine. A class that extends another inherits its fields and methods, and its constructor must call super. The constructor has the same parameters as the base: the kernel module, a schema as JSON text, the host ports, a list of entity type names defaulting to an empty array, and an optional handle of a server it was forked from.

It calls super with the ports changed. The object spread copies all ports and then sets pageFacts to the given one if present, else readPageFacts, and hostActions to the given one or webHostActions. The nullish coalescing operator uses the default only for null or undefined, so a caller can still override either port. Adding these two defaults is the only thing the subclass does: in a browser the host reads facts about the page and runs web actions without the caller wiring them.

The static open method overrides the base one with the override keyword, which makes the compiler check that a base method exists. It calls the base open with the same two defaults added and returns the shared type.

```mermaid
classDiagram
SharedKernelEngine <|-- KernelEngine
KernelEngine --> readPageFacts
KernelEngine --> webHostActions
```

## How the crate uses it
Lines: 17-17
The package index re-exports this module, so web code that builds an engine gets browser defaults. The engine's behavior itself is defined in the shared package.
