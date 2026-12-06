## What this file is for
Lines: 1-32
This file defines useCompile, a hook meant to compile a schema into application files. In this version it is a stub: the compile step is a TODO that returns an empty success result. The hook gives callers the final shape, a stage, a result and an error, so the interface is stable for when real compilation through an API is added.

It starts with use client, imports useState and useCallback, the OrbitalSchema type from core and a logger. CompileStage is a union of idle, compiling, done and error. CompileResult has a success flag, optional files, each with a path and content, and optional error strings. UseCompileResult lists the flags, the last result, an error string or null and compileSchema, an async function taking a schema and returning a promise of a result or null.

```mermaid
stateDiagram-v2
[*] --> idle
idle --> compiling : compileSchema
compiling --> done : success
compiling --> error : thrown
```

## The hook
Lines: 34-80
useCompile keeps four pieces of state. compileSchema is a useCallback with an async arrow function. It sets compiling state, clears the error and enters a try block. The body logs the schema name, builds a mock result with success true and an empty file list, stores it, sets the stage to done and returns it. The catch block turns the caught value into a message with an instanceof Error check, sets the error and stage, stores a failed result and returns null. The finally block always clears isCompiling, which is how Rust style cleanup is written in async TypeScript. The hook returns the state and the function.

The hooks barrel re-exports the hook and its types, and builder panels elsewhere call it.
