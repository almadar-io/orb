## What this file is for
Lines: 1-10
This small module guards calls into one WebAssembly view. The header explains the hazard: a call that traps, meaning a renderer panic, leaves the view's borrow held, so the view is dead and no later call can reach it, not even free.

ViewGuard is an interface with a readonly dead flag and a generic call method. call takes a function returning T and an error callback, and returns T or undefined. Undefined means the view is dead or the call threw, after the callback heard why.

## The guard
Lines: 11-29
createViewGuard keeps a closure variable dead, set to false. The returned object exposes it through a getter, so readers always see the current value while nothing outside can assign it. The call method returns undefined at once if dead. Otherwise it runs the function in try and catch. In the catch it checks whether the cause is a WebAssembly.RuntimeError with instanceof and, if so, marks the guard dead, since a trap is what leaves the borrow held. Any other exception is reported but does not kill the guard. It then calls onError with the string form of the cause and returns undefined.

This turns a wasm trap into a value the caller can check, much as Rust code turns a panic caught at a boundary into a Result.

```mermaid
stateDiagram-v2
[*] --> Alive
Alive --> Alive : call ok or other error
Alive --> Dead : WebAssembly RuntimeError
Dead --> Dead : call skipped
```

## How the crate uses it
Lines: 29-29
OrbitalCanvas3D in this folder creates a guard per view and wraps every call into the view, including frame, render, resize, pointer calls and free. It stops its frame loop when the guard reports dead.
