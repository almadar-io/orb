## What this file is for
Lines: 1-28
This file declares ContextExtensions, an open interface for consumer-supplied context that flows through guards, effects and evaluation. The header says generated code imports ContextExtensions instead of a Record of unknown, so the type checker verifies that every read of a context key matches a declared member. It sits in the types folder of the TypeScript shell's core package and has no imports.

## Declaration merging
Lines: 10-25
The comment shows the intended use. Consumers augment the interface with their own optional fields, such as an agent context and an auth context, by writing a declare module block for the core package and re-opening the interface. This is TypeScript declaration merging: several interface declarations of the same name in one scope combine into one type. That works for interfaces but not for type aliases.

With no augmentation the interface is empty, so reading ctx.extensions.foo is a type error. The comment says that is intended: when codegen meets a context field nobody declared, the consumer project is expected to add the declaration rather than widen to unknown.

```mermaid
flowchart LR
A[ContextExtensions] --> B[Consumer augments]
B --> C[Typed ctx.extensions]
```

## The interface
Lines: 30-32
The interface body is deliberately empty, and the two lines above it say so. An empty interface is normally flagged by lint, which is why the comment explains it.

## How the crate uses it
Lines: 32-32
Evaluation contexts elsewhere in the crate and generated code refer to this type. Packages such as the agent runtime named in agent types add their own fields by augmentation. Those definitions are not in this file.
